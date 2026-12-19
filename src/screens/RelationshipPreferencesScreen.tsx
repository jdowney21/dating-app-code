import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { GradientHeader } from '../components/GradientHeader';
import { Button } from '../components/Button';
import { ConsentPrompt } from '../components/ConsentPrompt';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useConsent } from '../hooks/useConsent';
import { getDimensions, getPreferences, savePreferences } from '../api/readiness.api';
import { CompatibilityDimension, Importance, RelationshipPreference } from '../types/readiness.types';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';

const IMPORTANCE: { value: Importance; label: string }[] = [
  { value: 'flexible', label: 'Flexible' },
  { value: 'important', label: 'Important' },
  { value: 'dealbreaker', label: 'Must-have' },
];

export default function RelationshipPreferencesScreen() {
  const navigation = useNavigation<any>();
  const consent = useConsent();
  const allowed = consent.has('matching.personalization');

  const [dimensions, setDimensions] = useState<CompatibilityDimension[]>([]);
  const [prefs, setPrefs] = useState<Record<string, RelationshipPreference>>({});
  const [status, setStatus] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [dims, saved] = await Promise.all([getDimensions(), getPreferences()]);
      setDimensions(dims);
      const map: Record<string, RelationshipPreference> = {};
      saved.forEach((p) => {
        map[p.dimensionKey] = { dimensionKey: p.dimensionKey, value: p.value, importance: p.importance };
      });
      setPrefs(map);
    } catch {
      setStatus('Could not load your preferences.');
    }
  }, []);

  useEffect(() => {
    if (allowed) load();
  }, [allowed, load]);

  const choose = (dimensionKey: string, value: string) =>
    setPrefs((p) => ({
      ...p,
      [dimensionKey]: { dimensionKey, value, importance: p[dimensionKey]?.importance ?? 'important' },
    }));

  const setImportance = (dimensionKey: string, importance: Importance) =>
    setPrefs((p) => (p[dimensionKey] ? { ...p, [dimensionKey]: { ...p[dimensionKey], importance } } : p));

  const save = async () => {
    try {
      await savePreferences(Object.values(prefs));
      setStatus('Saved.');
    } catch {
      setStatus('Could not save. Please try again.');
    }
  };

  if (consent.loading) return <LoadingSpinner />;

  return (
    <View style={styles.container}>
      <GradientHeader title="What you're looking for" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        {!allowed ? (
          <ConsentPrompt
            title="Share what matters to you"
            description="Tell us how you like to communicate and what you're looking for. In future this may help explain where you and a match line up. It will never hide anyone from you or hide you from others."
            onAllow={() => consent.update('matching.personalization', true)}
            onManage={() => navigation.navigate('ConsentSettings')}
          />
        ) : dimensions.length === 0 ? (
          <LoadingSpinner />
        ) : (
          <>
            <Text style={styles.intro}>Answer any you like. Skipped topics simply stay unknown.</Text>
            {dimensions.map((d) => {
              const pref = prefs[d.key];
              return (
                <View key={d.key} style={styles.card}>
                  <Text style={styles.label}>{d.label}</Text>
                  <View style={styles.chips}>
                    {d.options.map((o) => (
                      <TouchableOpacity
                        key={o.value}
                        onPress={() => choose(d.key, o.value)}
                        style={[styles.chip, pref?.value === o.value && styles.chipActive]}
                      >
                        <Text style={[styles.chipText, pref?.value === o.value && styles.chipTextActive]}>
                          {o.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  {pref ? (
                    <View style={styles.chips}>
                      {IMPORTANCE.map((i) => (
                        <TouchableOpacity
                          key={i.value}
                          onPress={() => setImportance(d.key, i.value)}
                          style={[styles.smallChip, pref.importance === i.value && styles.chipActive]}
                        >
                          <Text
                            style={[styles.smallText, pref.importance === i.value && styles.chipTextActive]}
                          >
                            {i.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  ) : null}
                </View>
              );
            })}
            {status ? <Text style={styles.status}>{status}</Text> : null}
            <Button label="Save preferences" onPress={save} />
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  intro: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.lg },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: { ...typography.label, fontSize: 15, fontWeight: '600', color: colors.textPrimary, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
  chip: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  smallChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  chipActive: { borderColor: colors.primary, backgroundColor: '#FFF0F3' },
  chipText: { ...typography.label, color: colors.textPrimary },
  smallText: { ...typography.caption, color: colors.textSecondary },
  chipTextActive: { color: colors.primary, fontWeight: '600' },
  status: { ...typography.label, color: colors.textSecondary, marginBottom: spacing.md, textAlign: 'center' },
});
