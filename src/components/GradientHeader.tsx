import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

interface GradientHeaderProps {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  onBack?: () => void;
}

export function GradientHeader({ title, subtitle, right, onBack }: GradientHeaderProps) {
  return (
    <LinearGradient colors={['#FF5E78', '#FF9A3C']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.container}>
      <View style={styles.row}>
        {onBack ? (
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.backBtn} />
        )}
        <View style={styles.center}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        <View style={styles.rightSlot}>{right ?? null}</View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: spacing.xl + spacing.lg, paddingBottom: spacing.lg, paddingHorizontal: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { width: 40 },
  backIcon: { fontSize: 22, color: colors.white },
  center: { flex: 1, alignItems: 'center' },
  rightSlot: { width: 40, alignItems: 'flex-end' },
  title: { ...typography.h2, color: colors.white },
  subtitle: { ...typography.caption, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
});
