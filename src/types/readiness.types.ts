export type FeatureFlags = Record<string, boolean>;

export interface ConsentItem {
  purpose: string;
  title: string;
  description: string;
  granted: boolean;
  available: boolean;
}

export interface QuestionOption {
  id: string;
  label: string;
  theme: string;
  growth?: string;
}

export type QuestionFormat =
  | 'situational'
  | 'multiple_choice'
  | 'likert'
  | 'preference'
  | 'reflection';

export interface AssessmentQuestion {
  id: string;
  questionKey: string;
  category: string;
  format: QuestionFormat;
  prompt: string;
  multi: boolean;
  options: QuestionOption[];
  order: number;
}

export interface AssessmentResponse {
  questionKey: string;
  optionIds: string[];
  reflection: string | null;
  skipped: boolean;
  correctedAt: string | null;
  updatedAt: string;
}

export interface Assessment {
  id: string;
  status: 'in_progress' | 'completed';
  startedAt: string;
  completedAt: string | null;
  responses: AssessmentResponse[];
}

export interface SaveResponseBody {
  optionIds?: string[];
  reflection?: string;
  skipped?: boolean;
}

export type Importance = 'important' | 'flexible' | 'dealbreaker';

export interface CompatibilityDimension {
  key: string;
  label: string;
  topic: string;
  options: { value: string; label: string; aligned: string }[];
}

export interface RelationshipPreference {
  dimensionKey: string;
  value: string;
  importance: Importance;
}

/** A dashboard section is either data, a consent prompt, or hidden by the user. */
export type GatedSection = { status: 'consent_needed'; purpose: string } | { status: 'hidden' };
export type Section<T> = T | GatedSection;

export interface GrowthGoal {
  id: string;
  title: string;
  status: 'active' | 'done' | 'archived';
  createdAt: string;
}

export interface BurnoutCheckin {
  id: string;
  energy: number;
  note: string | null;
  createdAt: string;
}

export interface GrowthDashboard {
  sections: {
    assessment: Section<{
      status: 'not_started' | 'in_progress' | 'completed';
      assessmentId: string | null;
      progress: { answered: number; total: number };
      categoriesExplored: number;
      categoriesTotal: number;
    }>;
    preferences: Section<{ count: number }>;
    strengths: Section<{ items: string[] }>;
    growth: Section<{ invitations: string[]; notYetExplored: string[] }>;
    changes: Section<{ items: { title: string; added: string[]; noLongerSelected: string[] }[] }>;
    history: Section<{ items: { id: string; status: string; startedAt: string; completedAt: string | null }[] }>;
    reflections: Section<{ items: { id: string; text: string }[] }>;
    burnout: Section<{ items: BurnoutCheckin[] }>;
    goals: Section<{ items: GrowthGoal[] }>;
  };
  hiddenSections: string[];
  note: string;
}

export function isGated<T>(s: T | GatedSection): s is GatedSection {
  const status = (s as { status?: string } | null)?.status;
  return status === 'consent_needed' || status === 'hidden';
}
