import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { GradientHeader } from '../components/GradientHeader';
import { Button } from '../components/Button';
import { ConsentPrompt } from '../components/ConsentPrompt';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useConsent } from '../hooks/useConsent';
import {
  InsightPreview,
  appealInsight,
  getInsightPreview,
  hideInsight,
  publishInsights,
  removeAllInsights,
} from '../api/readiness.api';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';

const SOURCE_LABEL = { declared: 'In your words', activity: 'Based on app activity' } as const;

/** Only reachable when the insights.public flag is on (off by default). */
export default function InsightsPreviewScreen() {
  const navigation = useNavigation<any>();
  const consent = useConsent();
  const allowed = consent.has('insights.public');
  const [data, setData] = useState<InsightPreview | null>(null);
  const [appealing, setAppealing] = useState<string | null>(null);
  const [appealText, setAppealText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async (fn: () => Promise<InsightPreview | unknown>) => {
    try {
      const r = await fn();
      setData(r && typeof r === 'object' && 'indicators' in r ? (r as InsightPreview) : await getInsightPreview());
      setError(null);
    } catch {
      setError('Something went wrong. Please try again.');
    }
  }, []);

  useEffect(() => {
    if (allowed) run(getInsightPreview);
  }, [allowed, run]);

  if (consent.loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <GradientHeader title="Profile clues" subtitle="Preview before anything is public" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        {!allowed ? (
          <ConsentPrompt
            title="Show a few clues on your profile?"
            description="You choose short, positive labels to show on your profile, such as 'Prefers intentional communication'. You see each one first, and you can hide, correct or remove them at any time."
            onAllow={() => consent.update('insights.public', true)}
            onManage={() => navigation.navigate('ConsentSettings')}
          />
        ) : !data ? (
          error ? <Text style={styles.error}>{error}</Text> : <LoadingSpinner />
        ) : (
          <>
            <Text style={styles.note}>{data.note}</Text>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            {data.indicators
              .filter((i) => i.eligible || i.state !== 'not_published')
              .map((i) => (
                <View key={i.key} style={styles.card}>
                  <Text style={styles.label}>{i.label}</Text>
                  <Text style={styles.source}>{SOURCE_LABEL[i.source]}</Text>
                  <Text style={styles.muted}>{i.explanation}</Text>
                  <View style={styles.row}>
                    {i.state === 'published' ? (
                      <>
                        <Text style={styles.badge}>Public</Text>
                        <TouchableOpacity onPress={() => run(() => hideInsight(i.key))}>
                          <Text style={styles.link}>Hide</Text>
                        </TouchableOpacity>
                      </>
                    ) : i.eligible ? (
                      <TouchableOpacity onPress={() => run(() => publishInsights([i.key]))}>
                        <Text style={styles.link}>Show on my profile</Text>
                      </TouchableOpacity>
                    ) : (
                      <Text style={styles.muted}>No longer applies</Text>
                    )}
                    <TouchableOpacity onPress={() => setAppealing(appealing === i.key ? null : i.key)}>
                      <Text style={styles.link}>This isn't right</Text>
                    </TouchableOpacity>
                  </View>
                  {appealing === i.key ? (
                    <View>
                      <TextInput
                        style={styles.input}
                        value={appealText}
                        onChangeText={setAppealText}
                        placeholder="Optional: tell us what's wrong"
                        placeholderTextColor={colors.textSecondary}
                        maxLength={1000}
                        multiline
                      />
                      <Button
                        label="Send and hide it"
                        variant="secondary"
                        onPress={() => {
                          const msg = appealText.trim() || undefined;
                          setAppealing(null);
                          setAppealText('');
                          run(() => appealInsight(i.key, msg));
                        }}
                      />
                    </View>
                  ) : null}
                </View>
              ))}
            {data.indicators.every((i) => !i.eligible && i.state === 'not_published') ? (
              <Text style={styles.muted}>Nothing to show yet. Sharing your preferences can add clues here.</Text>
            ) : null}
            <Button label="Remove all clues" variant="secondary" onPress={() => run(removeAllInsights)} style={styles.remove} />
          </>
        )}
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
  label: { ...typography.h3, color: colors.textPrimary },
  source: { ...typography.caption, color: colors.primary, marginTop: spacing.xs },
  muted: { ...typography.label, color: colors.textSecondary, marginTop: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg, marginTop: spacing.md },
  badge: { ...typography.caption, color: colors.white, backgroundColor: colors.success, paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.pill, overflow: 'hidden' },
  link: { ...typography.label, color: colors.primary, fontWeight: '600' },
  input: {
    minHeight: 80,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginVertical: spacing.sm,
    textAlignVertical: 'top',
    ...typography.body,
    color: colors.textPrimary,
  },
  error: { ...typography.label, color: colors.primary, marginBottom: spacing.md },
  remove: { marginTop: spacing.lg },
});
