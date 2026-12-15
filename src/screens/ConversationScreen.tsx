import React, { useState, useRef } from 'react';
import {
  View, Text, FlatList, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { MessageBubble } from '../components/MessageBubble';
import { FlagReasonSheet, FlagCategory } from '../components/FlagReasonSheet';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useMessages } from '../hooks/useMessages';
import { useFlaggedMessages } from '../hooks/useFlaggedMessages';
import { Message } from '../types/message.types';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';

type RouteParams = { matchId: string; matchName: string };

const SEED_MATCH_ID = 'match-jessie-jordan-001';

export default function ConversationScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<RouteProp<{ params: RouteParams }, 'params'>>();
  const { matchId = SEED_MATCH_ID, matchName = 'Match' } = route.params ?? {};

  const { messages, loading, send, heart, currentUserId } = useMessages(matchId);
  const { flag, unflag, isFlagged, getFlagForMessage } = useFlaggedMessages();

  const [input, setInput] = useState('');
  const [pendingFlagMsg, setPendingFlagMsg] = useState<Message | null>(null);
  const listRef = useRef<FlatList>(null);

  const flaggedReceived = messages.filter(
    (m) => m.senderId !== currentUserId && isFlagged(m.id),
  );

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    setInput('');
    await send(trimmed);
    listRef.current?.scrollToEnd({ animated: true });
  };

  // Tapping the flag icon opens the reason picker
  const handleFlagTap = (message: Message) => {
    if (isFlagged(message.id)) {
      // Already flagged — unflag it
      const existing = getFlagForMessage(message.id);
      if (existing) unflag(existing.id);
    } else {
      setPendingFlagMsg(message);
    }
  };

  // User selected a reason from the sheet
  const handleReasonSelected = async (category: FlagCategory) => {
    if (!pendingFlagMsg) return;
    const actorId = pendingFlagMsg.senderId; // the person who sent the message
    setPendingFlagMsg(null);
    await flag(
      pendingFlagMsg.id,
      pendingFlagMsg.text,
      matchName,
      actorId,
      category,
      matchId,
    );
  };

  const goToCoach = () => {
    navigation.navigate('Coach', {
      screen: 'CoachMain',
      params: {
        flaggedMessages: flaggedReceived.map((m) => ({ text: m.text, matchName })),
      },
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerName}>{matchName}</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Coach banner when flags exist */}
      {flaggedReceived.length > 0 && (
        <TouchableOpacity style={styles.coachBanner} onPress={goToCoach} activeOpacity={0.85}>
          <Text style={styles.coachBannerText}>
            🤖 Talk to Coach about {flaggedReceived.length} flagged message{flaggedReceived.length > 1 ? 's' : ''}
          </Text>
        </TouchableOpacity>
      )}

      {/* Messages */}
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={styles.list}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        renderItem={({ item }) => (
          <MessageBubble
            message={item}
            isMine={item.senderId === currentUserId}
            isFlaggedLocally={isFlagged(item.id)}
            onHeart={heart}
            onFlag={handleFlagTap}
          />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No messages yet. Say hi! 👋</Text>
        }
      />

      {/* Input */}
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Message..."
          placeholderTextColor={colors.textSecondary}
          returnKeyType="send"
          onSubmitEditing={handleSend}
        />
        <TouchableOpacity onPress={handleSend} style={styles.sendBtn} activeOpacity={0.8}>
          <Text style={styles.sendLabel}>Send</Text>
        </TouchableOpacity>
      </View>

      {/* Flag reason picker */}
      <FlagReasonSheet
        visible={!!pendingFlagMsg}
        messagePreview={pendingFlagMsg?.text ?? ''}
        onSelect={handleReasonSelected}
        onCancel={() => setPendingFlagMsg(null)}
      />
    </KeyboardAvoidingView>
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
  headerName: { ...typography.h3, color: colors.textPrimary },
  coachBanner: {
    backgroundColor: colors.primary + '15',
    borderBottomWidth: 1, borderBottomColor: colors.primary + '30',
    paddingVertical: spacing.sm, paddingHorizontal: spacing.lg,
  },
  coachBannerText: { ...typography.label, color: colors.primary, fontWeight: '600' },
  list: { paddingTop: spacing.md, paddingBottom: spacing.lg },
  emptyText: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xxl },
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
  sendBtn: {
    backgroundColor: colors.primary, borderRadius: radius.pill,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.sm,
  },
  sendLabel: { ...typography.label, color: colors.white, fontWeight: '600' },
});
