import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { VideoThumbnail } from '../components/VideoThumbnail';
import { GradientHeader } from '../components/GradientHeader';
import { HeadsUpCard } from '../components/HeadsUpCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useVideoFeed } from '../hooks/useVideoFeed';
import { Video } from '../types/video.types';
import { BehaviorPattern } from '../types/behavior.types';
import { getBehaviorAlert } from '../api/behavior.api';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

export default function DiscoverScreen() {
  const { videos, loading } = useVideoFeed();
  const [headsUpPatterns, setHeadsUpPatterns] = useState<BehaviorPattern[]>([]);
  const [pendingVideo, setPendingVideo] = useState<Video | null>(null);

  if (loading) return <LoadingSpinner />;

  const handlePress = async (video: Video) => {
    const alert = await getBehaviorAlert(video.userId).catch(() => null);
    if (alert?.hasAlert) {
      setHeadsUpPatterns(alert.patterns);
      setPendingVideo(video);
    } else {
      openVideo(video);
    }
  };

  const openVideo = (video: Video) => {
    console.log('Open video', video.id);
    // TODO: navigate to full-screen video view
  };

  return (
    <View style={styles.container}>
      <GradientHeader title="Discover" subtitle="Find someone new" />
      <FlatList
        data={videos}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No videos yet — check back soon ✨</Text>
          </View>
        }
        renderItem={({ item }) => (
          <VideoThumbnail video={item} onPress={handlePress} />
        )}
      />

      <HeadsUpCard
        visible={!!pendingVideo}
        patterns={headsUpPatterns}
        onProceed={() => {
          const v = pendingVideo;
          setPendingVideo(null);
          setHeadsUpPatterns([]);
          if (v) openVideo(v);
        }}
        onPass={() => { setPendingVideo(null); setHeadsUpPatterns([]); }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xl },
  row: { justifyContent: 'space-between' },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { ...typography.body, color: colors.textSecondary },
});
