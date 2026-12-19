/**
 * Private coach reflections. Phrased as gentle, gender-neutral questions or
 * invitations. Never labels, diagnoses or judgements. Every template is
 * checked against the language guard in unit tests.
 *
 * `source` says what triggers it:
 *   metric   - a sustained metadata pattern (analytics.behavioral consent)
 *   change   - a positive change between two metric computations
 *   checkin  - the user's own burnout check-ins (coach.private consent)
 *   content  - needs conversation content analysis: NOT AVAILABLE yet
 */
export interface ReflectionTemplate {
  key: string;
  source: 'metric' | 'change' | 'checkin' | 'content';
  text: string;
  /** Why it would appear, shown to the user ("Why am I seeing this?"). */
  why: string;
}

export const REFLECTION_TEMPLATES: ReflectionTemplate[] = [
  {
    key: 'metric.initiative',
    source: 'metric',
    text: "You've initiated most of your recent conversations. How important is shared initiative to you?",
    why: 'Across several recent conversations, most new sessions were started by you.',
  },
  {
    key: 'metric.pace_needs',
    source: 'metric',
    text: "Would you like to explore ways to communicate your needs while respecting someone else's availability?",
    why: 'The pace of your recent conversations differs from the communication frequency you said you prefer.',
  },
  {
    key: 'change.initiative_shared',
    source: 'change',
    text: 'Your recent conversations have been started more evenly by both people than before. If that feels good, it may be worth noticing what changed.',
    why: 'Earlier, most sessions were started by you; recently they have been more shared.',
  },
  {
    key: 'checkin.low_energy',
    source: 'checkin',
    text: "You've mentioned feeling low on energy for dating a few times lately. Slowing down or taking a break is a healthy choice. Would it help to make time for friends or a hobby this week?",
    why: 'Several of your recent check-ins said your energy for dating was low.',
  },
  {
    key: 'content.support_given',
    source: 'content',
    text: "You've spent several conversations supporting this person. Do you feel that your own experiences are receiving similar attention?",
    why: 'Would need conversation content analysis, which is not available.',
  },
  {
    key: 'content.support_sought',
    source: 'content',
    text: "You've shared several challenges recently. Consider checking in with your match and asking how they're doing, too.",
    why: 'Would need conversation content analysis, which is not available.',
  },
];

export const templateByKey = (key: string) =>
  REFLECTION_TEMPLATES.find((t) => t.key === key);

/** Provisional: a reflection is not repeated within this many days. */
export const REFLECTION_COOLDOWN_DAYS = 14;
/** Provisional: low-energy reflection needs this many low check-ins in the window. */
export const LOW_ENERGY = { maxEnergy: 2, minCheckins: 2, windowDays: 14 };
