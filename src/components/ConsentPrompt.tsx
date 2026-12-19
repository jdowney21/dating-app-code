import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button } from './Button';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';

interface ConsentPromptProps {
  title: string;
  description: string;
  onAllow: () => void;
  onManage?: () => void;
}

/** Shown instead of a feature until the user opts in. Nothing is collected before they do. */
export function ConsentPrompt({ title, description, onAllow, onManage }: ConsentPromptProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      <Button label="Allow and continue" onPress={onAllow} style={styles.button} />
      {onManage ? (
        <Button label="Privacy settings" variant="secondary" onPress={onManage} style={styles.button} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.sm },
  description: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.md },
  button: { marginTop: spacing.sm },
});
