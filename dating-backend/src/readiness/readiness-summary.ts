import { READINESS_CATEGORIES, ReadinessCategory } from './question-bank';
import type { QuestionOption } from './question-bank';

export interface SummaryQuestion {
  questionKey: string;
  category: string;
  format: string;
  options: QuestionOption[];
}
export interface SummaryResponse {
  questionKey: string;
  optionIds: string[];
  hasReflection: boolean;
  skipped: boolean;
}

export type CategorySufficiency = 'not_started' | 'partial' | 'explored';

export interface CategorySummary {
  category: ReadinessCategory;
  title: string;
  total: number;
  answered: number;
  skipped: number;
  sufficiency: CategorySufficiency;
  /** Self-described statements from the user's own answers. Never scored. */
  selfDescribed: string[];
  growthInvitations: string[];
}

/**
 * Pure summary of one assessment. Deliberately no scores, ranks or
 * percentiles: just what the person told us, in their own terms.
 */
export function summarizeAssessment(
  questions: SummaryQuestion[],
  responses: SummaryResponse[],
): CategorySummary[] {
  const byKey = new Map(responses.map((r) => [r.questionKey, r]));
  return (Object.keys(READINESS_CATEGORIES) as ReadinessCategory[]).map(
    (category) => {
      const qs = questions.filter((q) => q.category === category);
      let answered = 0;
      let skipped = 0;
      const selfDescribed: string[] = [];
      const growthInvitations: string[] = [];
      for (const q of qs) {
        const r = byKey.get(q.questionKey);
        if (!r) continue;
        if (r.skipped) {
          skipped++;
          continue;
        }
        const picked = q.options.filter((o) => r.optionIds.includes(o.id));
        if (picked.length || r.hasReflection) answered++;
        for (const o of picked) {
          if (!selfDescribed.includes(o.theme)) selfDescribed.push(o.theme);
          if (o.growth && !growthInvitations.includes(o.growth))
            growthInvitations.push(o.growth);
        }
      }
      return {
        category,
        title: READINESS_CATEGORIES[category],
        total: qs.length,
        answered,
        skipped,
        sufficiency:
          answered === 0
            ? 'not_started'
            : answered < 2
              ? 'partial'
              : 'explored',
        selfDescribed,
        growthInvitations,
      };
    },
  );
}

/** Statements added / no longer present between two assessments, per category. */
export function diffSummaries(
  previous: CategorySummary[],
  current: CategorySummary[],
) {
  return current
    .map((cur) => {
      const prev = previous.find((p) => p.category === cur.category);
      const before = new Set(prev?.selfDescribed ?? []);
      const after = new Set(cur.selfDescribed);
      return {
        category: cur.category,
        title: cur.title,
        added: cur.selfDescribed.filter((s) => !before.has(s)),
        noLongerSelected: [...before].filter((s) => !after.has(s)),
      };
    })
    .filter((d) => d.added.length || d.noLongerSelected.length);
}
