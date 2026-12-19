import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PersonalGrowthGoal } from './entities/personal-growth-goal.entity';
import { BurnoutCheckin } from './entities/burnout-checkin.entity';
import { CoachingInsight } from './entities/coaching-insight.entity';
import { GrowthSettings } from './entities/growth-settings.entity';
import {
  CreateCheckinDto,
  CreateGoalDto,
  UpdateGoalDto,
} from './dto/growth.dto';
import {
  decryptField,
  decryptOptional,
  encryptField,
  encryptOptional,
} from '../common/crypto/field-encryption';
import { ConsentService } from '../consent/consent.service';
import { ReadinessService } from '../readiness/readiness.service';
import { PreferencesService } from '../preferences/preferences.service';
import { READINESS_CATEGORIES } from '../readiness/question-bank';

@Injectable()
export class GrowthService implements OnModuleInit {
  constructor(
    @InjectRepository(PersonalGrowthGoal)
    private readonly goals: Repository<PersonalGrowthGoal>,
    @InjectRepository(BurnoutCheckin)
    private readonly checkins: Repository<BurnoutCheckin>,
    @InjectRepository(CoachingInsight)
    private readonly insights: Repository<CoachingInsight>,
    @InjectRepository(GrowthSettings)
    private readonly settings: Repository<GrowthSettings>,
    private readonly consent: ConsentService,
    private readonly readiness: ReadinessService,
    private readonly preferences: PreferencesService,
  ) {}

  onModuleInit() {
    this.consent.onWithdraw('coach.private', (userId) =>
      this.deleteCoachingData(userId),
    );
  }

  async deleteCoachingData(userId: string) {
    await this.goals.delete({ userId });
    await this.checkins.delete({ userId });
    await this.insights.delete({ userId });
  }

  // ── Goals ────────────────────────────────────────────────────────────
  private goalAad(userId: string) {
    return `goal:${userId}`;
  }

  private viewGoal(userId: string, g: PersonalGrowthGoal) {
    return {
      id: g.id,
      title: decryptField(g.titleCiphertext, this.goalAad(userId)),
      status: g.status,
      createdAt: g.createdAt,
      updatedAt: g.updatedAt,
    };
  }

  async listGoals(userId: string) {
    const rows = await this.goals.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
    return rows.map((g) => this.viewGoal(userId, g));
  }

  async createGoal(userId: string, dto: CreateGoalDto) {
    const saved = await this.goals.save(
      this.goals.create({
        userId,
        titleCiphertext: encryptField(dto.title.trim(), this.goalAad(userId)),
      }),
    );
    return this.viewGoal(userId, saved);
  }

  async updateGoal(userId: string, id: string, dto: UpdateGoalDto) {
    const goal = await this.goals.findOne({ where: { id, userId } });
    if (!goal) throw new NotFoundException();
    if (dto.title)
      goal.titleCiphertext = encryptField(
        dto.title.trim(),
        this.goalAad(userId),
      );
    if (dto.status) goal.status = dto.status;
    return this.viewGoal(userId, await this.goals.save(goal));
  }

  async deleteGoal(userId: string, id: string) {
    const res = await this.goals.delete({ id, userId });
    if (!res.affected) throw new NotFoundException();
  }

  // ── Burnout check-ins ────────────────────────────────────────────────
  private checkinAad(userId: string) {
    return `checkin:${userId}`;
  }

  async listCheckins(userId: string, take = 10) {
    const rows = await this.checkins.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take,
    });
    return rows.map((c) => ({
      id: c.id,
      energy: c.energy,
      note: decryptOptional(c.noteCiphertext, this.checkinAad(userId)),
      createdAt: c.createdAt,
    }));
  }

  async createCheckin(userId: string, dto: CreateCheckinDto) {
    const c = await this.checkins.save(
      this.checkins.create({
        userId,
        energy: dto.energy,
        noteCiphertext: encryptOptional(dto.note, this.checkinAad(userId)),
      }),
    );
    return {
      id: c.id,
      energy: c.energy,
      note: dto.note ?? null,
      createdAt: c.createdAt,
    };
  }

  // ── Coaching insights (written by the coach, read here) ──────────────
  listInsights(userId: string, includeDismissed = false) {
    return this.insights
      .find({ where: { userId }, order: { createdAt: 'DESC' }, take: 50 })
      .then((rows) =>
        includeDismissed ? rows : rows.filter((r) => !r.dismissedAt),
      );
  }

  saveInsights(
    rows: Omit<CoachingInsight, 'id' | 'createdAt' | 'dismissedAt'>[],
  ) {
    return this.insights.save(rows);
  }

  async dismissInsight(userId: string, id: string) {
    const res = await this.insights.update(
      { id, userId },
      { dismissedAt: new Date() },
    );
    if (!res.affected) throw new NotFoundException();
  }

  // ── Settings ─────────────────────────────────────────────────────────
  async getSettings(userId: string) {
    return (
      (await this.settings.findOne({ where: { userId } })) ?? {
        userId,
        hiddenSections: [],
      }
    );
  }

  async updateSettings(userId: string, hiddenSections: string[]) {
    await this.settings.save({ userId, hiddenSections });
    return this.getSettings(userId);
  }

  // ── Dashboard ────────────────────────────────────────────────────────
  async dashboard(userId: string) {
    const consent = await this.consent.getState(userId);
    const { hiddenSections } = await this.getSettings(userId);
    const hidden = new Set(hiddenSections);
    const needs = (purpose: string) => ({
      status: 'consent_needed' as const,
      purpose,
    });

    const summary = consent['readiness.assessment']
      ? await this.readiness.summary(userId)
      : null;
    const explored =
      summary?.categories.filter((c) => c.sufficiency !== 'not_started') ?? [];

    const sections: Record<string, unknown> = {
      assessment: summary
        ? {
            status: summary.status,
            assessmentId: summary.assessmentId,
            progress: summary.progress,
            categoriesExplored: explored.length,
            categoriesTotal: Object.keys(READINESS_CATEGORIES).length,
          }
        : needs('readiness.assessment'),
      preferences: consent['matching.personalization']
        ? { count: (await this.preferences.forUser(userId)).length }
        : needs('matching.personalization'),
      strengths: summary
        ? {
            items: explored
              .flatMap((c) => c.selfDescribed.slice(0, 1))
              .slice(0, 6),
          }
        : needs('readiness.assessment'),
      growth: summary
        ? {
            invitations: explored
              .flatMap((c) => c.growthInvitations)
              .slice(0, 5),
            notYetExplored: summary.categories
              .filter((c) => c.sufficiency === 'not_started')
              .map((c) => c.title),
          }
        : needs('readiness.assessment'),
      changes: summary
        ? { items: summary.changes }
        : needs('readiness.assessment'),
      history: summary
        ? { items: summary.history }
        : needs('readiness.assessment'),
      reflections: consent['coach.private']
        ? { items: (await this.listInsights(userId)).slice(0, 5) }
        : needs('coach.private'),
      burnout: consent['coach.private']
        ? { items: await this.listCheckins(userId, 5) }
        : needs('coach.private'),
      goals: consent['coach.private']
        ? { items: await this.listGoals(userId) }
        : needs('coach.private'),
    };
    for (const key of hidden) sections[key] = { status: 'hidden' };
    return {
      sections,
      hiddenSections: [...hidden],
      note: 'This dashboard is private to you. There are no scores, rankings or comparisons with other people.',
    };
  }
}
