/**
 * Approved public profile indicators ("dating personality clues").
 *
 * Only positive or neutral statements. There is no negative counterpart to
 * any indicator: when one does not apply, nothing is shown. Never published:
 * psychological labels, dependency scores, AI interpretations, complaints,
 * counts, names, or anything from conversation content.
 *
 * `declared` = from the person's own stated preferences ("In their words").
 * `activity` = from aggregate message-timing metrics across several
 *              conversations, so no single counterpart can be identified.
 */
export type IndicatorSource = 'declared' | 'activity';

export interface IndicatorDefinition {
  key: string;
  label: string;
  source: IndicatorSource;
  explanation: string;
}

export const INDICATORS: IndicatorDefinition[] = [
  {
    key: 'prefers_intentional_communication',
    label: 'Prefers intentional communication',
    source: 'declared',
    explanation:
      'You said you prefer fewer, thoughtful messages (communication style preference).',
  },
  {
    key: 'values_independent_interests',
    label: 'Values independent interests',
    source: 'declared',
    explanation:
      'You said you value lots of independent time (independence preference).',
  },
  {
    key: 'shares_planning',
    label: 'Likes sharing the planning',
    source: 'declared',
    explanation:
      'You said you like taking turns or planning together (planning preference).',
  },
  {
    key: 'initiates_conversations',
    label: 'Often starts conversations',
    source: 'activity',
    explanation:
      'Across several recent conversations you started a good share of them. Based on message timing only.',
  },
  {
    key: 'reciprocal_engagement',
    label: 'Usually replies',
    source: 'activity',
    explanation:
      'Across several recent conversations you usually replied. Based on message timing only.',
  },
  {
    key: 'new_here',
    label: 'Still getting started',
    source: 'activity',
    explanation:
      'There is not enough activity yet for activity-based clues. This is neutral and changes as you use the app.',
  },
];

/** Not offered: depends on a date-planning feature that does not exist. */
export const UNAVAILABLE_INDICATORS = [
  {
    key: 'follows_through_plans',
    label: 'Follows through on confirmed plans',
    reason: 'The app has no date-planning feature yet.',
  },
];

/** Provisional: share of sessions started at or above this counts as "often". */
export const INITIATES_MIN_SHARE = 0.4;

export interface IndicatorInputs {
  preferences: { dimensionKey: string; value: string }[];
  /** null when analytics.behavioral consent is not granted. */
  metrics:
    | {
        metricKey: string;
        status: string;
        bucket: string | null;
        value: number | null;
      }[]
    | null;
}

export interface EvaluatedIndicator extends IndicatorDefinition {
  eligible: boolean;
}

export function evaluateIndicators(
  input: IndicatorInputs,
): EvaluatedIndicator[] {
  const pref = (k: string) =>
    input.preferences.find((p) => p.dimensionKey === k)?.value;
  const metric = (k: string) =>
    input.metrics?.find((m) => m.metricKey === k && m.status === 'available');

  const initiation = metric('initiation_balance');
  const repliesSent = metric('replies_sent');
  const anyActivity = !!(initiation || repliesSent);

  const eligible: Record<string, boolean> = {
    prefers_intentional_communication:
      pref('communication_style') === 'intentional',
    values_independent_interests: pref('independence') === 'high',
    shares_planning: ['take_turns', 'together'].includes(
      pref('planning_initiative') ?? '',
    ),
    initiates_conversations: (initiation?.value ?? 0) >= INITIATES_MIN_SHARE,
    reciprocal_engagement: repliesSent?.bucket === 'usually',
    new_here: input.metrics !== null && !anyActivity,
  };
  return INDICATORS.map((d) => ({ ...d, eligible: !!eligible[d.key] }));
}
