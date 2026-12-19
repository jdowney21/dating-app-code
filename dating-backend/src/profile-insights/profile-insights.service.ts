import {
  BadRequestException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Block } from '../blocks/block.entity';
import { ConsentService } from '../consent/consent.service';
import { AuditService } from '../audit/audit.service';
import { PreferencesService } from '../preferences/preferences.service';
import { RelationshipAnalyticsService } from '../relationship-analytics/relationship-analytics.service';
import { encryptOptional } from '../common/crypto/field-encryption';
import { MODEL_VERSIONS } from '../model-versions/model-versions';
import { ProfileInsight } from './entities/profile-insight.entity';
import { InsightAppeal } from './entities/insight-appeal.entity';
import {
  INDICATORS,
  UNAVAILABLE_INDICATORS,
  evaluateIndicators,
} from './indicators';

@Injectable()
export class ProfileInsightsService implements OnModuleInit {
  constructor(
    @InjectRepository(ProfileInsight)
    private readonly published: Repository<ProfileInsight>,
    @InjectRepository(InsightAppeal)
    private readonly appeals: Repository<InsightAppeal>,
    @InjectRepository(Block) private readonly blocks: Repository<Block>,
    private readonly consent: ConsentService,
    private readonly audit: AuditService,
    private readonly preferences: PreferencesService,
    private readonly analytics: RelationshipAnalyticsService,
  ) {}

  onModuleInit() {
    this.consent.onWithdraw('insights.public', (userId) =>
      this.removeAll(userId),
    );
  }

  private async evaluate(userId: string, ownView: boolean) {
    const usesActivity = await this.consent.has(userId, 'analytics.behavioral');
    // The owner's own preview may refresh their metrics; other viewers never trigger analysis.
    if (usesActivity && ownView) await this.analytics.forUser(userId);
    const metrics = usesActivity
      ? await this.analytics.storedMetrics(userId)
      : null;
    return evaluateIndicators({
      preferences: await this.preferences.forUser(userId),
      metrics,
    });
  }

  async preview(userId: string) {
    const evaluated = await this.evaluate(userId, true);
    const rows = await this.published.find({ where: { userId } });
    const state = (key: string) => {
      const r = rows.find((x) => x.indicatorKey === key);
      if (!r) return 'not_published';
      return r.hiddenAt ? 'hidden' : 'published';
    };
    return {
      indicators: evaluated.map((i) => ({
        key: i.key,
        label: i.label,
        source: i.source,
        explanation: i.explanation,
        eligible: i.eligible,
        state: state(i.key),
      })),
      unavailable: UNAVAILABLE_INDICATORS,
      note:
        'Nothing is public until you publish it. Others see only the short label, marked as ' +
        '"In their words" or "Based on app activity". You can hide, correct or remove any of them.',
      modelVersion: MODEL_VERSIONS['insights.indicators'].version,
    };
  }

  async publish(userId: string, keys: string[]) {
    const evaluated = await this.evaluate(userId, true);
    for (const key of keys) {
      const ind = evaluated.find((i) => i.key === key);
      if (!ind) throw new BadRequestException(`Unknown indicator ${key}`);
      if (!ind.eligible)
        throw new BadRequestException(`${key} does not currently apply`);
    }
    for (const key of keys) {
      const ind = evaluated.find((i) => i.key === key)!;
      const existing = await this.published.findOne({
        where: { userId, indicatorKey: key },
      });
      if (existing) {
        existing.hiddenAt = null;
        await this.published.save(existing);
      } else {
        await this.published.save({
          userId,
          indicatorKey: key,
          source: ind.source,
        });
      }
    }
    await this.audit.log(userId, 'insights.published', keys.join(','));
    return this.preview(userId);
  }

  async hide(userId: string, key: string) {
    const res = await this.published.update(
      { userId, indicatorKey: key },
      { hiddenAt: new Date() },
    );
    if (!res.affected) throw new NotFoundException();
    await this.audit.log(userId, 'insights.hidden', key);
    return this.preview(userId);
  }

  async appeal(userId: string, key: string, message?: string) {
    if (!INDICATORS.some((i) => i.key === key))
      throw new BadRequestException('Unknown indicator');
    // An appealed indicator is hidden straight away while it is reviewed.
    await this.published.update(
      { userId, indicatorKey: key },
      { hiddenAt: new Date() },
    );
    const saved = await this.appeals.save({
      userId,
      indicatorKey: key,
      messageCiphertext: encryptOptional(message, `appeal:${userId}`),
    });
    await this.audit.log(userId, 'insights.appealed', key);
    return { id: saved.id, status: saved.status };
  }

  async removeAll(userId: string) {
    await this.published.delete({ userId });
    await this.appeals.delete({ userId });
  }

  /** Public view: only published, unhidden indicators that still apply. */
  async publicFor(viewerId: string, userId: string) {
    const empty = {
      indicators: [] as { key: string; label: string; source: string }[],
    };
    if (!(await this.consent.has(userId, 'insights.public'))) return empty;
    const blocked = await this.blocks.findOne({
      where: [
        { blockerId: viewerId, blockedId: userId },
        { blockerId: userId, blockedId: viewerId },
      ],
    });
    if (blocked) return empty;
    const rows = await this.published.find({
      where: { userId, hiddenAt: IsNull() },
    });
    if (!rows.length) return empty;
    const evaluated = await this.evaluate(userId, false);
    return {
      indicators: evaluated
        .filter((i) => i.eligible && rows.some((r) => r.indicatorKey === i.key))
        .map((i) => ({ key: i.key, label: i.label, source: i.source })),
    };
  }
}
