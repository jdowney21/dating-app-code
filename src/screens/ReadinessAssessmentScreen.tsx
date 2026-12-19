import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { GradientHeader } from '../components/GradientHeader';
import { Button } from '../components/Button';
import { QuestionCard } from '../components/QuestionCard';
import { ConsentPrompt } from '../components/ConsentPrompt';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useConsent } from '../hooks/useConsent';
import {
  completeAssessment,
  getQuestions,
  saveResponse,
  startAssessment,
} from '../api/readiness.api';
import { Assessment, AssessmentQuestion } from '../types/readiness.types';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';

type Draft = { optionIds: string[]; reflection: string };

export default function ReadinessAssessmentScreen() {
  const navigation = useNavigation<any>();
  const consent = useConsent();
  const allowed = consent.has('readiness.assessment');

  const [questions, setQuestions] = useState<AssessmentQuestion[]>([]);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [index, setIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [qs, a] = await Promise.all([getQuestions(), startAssessment()]);
      setQuestions(qs);
      setAssessment(a);
      const d: Record<string, Draft> = {};
      a.responses.forEach((r) => {
        d[r.questionKey] = { optionIds: r.optionIds, reflection: r.reflection ?? '' };
      });
      setDrafts(d);
      // Resume at the first question not yet answered or skipped.
      const answered = new Set(a.responses.map((r) => r.questionKey));
      const next = qs.findIndex((q) => !answered.has(q.questionKey));
      setIndex(next === -1 ? qs.length - 1 : next);
    } catch {
      setError('Could not load the questions. Please try again.');
    }
  }, []);

  useEffect(() => {
    if (allowed) load();
  }, [allowed, load]);

  const question = questions[index];
  const draft = useMemo(
    () => (question ? drafts[question.questionKey] ?? { optionIds: [], reflection: '' } : null),
    [question, drafts],
  );

  const setDraft = (next: Draft) => {
    if (!question) return;
    setDrafts((prev) => ({ ...prev, [question.questionKey]: next }));
  };

  const toggle = (optionId: string) => {
    if (!question || !draft) return;
    const has = draft.optionIds.includes(optionId);
    const optionIds = question.multi
      ? has
        ? draft.optionIds.filter((o) => o !== optionId)
        : [...draft.optionIds, optionId]
      : has
        ? []
        : [optionId];
    setDraft({ ...draft, optionIds });
  };

  const advance = async (skip: boolean) => {
    if (!assessment || !question || !draft || saving) return;
    setSaving(true);
    setError(null);
    try {
      const body = skip
        ? { skipped: true }
        : question.format === 'reflection'
          ? { reflection: draft.reflection }
          : { optionIds: draft.optionIds };
      setAssessment(await saveResponse(assessment.id, question.questionKey, body));
      if (index < questions.length - 1) {
        setIndex(index + 1);
      } else {
        await completeAssessment(assessment.id);
        navigation.navigate('GrowthDashboard');
      }
    } catch {
      setError('Could not save your answer. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const hasAnswer =
    !!draft &&
    (question?.format === 'reflection' ? draft.reflection.trim().length > 0 : draft.optionIds.length > 0);

  if (consent.loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <GradientHeader
        title="Relationship readiness"
        subtitle={questions.length ? `${index + 1} of ${questions.length}` : undefined}
        onBack={() => navigation.goBack()}
      />
      <ScrollView contentContainerStyle={styles.content}>
        {!allowed ? (
          <ConsentPrompt
            title="Explore how you show up in relationships"
            description="Answer original questions about communication, support, boundaries and what you're looking for. There are no right answers or scores. Your answers are private to you, you can skip any question, and you can delete everything at any time."
            onAllow={() => consent.update('readiness.assessment', true)}
            onManage={() => navigation.navigate('ConsentSettings')}
          />
        ) : !question || !draft ? (
          error ? <Text style={styles.error}>{error}</Text> : <LoadingSpinner />
        ) : (
          <>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${((index + 1) / questions.length) * 100}%` as any },
                ]}
              />
            </View>
            <QuestionCard
              question={question}
              selected={draft.optionIds}
              reflection={draft.reflection}
              onToggle={toggle}
              onReflectionChange={(reflection) => setDraft({ ...draft, reflection })}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <Button
              label={index === questions.length - 1 ? 'Save and finish' : 'Save and continue'}
              onPress={() => (hasAnswer ? advance(false) : advance(true))}
              style={styles.button}
            />
            <View style={styles.row}>
              <Button
                label="Back"
                variant="secondary"
                onPress={() => setIndex(Math.max(0, index - 1))}
                style={styles.half}
              />
              <Button label="Skip" variant="secondary" onPress={() => advance(true)} style={styles.half} />
            </View>
            <Text style={styles.footnote}>
              Your progress is saved after every answer, so you can stop and come back any time.
            </Text>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  progressTrack: {
    height: 6,
    backgroundColor: colors.border,
    borderRadius: radius.pill,
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  progressFill: { height: 6, backgroundColor: colors.primary },
  button: { marginTop: spacing.lg },
  row: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  half: { flex: 1 },
  error: { ...typography.label, color: colors.primary, marginTop: spacing.md },
  footnote: { ...typography.caption, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.lg },
});
