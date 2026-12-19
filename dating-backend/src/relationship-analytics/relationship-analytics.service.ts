import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Like, MoreThan, Repository } from 'typeorm';
import { Message } from '../messages/message.entity';
import { MatchEntity } from '../matches/match.entity';
import { Block } from '../blocks/block.entity';
import { Report } from '../reports/report.entity';
import { CoachingInsight } from '../growth/entities/coaching-insight.entity';
import { ConsentService } from '../consent/consent.service';
import { PreferencesService } from '../preferences/preferences.service';
import { AuditService } from '../audit/audit.service';
import { MODEL_VERSIONS } from '../model-versions/model-versions';
import { BehavioralObservation } from './entities/behavioral-observation.entity';
import { ReciprocityMetric } from './entities/reciprocity-metric.entity';
import { ANALYTICS_CONFIG } from './config';
import { ConversationMeta, Metric, MetricKey, computeMetrics } from './metrics';

const MODEL = MODEL_VERSIONS['analytics.reciprocity'].version;
const DAY = 24 * 60 * 60 * 1000;

export interface AnalyticsView {
  computedAt: Date;
  expiresAt: Date;
  conversationsConsidered: number;
  excluded: { reason: string; count: number }[];
  metrics: Metric[];
  config: typeof ANALYTICS_CONFIG;
  modelVersion: string;
  note: string;
}

const NOTE =
  'These are private observations about patterns in message timing only. Message text is never read. ' +
  'All thresholds are provisional. Patterns depend on many things, including the other person, ' +
  'your schedule and your preferences. They are not a judgement and are never shown to anyone else.';

@Injectable()
export class RelationshipAnalyticsService implements OnModuleInit {
  /** Last computed result per user, so a GET does not recompute every time. */
  private readonly cache = new Map<string, AnalyticsView>();

  constructor(
    @InjectRepository(Message) private readonly messages: Repository<Message>,
    @InjectRepository(MatchEntity)
    private readonly matches: Repository<MatchEntity>,
    @InjectRepository(Block) private readonly blocks: Repository<Block>,
    @InjectRepository(Report) private readonly reports: Repository<Report>,
    @InjectRepository(BehavioralObservation)
    private readonly observations: Repository<BehavioralObservation>,
    @InjectRepository(ReciprocityMetric)
    private readonly metrics: Repository<ReciprocityMetric>,
    @InjectRepository(CoachingInsight)
    private readonly insights: Repository<CoachingInsight>,
    private readonly consent: ConsentService,
    private readonly preferences: PreferencesService,
    private readonly audit: AuditService,
  ) {}

  onModuleInit() {
    this.consent.onWithdraw('analytics.behavioral', (userId) =>
      this.deleteAllForUser(userId),
    );
  }

  async deleteAllForUser(userId: string) {
    this.cache.delete(userId);
    await this.observations.delete({ userId });
    await this.metrics.delete({ userId });
    // Reflections that were derived from these metrics go too.
    await this.insights.delete({ userId, templateKey: Like('metric.%') });
  }

  /** Returns cached metrics if fresh, otherwise recomputes and stores them. */
  async forUser(userId: string, refresh = false): Promise<AnalyticsView> {
    const cached = this.cache.get(userId);
    if (!refresh && cached && cached.expiresAt.getTime() > Date.now())
      return cached;
    return this.compute(userId);
  }

  /**
   * Latest stored metrics, newest first per key, no recomputation. Used when
   * someone ELSE views a profile, so viewing never triggers analysis.
   */
  async storedMetrics(userId: string, maxAgeDays = 30) {
    const rows = await this.metrics.find({
      where: {
        userId,
        computedAt: MoreThan(new Date(Date.now() - maxAgeDays * DAY)),
      },
      order: { computedAt: 'DESC' },
    });
    const latest = new Map<string, ReciprocityMetric>();
    for (const r of rows)
      if (!latest.has(r.metricKey)) latest.set(r.metricKey, r);
    return [...latest.values()];
  }

  /** Previous stored value of a metric (before the latest), for change detection. */
  async previous(userId: string, key: MetricKey) {
    const rows = await this.metrics.find({
      where: { userId, metricKey: key, status: 'available' },
      order: { computedAt: 'DESC' },
      take: 2,
    });
    return rows[1] ?? null;
  }

  private async conversationsFor(userId: string) {
    const since = new Date(Date.now() - ANALYTICS_CONFIG.windowDays * DAY);
    const matchRows = await this.matches.find({
      where: [{ userId }, { matchedWith: userId }],
    });
    const sent = await this.messages
      .createQueryBuilder('m')
      .select('DISTINCT m.matchId', 'matchId')
      .where('m.senderId = :userId', { userId })
      .andWhere('m.createdAt >= :since', { since })
      .getRawMany<{ matchId: string }>();
    const matchIds = [
      ...new Set([
        ...matchRows.map((m) => m.id),
        ...sent.map((s) => s.matchId),
      ]),
    ];
    if (!matchIds.length) return { conversations: [], excluded: 0 };

    // Metadata only: the text column is never selected.
    const rows = await this.messages.find({
      select: { matchId: true, senderId: true, createdAt: true },
      where: { matchId: In(matchIds), createdAt: MoreThan(since) },
      order: { createdAt: 'ASC' },
    });

    const blocked = await this.blocks.find({
      where: [{ blockerId: userId }, { blockedId: userId }],
    });
    const reported = await this.reports.find({
      select: { reporterId: true, reportedId: true },
      where: [{ reporterId: userId }, { reportedId: userId }],
    });
    const excludedPeople = new Set<string>([
      ...blocked.map((b) =>
        b.blockerId === userId ? b.blockedId : b.blockerId,
      ),
      ...reported.map((r) =>
        r.reporterId === userId ? r.reportedId : r.reporterId,
      ),
    ]);
    const partnerOf = new Map<string, string>();
    matchRows.forEach((m) =>
      partnerOf.set(m.id, m.userId === userId ? m.matchedWith : m.userId),
    );

    const byMatch = new Map<string, ConversationMeta>();
    for (const r of rows) {
      const c = byMatch.get(r.matchId) ?? { matchId: r.matchId, messages: [] };
      c.messages.push({ senderId: r.senderId, at: r.createdAt });
      byMatch.set(r.matchId, c);
      if (r.senderId !== userId && !partnerOf.has(r.matchId))
        partnerOf.set(r.matchId, r.senderId);
    }
    let excluded = 0;
    const conversations: ConversationMeta[] = [];
    for (const c of byMatch.values()) {
      const partner = partnerOf.get(c.matchId);
      if (partner && excludedPeople.has(partner)) excluded++;
      else conversations.push(c);
    }
    return { conversations, excluded };
  }

  private async compute(userId: string): Promise<AnalyticsView> {
    const { conversations, excluded } = await this.conversationsFor(userId);
    const pace = (await this.preferences.forUser(userId)).find(
      (p) => p.dimensionKey === 'communication_frequency',
    );
    const result = computeMetrics(userId, conversations, {
      statedPace: pace?.value ?? null,
      excludedCounterpart: excluded,
    });

    const computedAt = new Date();
    const expiresAt = new Date(
      computedAt.getTime() + ANALYTICS_CONFIG.metricTtlHours * 60 * 60 * 1000,
    );

    await this.observations.delete({ userId });
    if (result.observations.length)
      await this.observations.save(
        result.observations.map((o) => ({ ...o, userId })),
      );
    await this.metrics.save(
      result.metrics
        .filter((m) => m.status !== 'not_available')
        .map((m) => ({
          userId,
          metricKey: m.key,
          status: m.status,
          value: m.value,
          bucket: m.bucket,
          sampleSize: m.sampleSize,
          confidence: m.confidence,
          modelVersion: MODEL,
          computedAt,
          expiresAt,
        })),
    );
    await this.audit.log(userId, 'analytics.computed', MODEL);

    const view: AnalyticsView = {
      computedAt,
      expiresAt,
      conversationsConsidered: result.conversationsConsidered,
      excluded: result.excluded,
      metrics: result.metrics,
      config: ANALYTICS_CONFIG,
      modelVersion: MODEL,
      note: NOTE,
    };
    this.cache.set(userId, view);
    return view;
  }
}
