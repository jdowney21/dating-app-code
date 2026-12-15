import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Lesson } from '../types/lesson.types';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';

type RouteParams = { lesson: Lesson; onComplete: (id: string) => void };

const CATEGORY_COLORS: Record<string, string> = {
  Profile: '#FF5E78', Messaging: '#FF9A3C', Engagement: '#7C83FD',
  Dating: '#4CAF50', Resilience: '#9C27B0',
};

export default function LessonDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<{ params: RouteParams }, 'params'>>();
  const { lesson, onComplete } = route.params;
  const [completed, setCompleted] = useState(lesson.completed);
  const tagColor = CATEGORY_COLORS[lesson.category] ?? colors.textSecondary;

  const handleComplete = async () => {
    if (completed) return;
    await onComplete(lesson.id);
    setCompleted(true);
  };

  const renderContent = (text: string) =>
    text.split('\n\n').map((para, i) => (
      <Text key={i} style={para.startsWith('**') ? styles.heading : styles.body}>
        {para.replace(/\*\*/g, '')}
      </Text>
    ));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={[styles.tag, { backgroundColor: tagColor + '22' }]}>
          <Text style={[styles.tagText, { color: tagColor }]}>{lesson.category}</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{lesson.title}</Text>
        <Text style={styles.meta}>⏱ {lesson.estimatedMinutes} min read</Text>
        <View style={styles.divider} />
        {renderContent(lesson.content)}
        <View style={{ height: spacing.xxl * 2 }} />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          onPress={handleComplete}
          style={[styles.completeBtn, completed && styles.completedBtn]}
          activeOpacity={completed ? 1 : 0.85}
        >
          <Text style={styles.completeBtnText}>
            {completed ? '✓ Completed' : 'Mark as Complete'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.lg, paddingTop: spacing.xl, paddingBottom: spacing.md,
    backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backBtn: { width: 40, alignItems: 'flex-start' },
  backIcon: { fontSize: 22, color: colors.primary },
  tag: { borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  tagText: { ...typography.label, fontWeight: '700' },
  content: { padding: spacing.lg },
  title: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.xs },
  meta: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing.lg },
  divider: { height: 1, backgroundColor: colors.border, marginBottom: spacing.lg },
  heading: { ...typography.label, color: colors.textPrimary, fontWeight: '700', marginBottom: spacing.sm, marginTop: spacing.md },
  body: { ...typography.body, color: colors.textPrimary, lineHeight: 24, marginBottom: spacing.md },
  footer: {
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border,
  },
  completeBtn: {
    backgroundColor: colors.primary, borderRadius: radius.pill,
    paddingVertical: spacing.md, alignItems: 'center',
  },
  completedBtn: { backgroundColor: colors.success },
  completeBtnText: { ...typography.label, color: colors.white, fontWeight: '700', fontSize: 15 },
});
