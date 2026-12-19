import { Inject, Injectable, Logger } from '@nestjs/common';
import { GrowthService } from '../growth/growth.service';
import { RelationshipAnalyticsService } from '../relationship-analytics/relationship-analytics.service';
import { ConsentService } from '../consent/consent.service';
import { MODEL_VERSIONS } from '../model-versions/model-versions';
import { checkLanguage } from './language-guard';
import { INSIGHT_NARRATOR, InsightNarrator } from './insight-narrator';
import {
  REFLECTION_COOLDOWN_DAYS,
  REFLECTION_TEMPLATES,
  templateByKey,
} from './reflection-templates';
import { selectReflections } from './select-reflections';

const MODEL = MODEL_VERSIONS['coach.reflections'].version;
const DAY = 24 * 60 * 60 * 1000;

@Injectable()
export class ReflectionsService {
  private readonly logger = new Logger(ReflectionsService.name);

  constructor(
    private readonly growth: GrowthService,
    private readonly analytics: RelationshipAnalyticsService,
    private readonly consent: ConsentService,
    @Inject(INSIGHT_NARRATOR) private readonly narrator: InsightNarrator,
  ) {}

  async reflect(userId: string) {
    const flags = await this.consent.getState(userId);
    const usesMetrics = flags['analytics.behavioral'];

    const metrics = usesMetrics
      ? (await this.analytics.forUser(userId)).metrics
      : null;
    const prev = usesMetrics
      ? await this.analytics.previous(userId, 'initiation_balance')
      : null;
    const checkins = await this.growth.listCheckins(userId, 20);

    const candidates = selectReflections({
      metrics,
      previousInitiationBucket: prev?.bucket ?? null,
      checkins: checkins.map((c) => ({
        energy: c.energy,
        createdAt: new Date(c.createdAt),
      })),
    });

    const existing = await this.growth.listInsights(userId, true);
    const recent = new Set(
      existing
        .filter(
          (i) =>
            Date.now() - new Date(i.createdAt).getTime() <
            REFLECTION_COOLDOWN_DAYS * DAY,
        )
        .map((i) => i.templateKey),
    );

    const fresh: {
      userId: string;
      templateKey: string;
      text: string;
      basis: { fact: string; value: string | number }[];
      modelVersion: string;
    }[] = [];
    for (const c of candidates) {
      if (recent.has(c.templateKey)) continue;
      const template = templateByKey(c.templateKey);
      if (!template) continue;
      let text = await this.narrator.narrate(template, c.basis);
      if (!checkLanguage(text).ok) {
        // Never log the text itself: only which template fell back.
        this.logger.warn(`Narrator output rejected for ${template.key}`);
        text = template.text;
      }
      if (!checkLanguage(text).ok) continue;
      fresh.push({
        userId,
        templateKey: template.key,
        text,
        basis: c.basis,
        modelVersion: `${MODEL}+${this.narrator.name}`,
      });
    }
    if (fresh.length) await this.growth.saveInsights(fresh);

    const items = (await this.growth.listInsights(userId)).map((i) => ({
      id: i.id,
      templateKey: i.templateKey,
      text: i.text,
      why: templateByKey(i.templateKey)?.why ?? '',
      basis: i.basis,
      createdAt: i.createdAt,
    }));

    return {
      items,
      usesMessagePatterns: usesMetrics,
      unavailable: REFLECTION_TEMPLATES.filter(
        (t) => t.source === 'content',
      ).map((t) => ({ key: t.key, reason: t.why })),
      note:
        'Reflections are private suggestions, not judgements. They are only shown for patterns ' +
        'seen across several conversations, never for a single one. You can dismiss any of them.',
    };
  }

  dismiss(userId: string, id: string) {
    return this.growth.dismissInsight(userId, id);
  }
}
