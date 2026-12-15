import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, ScrollView } from 'react-native';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';

export type FlagCategory =
  | 'sexual_opener'
  | 'boundary_push'
  | 'off_app_request'
  | 'love_bomb'
  | 'ghosting'
  | 'threatening'
  | 'other';

const REASONS: { category: FlagCategory; label: string; emoji: string }[] = [
  { category: 'sexual_opener',  label: 'Got sexual too fast',          emoji: '🚫' },
  { category: 'boundary_push', label: 'Pushed my boundary',            emoji: '⚠️' },
  { category: 'off_app_request',label: 'Tried to move off app',        emoji: '📲' },
  { category: 'love_bomb',      label: 'Love-bombing / too intense',   emoji: '💣' },
  { category: 'ghosting',       label: 'Went cold after intensity',     emoji: '👻' },
  { category: 'threatening',    label: 'Threatening or hostile',        emoji: '🔴' },
  { category: 'other',          label: 'Other concern',                 emoji: '🚩' },
];

interface FlagReasonSheetProps {
  visible: boolean;
  messagePreview: string;
  onSelect: (category: FlagCategory) => void;
  onCancel: () => void;
}

export function FlagReasonSheet({ visible, messagePreview, onSelect, onCancel }: FlagReasonSheetProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onCancel} />
      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.title}>Why are you flagging this?</Text>
        {messagePreview ? (
          <Text style={styles.preview} numberOfLines={2}>"{messagePreview}"</Text>
        ) : null}
        <Text style={styles.note}>This is private. We use patterns across users to improve safety.</Text>

        <ScrollView showsVerticalScrollIndicator={false}>
          {REASONS.map(({ category, label, emoji }) => (
            <TouchableOpacity
              key={category}
              style={styles.option}
              activeOpacity={0.7}
              onPress={() => onSelect(category)}
            >
              <Text style={styles.optionEmoji}>{emoji}</Text>
              <Text style={styles.optionLabel}>{label}</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingBottom: spacing.xl,
    maxHeight: '80%',
  },
  handle: {
    width: 40, height: 4, backgroundColor: colors.border,
    borderRadius: radius.pill, alignSelf: 'center',
    marginTop: spacing.sm, marginBottom: spacing.md,
  },
  title: { ...typography.h3, color: colors.textPrimary, paddingHorizontal: spacing.lg, marginBottom: spacing.xs },
  preview: {
    ...typography.body, color: colors.textSecondary, fontStyle: 'italic',
    paddingHorizontal: spacing.lg, marginBottom: spacing.xs,
  },
  note: {
    ...typography.caption, color: colors.textSecondary,
    paddingHorizontal: spacing.lg, marginBottom: spacing.md,
  },
  option: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: spacing.md, paddingHorizontal: spacing.lg,
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  optionEmoji: { fontSize: 20, marginRight: spacing.md, width: 28 },
  optionLabel: { ...typography.body, color: colors.textPrimary, flex: 1 },
  chevron: { fontSize: 20, color: colors.textSecondary },
  cancelBtn: {
    marginHorizontal: spacing.lg, marginTop: spacing.md,
    paddingVertical: spacing.md, alignItems: 'center',
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.pill,
  },
  cancelText: { ...typography.label, color: colors.textSecondary },
});
