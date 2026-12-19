import React, { useState } from 'react';
import { View, Text, ScrollView, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { Avatar } from '../components/Avatar';
import { VideoThumbnail } from '../components/VideoThumbnail';
import { VideoUploadButton } from '../components/VideoUploadButton';
import { useCurrentUser } from '../hooks/useCurrentUser';
import { useVideoFeed } from '../hooks/useVideoFeed';
import { useFeatureFlags } from '../hooks/useFeatureFlags';
import { useNavigation } from '@react-navigation/native';
import { Video } from '../types/video.types';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { shadow } from '../theme/shadows';

const INTERESTS = ['Hiking', 'Cooking', 'Gaming', 'Traveling', 'Reading', 'Music'];

const INTENT_LABELS: Record<string, string> = {
  serious: '💍 Serious',
  casual: '☀️ Casual',
  friends: '👋 Friends',
  unsure: '🤷 Open to anything',
};

export default function ProfileScreen() {
  const { user } = useCurrentUser();
  const { videos } = useVideoFeed();
  const { isOn } = useFeatureFlags();
  const navigation = useNavigation<any>();
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled) setAvatarUri(result.assets[0].uri);
  };

  const toggleInterest = (interest: string) =>
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest],
    );

  const handleVideoPress = (video: Video) => console.log('Open video', video.id);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Gradient banner header */}
      <LinearGradient colors={['#FF5E78', '#FF9A3C']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.banner}>
        <View style={styles.bannerContent}>
          <TouchableOpacity onPress={pickImage} style={styles.avatarWrap}>
            <Avatar uri={avatarUri ?? user?.avatarUrl} name={user?.name} size={90} />
            <View style={styles.editBadge}>
              <Text style={styles.editIcon}>✏️</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.name}>{user?.name ?? 'Your Name'}</Text>
          {user?.city ? <Text style={styles.city}>📍 {user.city}</Text> : null}
          <View style={styles.badgeRow}>
            {user?.intent ? (
              <View style={styles.intentBadge}>
                <Text style={styles.intentText}>{INTENT_LABELS[user.intent] ?? user.intent}</Text>
              </View>
            ) : null}
            {user?.isPremium ? (
              <View style={styles.premiumBadge}>
                <Text style={styles.premiumText}>✨ Premium</Text>
              </View>
            ) : null}
          </View>
        </View>
      </LinearGradient>

      {/* Civility score */}
      {user?.civilityScore != null && (
        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>Civility Score</Text>
          <View style={styles.scoreTrack}>
            <LinearGradient
              colors={['#FF5E78', '#FF9A3C']}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={[styles.scoreFill, { width: `${user.civilityScore}%` as any }]}
            />
          </View>
          <Text style={styles.scoreValue}>{user.civilityScore}/100</Text>
        </View>
      )}

      {/* Private growth tools (feature-flagged; off by default) */}
      {isOn('growth.dashboard') && (
        <TouchableOpacity
          style={styles.growthCard}
          onPress={() => navigation.navigate('Coach', { screen: 'GrowthDashboard' })}
          activeOpacity={0.85}
        >
          <Text style={styles.growthTitle}>Your growth</Text>
          <Text style={styles.growthText}>Private reflections and goals. Only you can see this.</Text>
        </TouchableOpacity>
      )}

      {/* Interests */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Interests</Text>
        <View style={styles.interestRow}>
          {INTERESTS.map((interest) => {
            const active = selectedInterests.includes(interest);
            return (
              <TouchableOpacity
                key={interest}
                onPress={() => toggleInterest(interest)}
                style={[styles.interestTag, active && styles.interestTagActive]}
              >
                <Text style={[styles.interestText, active && styles.interestTextActive]}>{interest}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* My Videos */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionLabel}>My Videos</Text>
          <VideoUploadButton label="+ Add" onUploaded={() => {}} style={styles.uploadBtn} />
        </View>
        {videos.length === 0 ? (
          <Text style={styles.emptyText}>No videos yet — tap + Add to post your first one</Text>
        ) : (
          <FlatList
            data={videos}
            keyExtractor={(v) => v.id}
            numColumns={2}
            scrollEnabled={false}
            columnWrapperStyle={styles.videoRow}
            renderItem={({ item }) => <VideoThumbnail video={item} onPress={handleVideoPress} />}
          />
        )}
      </View>

      <View style={{ height: spacing.xxl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  growthCard: {
    marginHorizontal: spacing.lg, marginTop: spacing.lg, padding: spacing.lg,
    backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
  },
  growthTitle: { ...typography.h3, color: colors.textPrimary },
  growthText: { ...typography.label, color: colors.textSecondary, marginTop: spacing.xs },
  banner: { paddingTop: spacing.xxl + spacing.lg, paddingBottom: spacing.xxl },
  bannerContent: { alignItems: 'center' },
  avatarWrap: { position: 'relative', marginBottom: spacing.md },
  name: { ...typography.h2, color: colors.white, marginBottom: spacing.xs },
  city: { ...typography.label, color: 'rgba(255,255,255,0.85)', marginBottom: spacing.sm },
  badgeRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  intentBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  intentText: { ...typography.label, color: colors.white },
  editBadge: {
    position: 'absolute', bottom: 0, right: 0,
    backgroundColor: colors.white, borderRadius: radius.pill,
    width: 28, height: 28, alignItems: 'center', justifyContent: 'center',
    ...shadow(0.15, 4, 2),
  },
  editIcon: { fontSize: 13 },
  premiumBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: radius.pill,
    paddingHorizontal: spacing.md, paddingVertical: spacing.xs,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)',
  },
  premiumText: { ...typography.label, color: colors.white },
  scoreCard: {
    marginHorizontal: spacing.lg, marginTop: spacing.lg,
    backgroundColor: colors.white, borderRadius: radius.md,
    padding: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    ...shadow(0.08, 8, 2),
  },
  scoreLabel: { ...typography.label, color: colors.textSecondary, width: 80 },
  scoreTrack: {
    flex: 1, height: 8, backgroundColor: colors.border,
    borderRadius: radius.pill, overflow: 'hidden',
  },
  scoreFill: { height: '100%', borderRadius: radius.pill },
  scoreValue: { ...typography.label, color: colors.primary, fontWeight: '700', minWidth: 64, textAlign: 'right' },
  section: { padding: spacing.lg },
  sectionLabel: { ...typography.h3, color: colors.textPrimary },
  interestRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  interestTag: {
    borderWidth: 1.5, borderColor: colors.border,
    borderRadius: radius.pill, paddingHorizontal: spacing.lg, paddingVertical: spacing.xs,
  },
  interestTagActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  interestText: { ...typography.label, color: colors.textSecondary },
  interestTextActive: { color: colors.white },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  uploadBtn: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  videoRow: { justifyContent: 'space-between' },
  emptyText: { ...typography.body, color: colors.textSecondary },
});
