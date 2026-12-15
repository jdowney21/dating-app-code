import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { BehaviorPattern } from '../types/behavior.types';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { shadow } from '../theme/shadows';

interface HeadsUpCardProps {
  visible: boolean;
  patterns: BehaviorPattern[];
  onProceed: () => void;
  onPass: () => void;
}

export function HeadsUpCard({ visible, patterns, onProceed, onPass }: HeadsUpCardProps) {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.icon}>💙</Text>
          <Text style={styles.title}>Heads Up</Text>
          <Text style={styles.subtitle}>
            Other users have shared some experiences with this person.
          </Text>

          <View style={styles.patterns}>
            {patterns.map((p) => (
              <View key={p.type} style={styles.patternRow}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.patternText}>{p.message}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.disclaimer}>
            This is based on community feedback. Trust your instincts.
          </Text>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.passBtn} onPress={onPass} activeOpacity={0.8}>
              <Text style={styles.passBtnText}>Pass</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.proceedBtn} onPress={onProceed} activeOpacity={0.8}>
              <Text style={styles.proceedBtnText}>Got it, continue</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  card: {
    backgroundColor: colors.white, borderRadius: radius.lg,
    padding: spacing.xl, width: '100%', alignItems: 'center',
    ...shadow(0.2, 20, 8),
  },
  icon: { fontSize: 40, marginBottom: spacing.sm },
  title: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.xs },
  subtitle: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.lg },
  patterns: { alignSelf: 'stretch', marginBottom: spacing.md },
  patternRow: { flexDirection: 'row', marginBottom: spacing.sm },
  bullet: { ...typography.body, color: colors.primary, marginRight: spacing.sm, marginTop: 1 },
  patternText: { ...typography.body, color: colors.textPrimary, flex: 1 },
  disclaimer: {
    ...typography.caption, color: colors.textSecondary,
    textAlign: 'center', fontStyle: 'italic',
    marginBottom: spacing.xl, paddingHorizontal: spacing.md,
  },
  actions: { flexDirection: 'row', gap: spacing.md, alignSelf: 'stretch' },
  passBtn: {
    flex: 1, paddingVertical: spacing.md, borderRadius: radius.pill,
    borderWidth: 1.5, borderColor: colors.border, alignItems: 'center',
  },
  passBtnText: { ...typography.label, color: colors.textSecondary, fontWeight: '600' },
  proceedBtn: {
    flex: 2, paddingVertical: spacing.md, borderRadius: radius.pill,
    backgroundColor: colors.primary, alignItems: 'center',
  },
  proceedBtnText: { ...typography.label, color: colors.white, fontWeight: '700' },
});
