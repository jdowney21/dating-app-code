import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { Lesson } from '../types/lesson.types';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';

const CATEGORY_COLORS: Record<string, string> = {
  Profile: '#FF5E78',
  Messaging: '#FF9A3C',
  Engagement: '#7C83FD',
  Dating: '#4CAF50',
  Resilience: '#9C27B0',
};

interface LessonCardProps {
  lesson: Lesson;
  onPress: (lesson: Lesson) => void;
}

export function LessonCard({ lesson, onPress }: LessonCardProps) {
  const tagColor = CATEGORY_COLORS[lesson.category] ?? colors.textSecondary;

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={() => onPress(lesson)} style={styles.card}>
      <View style={styles.left}>
        <View style={styles.topRow}>
          <View style={[styles.tag, { backgroundColor: tagColor + '22' }]}>
            <Text style={[styles.tagText, { color: tagColor }]}>{lesson.category}</Text>
          </View>
          {lesson.isPremium && (
            <View style={styles.premiumTag}>
              <Text style={styles.premiumText}>✨ Premium</Text>
            </View>
          )}
        </View>
        <Text style={styles.title}>{lesson.title}</Text>
        <Text style={styles.description} numberOfLines={2}>{lesson.description}</Text>
        <Text style={styles.time}>⏱ {lesson.estimatedMinutes} min</Text>
      </View>

      <View style={styles.right}>
        {lesson.completed ? (
          <View style={styles.checkCircle}>
            <Text style={styles.checkIcon}>✓</Text>
          </View>
        ) : (
          <View style={styles.emptyCircle} />
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  left: { flex: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs, flexWrap: 'wrap', gap: spacing.xs },
  tag: { borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 2 },
  tagText: { ...typography.caption, fontWeight: '600' },
  premiumTag: { backgroundColor: '#FFF3CD', borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 2 },
  premiumText: { ...typography.caption, color: '#856404', fontWeight: '600' },
  title: { ...typography.label, color: colors.textPrimary, fontWeight: '700', marginBottom: spacing.xs },
  description: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing.xs },
  time: { ...typography.caption, color: colors.textSecondary },
  right: { marginLeft: spacing.md },
  checkCircle: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  checkIcon: { color: colors.white, fontSize: 14, fontWeight: '700' },
  emptyCircle: {
    width: 28, height: 28, borderRadius: 14,
    borderWidth: 2, borderColor: colors.border,
  },
});
