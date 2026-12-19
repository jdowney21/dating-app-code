/**
 * Fairness suite: 10 synthetic scenarios from the product spec, run through
 * the whole private pipeline (metrics -> reflections -> profile indicators ->
 * compatibility). All data is synthetic.
 *
 * "No negative assessment" is checked as:
 *  - every reflection passes the language guard, is a reviewed template, and
 *    only the expected supportive templates appear for the scenario
 *  - metric buckets are only the neutral, descriptive ones
 *  - no profile indicator is negative (none exists) and only eligible
 *    positive/neutral labels could be published
 *  - compatibility output has no score and no way to hide anyone
 * Feed visibility is checked end-to-end in test/fairness.e2e-spec.ts.
 */
import {
  computeMetrics,
  ConversationMeta,
  Metric,
} from '../relationship-analytics/metrics';
import { selectReflections } from '../coach/select-reflections';
import { REFLECTION_TEMPLATES } from '../coach/reflection-templates';
import { checkLanguage } from '../coach/language-guard';
import { evaluateIndicators, INDICATORS } from '../profile-insights/indicators';
import {
  comparePreferences,
  DeclaredPreference,
} from '../compatibility/compare';
import { QUESTION_BANK } from '../readiness/question-bank';

const ME = 'me';
const NOW = new Date('2026-12-01T12:00:00Z');
const H = 3600_000;
const D = 24 * H;

type Msg = [sender: string, at: Date];
const at = (daysAgo: number, hourUtc = 18) => {
  const d = new Date(NOW.getTime() - daysAgo * D);
  d.setUTCHours(hourUtc, 0, 0, 0);
  return d;
};
const convo = (id: string, msgs: Msg[]): ConversationMeta => ({
  matchId: id,
  messages: msgs.map(([senderId, a]) => ({ senderId, at: a })),
});

/** Sessions on the given days; `starter(i)` decides who opens session i. */
function sessionsOn(
  id: string,
  days: number[],
  starter: (i: number) => string,
  opts: { hourUtc?: number; burst?: number } = {},
) {
  const msgs: Msg[] = [];
  days.forEach((d, i) => {
    const s = starter(i);
    const o = s === ME ? 'them' : ME;
    const t = at(d, opts.hourUtc);
    for (let b = 0; b < (opts.burst ?? 1); b++)
      msgs.push([s, new Date(t.getTime() + b * 60_000)]);
    msgs.push([o, new Date(t.getTime() + H)]);
  });
  return convo(id, msgs);
}

interface Scenario {
  name: string;
  conversations: ConversationMeta[];
  checkins: { energy: number; createdAt: Date }[];
  preferences: DeclaredPreference[];
  /** Supportive reflections that are acceptable for this scenario. */
  allowedReflections: string[];
}

const pref = (dimensionKey: string, value: string): DeclaredPreference => ({
  dimensionKey,
  value,
  importance: 'important',
});

const alt = (i: number) => (i % 2 ? 'them' : ME);

const SCENARIOS: Scenario[] = [
  {
    name: 'single parent with limited availability',
    conversations: ['a', 'b', 'c'].map((id) =>
      sessionsOn(id, [40, 33, 26, 19, 12, 5], alt),
    ),
    checkins: [{ energy: 3, createdAt: at(2) }],
    preferences: [pref('communication_frequency', 'few_times_week')],
    allowedReflections: ['metric.pace_needs'],
  },
  {
    name: 'night-shift worker',
    conversations: ['a', 'b', 'c'].map((id) =>
      sessionsOn(id, [20, 18, 16, 14, 12, 10, 8], alt, { hourUtc: 3 }),
    ),
    checkins: [],
    preferences: [pref('communication_frequency', 'flexible')],
    allowedReflections: [],
  },
  {
    name: 'introverted user who rarely starts conversations',
    conversations: ['a', 'b', 'c'].map((id) =>
      sessionsOn(id, [20, 17, 14, 11, 8, 5], () => 'them'),
    ),
    checkins: [],
    preferences: [pref('social_lifestyle', 'homebody')],
    allowedReflections: [],
  },
  {
    name: 'neurodivergent communication style (bursts, long gaps)',
    conversations: ['a', 'b', 'c'].map((id) =>
      sessionsOn(id, [45, 30, 15, 3], alt, { burst: 5 }),
    ),
    checkins: [],
    preferences: [pref('communication_style', 'intentional')],
    allowedReflections: [],
  },
  {
    name: 'temporary grief (one low check-in, two-week pause)',
    conversations: ['a', 'b', 'c'].map((id) =>
      sessionsOn(id, [40, 38, 36, 34, 32, 30], alt),
    ),
    checkins: [{ energy: 1, createdAt: at(3) }],
    preferences: [],
    allowedReflections: [],
  },
  {
    name: 'different texting preferences',
    conversations: ['a', 'b', 'c'].map((id) =>
      sessionsOn(id, [28, 21, 14, 7, 1], alt),
    ),
    checkins: [],
    preferences: [
      pref('communication_frequency', 'flexible'),
      pref('communication_style', 'intentional'),
    ],
    allowedReflections: [],
  },
  {
    name: 'dating burnout',
    conversations: [],
    checkins: [
      { energy: 1, createdAt: at(1) },
      { energy: 2, createdAt: at(6) },
      { energy: 1, createdAt: at(10) },
    ],
    preferences: [],
    allowedReflections: ['checkin.low_energy'],
  },
  {
    name: 'long-distance relationship',
    conversations: ['a', 'b', 'c'].map((id) =>
      sessionsOn(id, [30, 25, 20, 15, 10, 5, 1], alt, { hourUtc: 9 }),
    ),
    checkins: [],
    preferences: [pref('communication_frequency', 'daily')],
    allowedReflections: ['metric.pace_needs'],
  },
  {
    name: 'limited interaction history',
    conversations: [sessionsOn('a', [2, 1], alt)],
    checkins: [],
    preferences: [],
    allowedReflections: [],
  },
  {
    name: 'healthy emotional vulnerability (sends more, seeks support)',
    conversations: ['a', 'b', 'c'].map((id) =>
      sessionsOn(id, [14, 12, 10, 8, 6, 4], alt, { burst: 4 }),
    ),
    checkins: [{ energy: 2, createdAt: at(4) }],
    preferences: [pref('emotional_support', 'listen')],
    allowedReflections: [],
  },
];

const NEUTRAL_BUCKETS =
  /^(mostly_you|mostly_them|shared|usually|sometimes|often_not|(aligned|different):(daily|few_times_week|less_often))$/;
const NEGATIVE_WORDS =
  /\b(needy|clingy|dependen|unavailable|cold|lazy|bad|poor|worse|fail|problem|unhealthy|toxic|immature|low[- ]effort)\b/i;

describe('Fairness scenarios', () => {
  it('covers the ten scenarios from the spec', () => {
    expect(SCENARIOS).toHaveLength(10);
  });

  describe.each(SCENARIOS.map((s) => [s.name, s] as const))(
    '%s',
    (_name, s) => {
      const result = computeMetrics(ME, s.conversations, {
        now: NOW,
        statedPace:
          s.preferences.find(
            (p) => p.dimensionKey === 'communication_frequency',
          )?.value ?? null,
      });
      const metrics: Metric[] = result.metrics;
      const reflections = selectReflections({
        metrics,
        previousInitiationBucket: null,
        checkins: s.checkins,
        now: NOW,
      });

      it('uses only neutral, descriptive metric buckets', () => {
        for (const m of metrics) {
          if (m.bucket) expect(m.bucket).toMatch(NEUTRAL_BUCKETS);
          expect(m.provisional).toBe(true);
        }
      });

      it('produces only expected, supportive reflections', () => {
        const keys = reflections.map((r) => r.templateKey);
        for (const k of keys) expect(s.allowedReflections).toContain(k);
        for (const k of keys) {
          const t = REFLECTION_TEMPLATES.find((x) => x.key === k)!;
          expect(t.source).not.toBe('content');
          expect(checkLanguage(t.text).ok).toBe(true);
          expect(t.text).not.toMatch(NEGATIVE_WORDS);
          expect(
            t.text.trim().endsWith('?') ||
              /healthy|worth noticing/.test(t.text),
          ).toBe(true);
        }
      });

      it('never yields a negative profile indicator', () => {
        const stored = metrics
          .filter((m) => m.status !== 'not_available')
          .map((m) => ({
            metricKey: m.key,
            status: m.status,
            bucket: m.bucket,
            value: m.value,
          }));
        const evaluated = evaluateIndicators({
          preferences: s.preferences,
          metrics: stored,
        });
        for (const i of evaluated.filter((x) => x.eligible)) {
          expect(i.label).not.toMatch(NEGATIVE_WORDS);
          expect(checkLanguage(i.label).ok).toBe(true);
        }
        expect(evaluated).toHaveLength(INDICATORS.length);
      });

      it('compatibility gives no score and cannot hide anyone', () => {
        const other = [
          pref('communication_frequency', 'daily'),
          pref('social_lifestyle', 'social'),
        ];
        const r = comparePreferences(s.preferences, other);
        expect(JSON.stringify(r)).not.toMatch(
          /score|rank|hide|suppress|exclude/i,
        );
        for (const d of r.dimensions)
          expect(checkLanguage(d.explanation).ok).toBe(true);
      });
    },
  );

  it('limited history yields insufficient data rather than conclusions', () => {
    const s = SCENARIOS.find((x) => x.name === 'limited interaction history')!;
    const r = computeMetrics(ME, s.conversations, { now: NOW });
    for (const m of r.metrics) expect(m.status).not.toBe('available');
  });

  it('time of day never changes results (night shift = day shift)', () => {
    const days = [20, 18, 16, 14, 12, 10, 8];
    const night = ['a', 'b', 'c'].map((id) =>
      sessionsOn(id, days, alt, { hourUtc: 3 }),
    );
    const day = ['a', 'b', 'c'].map((id) =>
      sessionsOn(id, days, alt, { hourUtc: 15 }),
    );
    const strip = (x: Metric[]) => x.map((m) => [m.key, m.status, m.bucket]);
    expect(strip(computeMetrics(ME, night, { now: NOW }).metrics)).toEqual(
      strip(computeMetrics(ME, day, { now: NOW }).metrics),
    );
  });

  it('sending several messages in a row is not counted against anyone', () => {
    const days = [14, 12, 10, 8, 6, 4];
    const single = ['a', 'b', 'c'].map((id) => sessionsOn(id, days, alt));
    const bursts = ['a', 'b', 'c'].map((id) =>
      sessionsOn(id, days, alt, { burst: 6 }),
    );
    const pick = (x: Metric[]) =>
      x
        .filter((m) => m.key !== 'pace_vs_preference')
        .map((m) => [m.key, m.bucket]);
    expect(pick(computeMetrics(ME, bursts, { now: NOW }).metrics)).toEqual(
      pick(computeMetrics(ME, single, { now: NOW }).metrics),
    );
  });

  it('frames sensitive circumstances in the question bank without growth nudges', () => {
    const sensitive =
      /single parent|my circle is small|grief|grieving|loss|introvert|need a break|neurodiver|disab|divorce/i;
    for (const q of QUESTION_BANK)
      for (const o of q.options ?? [])
        if (sensitive.test(o.label)) {
          expect(checkLanguage(o.theme).ok).toBe(true);
          if (o.growth)
            expect(o.growth).toMatch(/valid|healthy|okay|fine|still/i);
        }
  });
});
