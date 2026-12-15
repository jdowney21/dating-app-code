import React, { useCallback, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, View, useWindowDimensions, ViewToken } from 'react-native';
import { VideoFeedItem } from '../components/VideoFeedItem';
import { VideoUploadButton } from '../components/VideoUploadButton';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useVideoFeed } from '../hooks/useVideoFeed';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { shadow } from '../theme/shadows';

export default function HomeScreen() {
  const { height } = useWindowDimensions();
  const { videos, loading, error, refresh } = useVideoFeed();
  const [activeId, setActiveId] = useState<string | null>(null);

  // Auto-activate the first video as soon as the feed loads
  React.useEffect(() => {
    if (videos.length > 0 && activeId === null) {
      setActiveId(videos[0].id);
    }
  }, [videos]);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems.length > 0) {
        setActiveId(viewableItems[0].item.id);
      }
    },
    [],
  );

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 60 }).current;

  if (loading) return <LoadingSpinner />;

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <FlatList
        data={videos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <VideoFeedItem video={item} isActive={item.id === activeId} />
        )}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        decelerationRate="fast"
        snapToInterval={height}
        snapToAlignment="start"
        getItemLayout={(_, index) => ({ length: height, offset: height * index, index })}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        style={styles.feed}
      />
      <VideoUploadButton label="+ Flick" onUploaded={refresh} style={styles.fab} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.black },
  feed: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  errorText: { ...typography.body, color: colors.textSecondary },
  fab: {
    position: 'absolute',
    bottom: spacing.xl + spacing.lg,
    right: spacing.lg,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    ...shadow(0.3, 8, 4),
  },
});
