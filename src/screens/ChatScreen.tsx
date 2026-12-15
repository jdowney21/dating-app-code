import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { GradientHeader } from '../components/GradientHeader';
import { Avatar } from '../components/Avatar';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';

const EMPTY_ILLUSTRATION = require('../../assets/illustrations/empty-matches.png');

const SEED_MATCH_ID = 'match-jessie-jordan-001';

const CONVERSATIONS = [
  { id: SEED_MATCH_ID, name: 'Jessie', preview: "Sunday ritual 🙌 I'm more of a weekday morning person honestly", time: '2m ago', unread: true },
  { id: 'match-placeholder-002', name: 'Jordan', preview: 'Ha same energy — have you tried that new spot on 5th?', time: '1h ago', unread: false },
];

export default function ChatScreen() {
  const navigation = useNavigation<any>();

  return (
    <View style={styles.container}>
      <GradientHeader title="Messages" subtitle={`${CONVERSATIONS.length} conversations`} />
      <FlatList
        data={CONVERSATIONS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.row}
            activeOpacity={0.75}
            onPress={() => navigation.navigate('Conversation', { matchId: item.id, matchName: item.name })}
          >
            <View style={styles.avatarWrap}>
              <Avatar name={item.name} size={54} />
              {item.unread && <View style={styles.unreadDot} />}
            </View>
            <View style={styles.info}>
              <Text style={[styles.name, item.unread && styles.nameUnread]}>{item.name}</Text>
              <Text style={styles.preview} numberOfLines={1}>{item.preview}</Text>
            </View>
            <Text style={styles.time}>{item.time}</Text>
          </TouchableOpacity>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Image source={EMPTY_ILLUSTRATION} style={styles.emptyImage} resizeMode="contain" />
            <Text style={styles.emptyTitle}>No messages yet</Text>
            <Text style={styles.emptySubtitle}>Like someone's video to start a conversation</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: spacing.lg, flexGrow: 1, paddingTop: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md },
  avatarWrap: { position: 'relative' },
  unreadDot: {
    position: 'absolute', bottom: 0, right: 0,
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: colors.primary, borderWidth: 2, borderColor: colors.white,
  },
  info: { flex: 1, marginHorizontal: spacing.md },
  name: { ...typography.label, color: colors.textPrimary, fontWeight: '600' },
  nameUnread: { fontWeight: '700', color: colors.textPrimary },
  preview: { ...typography.body, color: colors.textSecondary, marginTop: 2 },
  time: { ...typography.caption, color: colors.textSecondary },
  separator: { height: 1, backgroundColor: colors.border, marginLeft: 70 },
  emptyState: { alignItems: 'center', paddingTop: 60 },
  emptyImage: { width: 220, height: 180, marginBottom: 20 },
  emptyTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: 8 },
  emptySubtitle: { ...typography.body, color: colors.textSecondary, textAlign: 'center', paddingHorizontal: 40 },
});
