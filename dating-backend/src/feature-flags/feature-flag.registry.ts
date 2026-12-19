/**
 * Every relationship-readiness capability is behind a flag and defaults to OFF,
 * so nothing is enabled for existing users. Enable locally with the
 * FEATURE_FLAGS env var, e.g. FEATURE_FLAGS=readiness.assessment,growth.dashboard
 */
export const FEATURE_FLAGS = {
  'readiness.assessment':
    'Relationship readiness assessment (private, self-reported)',
  'growth.dashboard':
    'Private personal growth dashboard, goals and burnout check-ins',
  'coach.reflections': 'Private coach reflections on reciprocity and readiness',
  'analytics.relationship':
    'Deterministic relationship analytics from message metadata',
  'compatibility.shadow':
    'Compute compatibility in shadow mode (logged only, never changes results)',
  'compatibility.visible': 'Show compatibility explanations to the viewer',
  'insights.public':
    'Optional public profile indicators (requires review before enabling)',
} as const;

export type FeatureFlagKey = keyof typeof FEATURE_FLAGS;

export const FEATURE_FLAG_KEYS = Object.keys(FEATURE_FLAGS) as FeatureFlagKey[];
