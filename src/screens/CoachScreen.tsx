import React, { useState } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const COACH_HEADER = require('../../assets/illustrations/coach-header.png');
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { apiClient } from '../api/client';
import { LessonCard } from '../components/LessonCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useLessons } from '../hooks/useLessons';
import { useFeatureFlags } from '../hooks/useFeatureFlags';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';

interface ChatMessage { id: string; role: 'user' | 'coach'; text: string; }
interface FlaggedContext { text: string; matchName: string; }
type RouteParams = { flaggedMessages?: FlaggedContext[] };

export default function CoachScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<{ params: RouteParams }, 'params'>>();
  const initialFlagged = route.params?.flaggedMessages ?? [];

  const [mode, setMode] = useState<'chat' | 'learn'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    initialFlagged.length > 0
      ? [{
          id: 'context-0',
          role: 'coach',
          text: `💬 I can see ${initialFlagged.length} flagged message${initialFlagged.length > 1 ? 's' : ''} from ${initialFlagged[0].matchName}. What would you like to discuss about them?`,
        }]
      : [],
  );
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { lessons, progress, markComplete } = useLessons();
  const { isOn } = useFeatureFlags();

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await apiClient.post<{ advice: string }>('/coach', {
        prompt: trimmed,
        flaggedMessages: initialFlagged,
      });
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: 'coach', text: data.advice ?? 'No advice at this time.' },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: 'coach', text: 'Could not reach the coach. Try again!' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleLessonPress = (lesson: any) => {
    navigation.navigate('LessonDetail', { lesson, onComplete: markComplete });
  };

  const progressPct = progress.total > 0 ? (progress.completed / progress.total) * 100 : 0;

  return (
    <View style={styles.container}>
      {/* Header with toggle */}
      <LinearGradient colors={['#FF5E78', '#FF9A3C']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.header}>
        <Text style={styles.heading}>Coach</Text>
        <View style={styles.toggle}>
          <TouchableOpacity
            onPress={() => setMode('chat')}
            style={[styles.toggleBtn, mode === 'chat' && styles.toggleActive]}
          >
            <Text style={[styles.toggleText, mode === 'chat' && styles.toggleTextActive]}>Chat</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setMode('learn')}
            style={[styles.toggleBtn, mode === 'learn' && styles.toggleActive]}
          >
            <Text style={[styles.toggleText, mode === 'learn' && styles.toggleTextActive]}>Learn</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {mode === 'chat' ? (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <FlatList
            data={messages}
            keyExtractor={(m) => m.id}
            contentContainerStyle={styles.chatList}
            renderItem={({ item }) => (
              <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.coachBubble]}>
                <Text style={[styles.bubbleText, item.role === 'user' && styles.userText]}>{item.text}</Text>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>Ask your AI coach anything about dating 💬</Text>
            }
          />
          {loading && (
            <View style={styles.typingRow}>
              <Text style={styles.typingText}>Coach is thinking...</Text>
            </View>
          )}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder="Ask for advice..."
              placeholderTextColor={colors.textSecondary}
              returnKeyType="send"
              onSubmitEditing={handleSend}
              editable={!loading}
            />
            <TouchableOpacity onPress={handleSend} style={styles.sendBtn} activeOpacity={0.8}>
              <Text style={styles.sendLabel}>Send</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      ) : (
        <ScrollView contentContainerStyle={styles.learnContent} showsVerticalScrollIndicator={false}>
          {/* Relationship readiness entry point (feature-flagged; off by default) */}
          {isOn('growth.dashboard') && (
            <TouchableOpacity
              style={styles.growCard}
              onPress={() => navigation.navigate('GrowthDashboard')}
              activeOpacity={0.85}
            >
              <Text style={styles.growTitle}>Grow: reflect on how you date</Text>
              <Text style={styles.growText}>
                Private questions, goals and check-ins. No scores, and nothing is shared with matches.
              </Text>
            </TouchableOpacity>
          )}

          {/* Progress bar */}
          <View style={styles.progressCard}>
            <Text style={styles.progressLabel}>
              {progress.completed} of {progress.total} lessons complete
            </Text>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progressPct}%` as any }]} />
            </View>
          </View>

          {/* Lesson cards */}
          {lessons.length === 0 ? (
            <LoadingSpinner />
          ) : (
            lessons.map((lesson) => (
              <LessonCard key={lesson.id} lesson={lesson} onPress={handleLessonPress} />
            ))
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.lg, paddingTop: spacing.xl + spacing.lg, paddingBottom: spacing.lg,
  },
  heading: { ...typography.h2, color: colors.white },
  toggle: {
    flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: radius.pill, padding: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)',
  },
  toggleBtn: { paddingHorizontal: spacing.lg, paddingVertical: spacing.xs, borderRadius: radius.pill },
  toggleActive: { backgroundColor: colors.white },
  toggleText: { ...typography.label, color: 'rgba(255,255,255,0.8)' },
  toggleTextActive: { color: colors.primary, fontWeight: '700' },
  chatList: { padding: spacing.lg, flexGrow: 1 },
  bubble: { maxWidth: '80%', borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm },
  coachBubble: { backgroundColor: colors.white, alignSelf: 'flex-start', borderWidth: 1, borderColor: colors.border },
  userBubble: { backgroundColor: colors.primary, alignSelf: 'flex-end' },
  bubbleText: { ...typography.body, color: colors.textPrimary },
  userText: { color: colors.white },
  emptyText: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xxl },
  typingRow: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  typingText: { ...typography.caption, color: colors.textSecondary, fontStyle: 'italic' },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    borderTopWidth: 1, borderTopColor: colors.border,
    backgroundColor: colors.white, gap: spacing.sm,
  },
  input: {
    flex: 1, backgroundColor: colors.background, borderRadius: radius.pill,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.sm,
    ...typography.body, color: colors.textPrimary,
  },
  sendBtn: { backgroundColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  sendLabel: { ...typography.label, color: colors.white, fontWeight: '600' },
  learnContent: { padding: spacing.lg },
  growCard: {
    backgroundColor: colors.white, borderRadius: radius.md,
    padding: spacing.lg, marginBottom: spacing.lg,
    borderWidth: 1.5, borderColor: colors.primary,
  },
  growTitle: { ...typography.h3, color: colors.textPrimary },
  growText: { ...typography.label, color: colors.textSecondary, marginTop: spacing.xs },
  progressCard: {
    backgroundColor: colors.white, borderRadius: radius.md,
    padding: spacing.lg, marginBottom: spacing.lg,
    borderWidth: 1, borderColor: colors.border,
  },
  progressLabel: { ...typography.label, color: colors.textPrimary, marginBottom: spacing.sm },
  progressTrack: { height: 8, backgroundColor: colors.border, borderRadius: radius.pill, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: radius.pill },
});
