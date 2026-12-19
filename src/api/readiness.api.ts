import { apiClient } from './client';
import {
  Assessment,
  AssessmentQuestion,
  CompatibilityDimension,
  ConsentItem,
  FeatureFlags,
  GrowthDashboard,
  GrowthGoal,
  BurnoutCheckin,
  RelationshipPreference,
  SaveResponseBody,
} from '../types/readiness.types';

// ── Feature flags ──────────────────────────────────────────────────────
export const getFlags = (): Promise<FeatureFlags> =>
  apiClient.get<FeatureFlags>('/config/flags').then((r) => r.data);

// ── Consent ────────────────────────────────────────────────────────────
export const getConsent = (): Promise<ConsentItem[]> =>
  apiClient.get<ConsentItem[]>('/consent').then((r) => r.data);

export const setConsent = (purpose: string, granted: boolean): Promise<ConsentItem[]> =>
  apiClient.post<ConsentItem[]>('/consent', { purpose, granted }).then((r) => r.data);

// ── Readiness assessment ───────────────────────────────────────────────
export const getQuestions = (): Promise<AssessmentQuestion[]> =>
  apiClient.get<AssessmentQuestion[]>('/readiness/questions').then((r) => r.data);

/** Resumes the in-progress assessment, or starts a new one. */
export const startAssessment = (): Promise<Assessment> =>
  apiClient.post<Assessment>('/readiness/assessments').then((r) => r.data);

export const saveResponse = (
  assessmentId: string,
  questionKey: string,
  body: SaveResponseBody,
): Promise<Assessment> =>
  apiClient
    .put<Assessment>(`/readiness/assessments/${assessmentId}/responses/${questionKey}`, body)
    .then((r) => r.data);

export const completeAssessment = (assessmentId: string): Promise<Assessment> =>
  apiClient.post<Assessment>(`/readiness/assessments/${assessmentId}/complete`).then((r) => r.data);

export const deleteAssessment = (assessmentId: string): Promise<void> =>
  apiClient.delete(`/readiness/assessments/${assessmentId}`).then(() => undefined);

// ── Preferences ────────────────────────────────────────────────────────
export const getDimensions = (): Promise<CompatibilityDimension[]> =>
  apiClient.get<CompatibilityDimension[]>('/preferences/dimensions').then((r) => r.data);

export const getPreferences = (): Promise<RelationshipPreference[]> =>
  apiClient.get<RelationshipPreference[]>('/preferences').then((r) => r.data);

export const savePreferences = (preferences: RelationshipPreference[]): Promise<unknown> =>
  apiClient.put('/preferences', { preferences }).then((r) => r.data);

// ── Growth dashboard ───────────────────────────────────────────────────
export const getDashboard = (): Promise<GrowthDashboard> =>
  apiClient.get<GrowthDashboard>('/growth/dashboard').then((r) => r.data);

export const setHiddenSections = (hiddenSections: string[]): Promise<unknown> =>
  apiClient.put('/growth/settings', { hiddenSections }).then((r) => r.data);

export const createGoal = (title: string): Promise<GrowthGoal> =>
  apiClient.post<GrowthGoal>('/growth/goals', { title }).then((r) => r.data);

export const updateGoal = (id: string, status: GrowthGoal['status']): Promise<GrowthGoal> =>
  apiClient.patch<GrowthGoal>(`/growth/goals/${id}`, { status }).then((r) => r.data);

export const deleteGoal = (id: string): Promise<void> =>
  apiClient.delete(`/growth/goals/${id}`).then(() => undefined);

export const createCheckin = (energy: number, note?: string): Promise<BurnoutCheckin> =>
  apiClient.post<BurnoutCheckin>('/growth/checkins', { energy, note }).then((r) => r.data);

// ── Coach reflections ──────────────────────────────────────────────────
export interface ReflectionsResponse {
  items: { id: string; templateKey: string; text: string; why: string }[];
  usesMessagePatterns: boolean;
  unavailable: { key: string; reason: string }[];
  note: string;
}

/** Generates any new private reflections, then returns the active ones. */
export const getReflections = (): Promise<ReflectionsResponse> =>
  apiClient.get<ReflectionsResponse>('/coach/reflections').then((r) => r.data);

export const dismissReflection = (id: string): Promise<void> =>
  apiClient.post(`/coach/reflections/${id}/dismiss`).then(() => undefined);

// ── Profile insights (flag insights.public; off by default) ───────────
export interface InsightPreview {
  indicators: {
    key: string;
    label: string;
    source: 'declared' | 'activity';
    explanation: string;
    eligible: boolean;
    state: 'not_published' | 'published' | 'hidden';
  }[];
  unavailable: { key: string; label: string; reason: string }[];
  note: string;
}

export const getInsightPreview = (): Promise<InsightPreview> =>
  apiClient.get<InsightPreview>('/insights/me/preview').then((r) => r.data);

export const publishInsights = (keys: string[]): Promise<InsightPreview> =>
  apiClient.post<InsightPreview>('/insights/me/publish', { keys }).then((r) => r.data);

export const hideInsight = (key: string): Promise<InsightPreview> =>
  apiClient.post<InsightPreview>('/insights/me/hide', { key }).then((r) => r.data);

export const appealInsight = (key: string, message?: string): Promise<unknown> =>
  apiClient.post('/insights/me/appeal', { key, message }).then((r) => r.data);

export const removeAllInsights = (): Promise<void> =>
  apiClient.delete('/insights/me').then(() => undefined);
