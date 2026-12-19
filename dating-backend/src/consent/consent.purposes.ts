/** Granular, separately revocable consent purposes. All default to "not granted". */
export const CONSENT_PURPOSES = {
  'readiness.assessment': {
    title: 'Relationship readiness assessment',
    description:
      'Store your answers to the optional readiness questions so you can see your reflections and changes over time. Only you can see them.',
  },
  'coach.private': {
    title: 'Private coaching',
    description:
      'Let the coach keep your goals, check-ins and reflections. Never shown to matches and never used to rank you.',
  },
  'analytics.behavioral': {
    title: 'Behavioral patterns',
    description:
      'Look at message timing and turn-taking (never message text) to show you private patterns, such as who usually starts conversations.',
  },
  'analytics.content': {
    title: 'Conversation content analysis',
    description:
      'Not available yet. When it is, it will only run on a conversation if everyone in it has agreed.',
  },
  'matching.personalization': {
    title: 'Compatibility preferences',
    description:
      'Use your relationship preferences to explain compatibility with people who have also opted in. Never hides or lowers anyone in results.',
  },
  'insights.public': {
    title: 'Public profile indicators',
    description:
      'Let you publish indicators you choose, after previewing them. You can hide or appeal any indicator at any time.',
  },
} as const;

export type ConsentPurpose = keyof typeof CONSENT_PURPOSES;
export const CONSENT_PURPOSE_KEYS = Object.keys(
  CONSENT_PURPOSES,
) as ConsentPurpose[];
export const CURRENT_POLICY_VERSION = '2026-12-rr1';
