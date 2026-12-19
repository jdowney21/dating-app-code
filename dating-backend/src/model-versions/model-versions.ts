/** Bump a version whenever a calculation, template set or question bank changes. */
export const MODEL_VERSIONS = {
  'readiness.question-bank': {
    version: '2026.12.1',
    description: 'Original 45-question bank, 15 categories',
  },
  'analytics.reciprocity': {
    version: '0.1.0-provisional',
    description: 'Deterministic metadata metrics',
  },
  'coach.reflections': {
    version: '0.1.0',
    description: 'Template-based private reflections',
  },
  'compatibility.compare': {
    version: '0.1.0-shadow',
    description: 'Mutual declared-preference comparison',
  },
  'insights.indicators': {
    version: '0.1.0',
    description: 'Approved indicator templates',
  },
} as const;

export type ModelKey = keyof typeof MODEL_VERSIONS;
