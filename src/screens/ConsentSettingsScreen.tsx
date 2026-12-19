import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { GradientHeader } from '../components/GradientHeader';
import { ConsentToggle } from '../components/ConsentToggle';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useConsent } from '../hooks/useConsent';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

export default function ConsentSettingsScreen() {
  const navigation = useNavigation<any>();
  const { items, loading, error, update } = useConsent();

  return (
    <View style={styles.container}>
      <GradientHeader title="Privacy choices" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.intro}>
          Everything here is off until you turn it on. Turning something off deletes the information
          stored for it. Your private answers and coaching are never shown to matches or used to rank you.
        </Text>
        {loading ? <LoadingSpinner /> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {items.map((item) => (
          <ConsentToggle key={item.purpose} item={item} onChange={update} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  intro: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.lg },
  error: { ...typography.label, color: colors.primary, marginBottom: spacing.md },
});
