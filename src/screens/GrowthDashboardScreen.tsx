import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { GradientHeader } from '../components/GradientHeader';
import { Button } from '../components/Button';
import { LoadingSpinner } from '../components/LoadingSpinner';
import {
  createCheckin,
  createGoal,
  deleteGoal,
  dismissReflection,
  getReflections,
  getDashboard,
  setConsent,
  setHiddenSections,
  updateGoal,
} from '../api/readiness.api';
import { GrowthDashboard, isGated } from '../types/readiness.types';
import { useFeatureFlags } from '../hooks/useFeatureFlags';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';

const ENERGY_LABELS = ['Running on empty', 'Low', 'Okay', 'Good', 'Energised'];

const SECTION_TITLES: Record<string, string> = {
  assessment: 'Your reflection progress',
  strengths: 'Strengths you described',
  growth: 'Areas you might explore',
  goals: 'Your goals',
  burnout: 'How dating feels right now',
  reflections: 'Coach reflections',
  changes: 'What changed since last time',
  history: 'Past reflections',
  preferences: 'What you are looking for',
};

export default function GrowthDashboardScreen() {
  const navigation = useNavigation<any>();
  const [data, setData] = useState<GrowthDashboard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [goalText, setGoalText] = useState('');
  const [whyOpen, setWhyOpen] = useState<string | null>(null);
  const [whyText, setWhyText] = useState<Record<string, string>>({});
  const { isOn } = useFeatureFlags();
  const reflectionsOn = isOn('coach.reflections');

  const load = useCallback(async () => {
    try {
      if (reflectionsOn) {
        // Generates new reflections (only for sustained patterns); optional.
        await getReflections()
          .then((r) => setWhyText(Object.fromEntries(r.items.map((i) => [i.id, i.why]))))
          .catch(() => undefined);
      }
      setData(await getDashboard());
      setError(null);
    } catch {
      setError('Could not load your dashboard.');
    }
  }, [reflectionsOn]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const act = async (fn: () => Promise<unknown>) => {
    try {
      await fn();
      await load();
    } catch {
      setError('Something went wrong. Please try again.');
    }
  };

  const hide = (key: string) =>
    data && act(() => setHiddenSections([...new Set([...data.hiddenSections, key])]));
  const showAll = () => act(() => setHiddenSections([]));

  if (!data) {
    return (
      <View style={styles.container}>
        <GradientHeader title="Your growth" onBack={() => navigation.goBack()} />
        {error ? <Text style={styles.error}>{error}</Text> : <LoadingSpinner />}
      </View>
    );
  }

  const s = data.sections;

  const section = (name: keyof typeof s, children: React.ReactNode) => {
    const value = s[name];
    if (isGated(value) && value.status === 'hidden') return null;
    return (
      <View key={name} style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{SECTION_TITLES[name]}</Text>
          <TouchableOpacity onPress={() => hide(name)} accessibilityLabel={`Hide ${SECTION_TITLES[name]}`}>
            <Text style={styles.hide}>Hide</Text>
          </TouchableOpacity>
        </View>
        {isGated(value) ? (
          <View>
            <Text style={styles.muted}>This is off. Turn it on to use this part of the dashboard.</Text>
            <Button
              label="Turn on"
              variant="secondary"
              onPress={() => act(() => setConsent(value.status === 'consent_needed' ? value.purpose : '', true))}
              style={styles.smallButton}
            />
          </View>
        ) : (
          children
        )}
      </View>
    );
  };

  const assessment = isGated(s.assessment) ? null : s.assessment;
  const strengths = isGated(s.strengths) ? [] : s.strengths.items;
  const growth = isGated(s.growth) ? null : s.growth;
  const goals = isGated(s.goals) ? [] : s.goals.items;
  const burnout = isGated(s.burnout) ? [] : s.burnout.items;
  const reflections = isGated(s.reflections) ? [] : s.reflections.items;
  const changes = isGated(s.changes) ? [] : s.changes.items;
  const history = isGated(s.history) ? [] : s.history.items;
  const prefCount = isGated(s.preferences) ? 0 : s.preferences.count;

  return (
    <View style={styles.container}>
      <GradientHeader title="Your growth" subtitle="Private to you" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.note}>{data.note}</Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}

        {section('assessment', <>
          {assessment ? (
            <>
              <Text style={styles.body}>
                {assessment.status === 'not_started'
                  ? 'You have not started yet.'
                  : `You have explored ${assessment.categoriesExplored} of ${assessment.categoriesTotal} topics (${assessment.progress.answered} answers).`}
              </Text>
              <Button
                label={assessment.status === 'in_progress' ? 'Continue' : assessment.status === 'completed' ? 'Reflect again' : 'Start'}
                onPress={() => navigation.navigate('ReadinessAssessment')}
                style={styles.smallButton}
              />
            </>
          ) : null}
        </>)}

        {section('strengths', <>
          {strengths.length ? (
            strengths.map((t) => (
              <Text key={t} style={styles.bullet}>• {t}</Text>
            ))
          ) : (
            <Text style={styles.muted}>Answer a few questions and what you describe will show here.</Text>
          )}
        </>)}

        {section('growth', <>
          {growth?.invitations.length ? (
            growth.invitations.map((t) => (
              <Text key={t} style={styles.bullet}>• {t}</Text>
            ))
          ) : (
            <Text style={styles.muted}>Nothing to suggest yet. That's completely fine.</Text>
          )}
          {growth?.notYetExplored.length ? (
            <Text style={styles.muted}>Not explored yet: {growth.notYetExplored.join(', ')}</Text>
          ) : null}
        </>)}

        {section('goals', <>
          {goals.map((g) => (
            <View key={g.id} style={styles.goalRow}>
              <TouchableOpacity
                onPress={() => act(() => updateGoal(g.id, g.status === 'done' ? 'active' : 'done'))}
                style={styles.goalTextWrap}
              >
                <Text style={[styles.body, g.status === 'done' && styles.done]}>
                  {g.status === 'done' ? '✓ ' : '○ '}
                  {g.title}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => act(() => deleteGoal(g.id))}>
                <Text style={styles.hide}>Remove</Text>
              </TouchableOpacity>
            </View>
          ))}
          <View style={styles.goalInputRow}>
            <TextInput
              style={styles.input}
              value={goalText}
              onChangeText={setGoalText}
              placeholder="Add a goal, e.g. ask more follow-up questions"
              placeholderTextColor={colors.textSecondary}
              maxLength={200}
            />
            <Button
              label="Add"
              onPress={() => {
                const t = goalText.trim();
                if (!t) return;
                setGoalText('');
                act(() => createGoal(t));
              }}
            />
          </View>
        </>)}

        {section('burnout', <>
          <Text style={styles.muted}>How much energy do you have for dating this week?</Text>
          <View style={styles.energyRow}>
            {ENERGY_LABELS.map((label, i) => (
              <TouchableOpacity
                key={label}
                onPress={() => act(() => createCheckin(i + 1))}
                style={[styles.energy, burnout[0]?.energy === i + 1 && styles.energyActive]}
                accessibilityLabel={label}
              >
                <Text style={styles.energyNum}>{i + 1}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {burnout[0] ? (
            <Text style={styles.muted}>
              Last check-in: {ENERGY_LABELS[burnout[0].energy - 1]}.
              {burnout[0].energy <= 2 ? ' Taking a break from dating is healthy, and nothing changes for your profile if you do.' : ''}
            </Text>
          ) : null}
        </>)}

        {section('reflections', <>
          {reflections.length ? (
            reflections.map((r) => (
              <View key={r.id} style={styles.reflection}>
                <Text style={styles.body}>{r.text}</Text>
                <View style={styles.reflectionActions}>
                  {whyText[r.id] ? (
                    <TouchableOpacity onPress={() => setWhyOpen(whyOpen === r.id ? null : r.id)}>
                      <Text style={styles.hide}>Why am I seeing this?</Text>
                    </TouchableOpacity>
                  ) : null}
                  <TouchableOpacity onPress={() => act(() => dismissReflection(r.id))}>
                    <Text style={styles.hide}>Dismiss</Text>
                  </TouchableOpacity>
                </View>
                {whyOpen === r.id ? <Text style={styles.muted}>{whyText[r.id]}</Text> : null}
              </View>
            ))
          ) : (
            <Text style={styles.muted}>No reflections yet.</Text>
          )}
        </>)}

        {section('changes', <>
          {changes.length ? (
            changes.map((c) => (
              <View key={c.title} style={styles.changeRow}>
                <Text style={styles.body}>{c.title}</Text>
                {c.added.map((a) => (
                  <Text key={a} style={styles.bullet}>+ {a}</Text>
                ))}
              </View>
            ))
          ) : (
            <Text style={styles.muted}>Complete the reflection twice to see what changed.</Text>
          )}
        </>)}

        {section('preferences', <>
          <Text style={styles.body}>{prefCount} topics answered</Text>
          <Button
            label="Edit"
            variant="secondary"
            onPress={() => navigation.navigate('RelationshipPreferences')}
            style={styles.smallButton}
          />
        </>)}

        {section('history', <>
          {history.length ? (
            history.map((h) => (
              <Text key={h.id} style={styles.muted}>
                {new Date(h.startedAt).toLocaleDateString()} · {h.status === 'completed' ? 'Completed' : 'In progress'}
              </Text>
            ))
          ) : (
            <Text style={styles.muted}>No history yet.</Text>
          )}
        </>)}

        {data.hiddenSections.length ? (
          <Button label="Show hidden sections" variant="secondary" onPress={showAll} />
        ) : null}
        {isOn('insights.public') ? (
          <Button
            label="Profile clues"
            variant="secondary"
            onPress={() => navigation.navigate('InsightsPreview')}
            style={styles.smallButton}
          />
        ) : null}
        <Button
          label="Privacy choices"
          variant="secondary"
          onPress={() => navigation.navigate('ConsentSettings')}
          style={styles.smallButton}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  note: { ...typography.label, color: colors.textSecondary, marginBottom: spacing.lg },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  cardTitle: { ...typography.h3, color: colors.textPrimary, flex: 1 },
  hide: { ...typography.label, color: colors.textSecondary },
  body: { ...typography.body, color: colors.textPrimary },
  muted: { ...typography.label, color: colors.textSecondary, marginTop: spacing.xs },
  bullet: { ...typography.body, color: colors.textPrimary, marginBottom: spacing.xs },
  error: { ...typography.label, color: colors.primary, margin: spacing.lg },
  smallButton: { marginTop: spacing.md },
  goalRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  goalTextWrap: { flex: 1 },
  done: { color: colors.textSecondary, textDecorationLine: 'line-through' },
  goalInputRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
  input: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    ...typography.body,
    color: colors.textPrimary,
  },
  energyRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  energy: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  energyActive: { borderColor: colors.primary, backgroundColor: '#FFF0F3' },
  energyNum: { ...typography.label, fontSize: 15, color: colors.textPrimary },
  changeRow: { marginBottom: spacing.sm },
  reflection: { marginBottom: spacing.md },
  reflectionActions: { flexDirection: 'row', gap: spacing.lg, marginTop: spacing.xs },
});
