import React from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { AssessmentQuestion } from '../types/readiness.types';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';

interface QuestionCardProps {
  question: AssessmentQuestion;
  selected: string[];
  reflection: string;
  onToggle: (optionId: string) => void;
  onReflectionChange: (text: string) => void;
}

/** One question at a time. There are no right answers, so options are never coloured as good/bad. */
export function QuestionCard({
  question,
  selected,
  reflection,
  onToggle,
  onReflectionChange,
}: QuestionCardProps) {
  const isReflection = question.format === 'reflection';
  return (
    <View style={styles.card}>
      <Text style={styles.prompt}>{question.prompt}</Text>
      {question.multi ? <Text style={styles.hint}>Choose any that fit</Text> : null}
      {isReflection ? (
        <>
          <Text style={styles.hint}>Optional — only you can see this, and it is stored encrypted.</Text>
          <TextInput
            testID="reflection-input"
            style={styles.input}
            value={reflection}
            onChangeText={onReflectionChange}
            placeholder="Write as much or as little as you like"
            placeholderTextColor={colors.textSecondary}
            multiline
            maxLength={2000}
          />
        </>
      ) : (
        question.options.map((o) => {
          const active = selected.includes(o.id);
          return (
            <TouchableOpacity
              key={o.id}
              testID={`option-${o.id}`}
              accessibilityRole={question.multi ? 'checkbox' : 'radio'}
              accessibilityState={{ checked: active }}
              onPress={() => onToggle(o.id)}
              activeOpacity={0.8}
              style={[styles.option, active && styles.optionActive]}
            >
              <Text style={[styles.optionText, active && styles.optionTextActive]}>{o.label}</Text>
            </TouchableOpacity>
          );
        })
      )}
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
  prompt: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.md },
  hint: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing.sm },
  option: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  optionActive: { borderColor: colors.primary, backgroundColor: '#FFF0F3' },
  optionText: { ...typography.body, color: colors.textPrimary },
  optionTextActive: { color: colors.primary, fontWeight: '600' },
  input: {
    minHeight: 120,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.md,
    textAlignVertical: 'top',
    ...typography.body,
    color: colors.textPrimary,
  },
});
