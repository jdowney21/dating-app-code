import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Message } from '../types/message.types';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { shadow } from '../theme/shadows';

interface MessageBubbleProps {
  message: Message;
  isMine: boolean;
  isFlaggedLocally: boolean;
  onHeart: (id: string) => void;
  onFlag: (message: Message) => void;
}

export function MessageBubble({ message, isMine, isFlaggedLocally, onHeart, onFlag }: MessageBubbleProps) {
  return (
    <View style={[styles.row, isMine ? styles.rowRight : styles.rowLeft]}>
      {!isMine && (
        <TouchableOpacity onPress={() => onFlag(message)} style={styles.flagBtn}>
          <Text style={styles.flagIcon}>{isFlaggedLocally ? '🚩' : '⚑'}</Text>
        </TouchableOpacity>
      )}

      <View style={styles.bubbleWrap}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => !isMine && onHeart(message.id)}
          onLongPress={() => !isMine && onHeart(message.id)}
        >
          <View style={[styles.bubble, isMine ? styles.mine : styles.theirs]}>
            <Text style={[styles.text, isMine && styles.textMine]}>{message.text}</Text>
          </View>
        </TouchableOpacity>

        {message.isHearted && (
          <View style={[styles.heartBadge, isMine ? styles.heartLeft : styles.heartRight]}>
            <Text style={styles.heartIcon}>❤️</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: spacing.sm, paddingHorizontal: spacing.lg },
  rowRight: { justifyContent: 'flex-end' },
  rowLeft: { justifyContent: 'flex-start' },
  bubbleWrap: { position: 'relative', maxWidth: '75%' },
  bubble: {
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
  },
  mine: { backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  theirs: { backgroundColor: colors.white, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: colors.border },
  text: { ...typography.body, color: colors.textPrimary },
  textMine: { color: colors.white },
  heartBadge: {
    position: 'absolute',
    bottom: -10,
    backgroundColor: colors.white,
    borderRadius: radius.pill,
    paddingHorizontal: 4,
    paddingVertical: 1,
    ...shadow(0.15, 2, 1),
  },
  heartLeft: { left: 8 },
  heartRight: { right: 8 },
  heartIcon: { fontSize: 13 },
  flagBtn: { marginRight: spacing.xs, paddingBottom: spacing.xs },
  flagIcon: { fontSize: 16, opacity: 0.5 },
});
