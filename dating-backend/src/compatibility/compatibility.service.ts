import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, LessThan, Repository } from 'typeorm';
import { ConsentService } from '../consent/consent.service';
import { FeatureFlagsService } from '../feature-flags/feature-flags.service';
import { PreferencesService } from '../preferences/preferences.service';
import { MODEL_VERSIONS } from '../model-versions/model-versions';
import { CompatibilityShadow } from './compatibility-shadow.entity';
import { comparePreferences } from './compare';

const MODEL = MODEL_VERSIONS['compatibility.compare'].version;
const SHADOW_RETENTION_DAYS = 30;
const SHADOW_MAX_CANDIDATES = 50;

@Injectable()
export class CompatibilityService implements OnModuleInit {
  private readonly logger = new Logger(CompatibilityService.name);

  constructor(
    @InjectRepository(CompatibilityShadow)
    private readonly shadow: Repository<CompatibilityShadow>,
    private readonly consent: ConsentService,
    private readonly flags: FeatureFlagsService,
    private readonly preferences: PreferencesService,
  ) {}

  onModuleInit() {
    this.consent.onWithdraw('matching.personalization', async (userId) => {
      await this.shadow.delete({ viewerId: userId });
      await this.shadow.delete({ candidateId: userId });
    });
  }

  /** Both people must have chosen to share preferences. */
  private async bothConsented(a: string, b: string) {
    return (
      (await this.consent.has(a, 'matching.personalization')) &&
      (await this.consent.has(b, 'matching.personalization'))
    );
  }

  async compare(viewerId: string, candidateId: string) {
    if (
      viewerId === candidateId ||
      !(await this.bothConsented(viewerId, candidateId))
    ) {
      // Does not reveal which person has not shared.
      return {
        status: 'unavailable' as const,
        reason: 'Comparison needs both people to share their preferences.',
        dimensions: [],
      };
    }
    const result = comparePreferences(
      await this.preferences.forUser(viewerId),
      await this.preferences.forUser(candidateId),
    );
    return {
      status: 'available' as const,
      dimensions: result.dimensions,
      modelVersion: MODEL,
      note: 'Based only on preferences you both chose to share. There is no score, and nobody is hidden because of this.',
    };
  }

  /**
   * Shadow mode: record what the comparison would say for feed candidates.
   * Called fire-and-forget AFTER the feed is built; it never changes the
   * feed and never throws into the request.
   */
  async shadowLog(viewerId: string, candidateIds: string[]) {
    try {
      if (!(await this.flags.isEnabled('compatibility.shadow'))) return;
      if (!(await this.consent.has(viewerId, 'matching.personalization')))
        return;
      const ids = [...new Set(candidateIds)]
        .filter((id) => id !== viewerId)
        .slice(0, SHADOW_MAX_CANDIDATES);
      const rows: Partial<CompatibilityShadow>[] = [];
      for (const id of ids) {
        if (!(await this.consent.has(id, 'matching.personalization'))) continue;
        const { summary } = comparePreferences(
          await this.preferences.forUser(viewerId),
          await this.preferences.forUser(id),
        );
        rows.push({
          viewerId,
          candidateId: id,
          summary: { ...summary },
          modelVersion: MODEL,
        });
      }
      if (rows.length) await this.shadow.save(rows);
      await this.shadow.delete({
        viewerId,
        createdAt: LessThan(
          new Date(Date.now() - SHADOW_RETENTION_DAYS * 86400_000),
        ),
      });
    } catch {
      this.logger.warn('Shadow compatibility logging failed');
    }
  }

  /** For offline review/tests only; no HTTP endpoint exposes this. */
  shadowRowsFor(viewerIds: string[]) {
    return this.shadow.find({ where: { viewerId: In(viewerIds) } });
  }
}
