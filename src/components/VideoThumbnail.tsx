import React from 'react';
import { TouchableOpacity, Image, Text, StyleSheet, View, Platform, useWindowDimensions } from 'react-native';
import { Video } from '../types/video.types';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

const MAX_APP_WIDTH = 430;

interface VideoThumbnailProps {
  video: Video;
  onPress: (video: Video) => void;
}

export function VideoThumbnail({ video, onPress }: VideoThumbnailProps) {
  const { width: winWidth } = useWindowDimensions();
  const containerWidth = Platform.OS === 'web' ? Math.min(winWidth, MAX_APP_WIDTH) : winWidth;
  const tileWidth = (containerWidth - spacing.lg * 2 - spacing.sm) / 2;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onPress(video)}
      style={[styles.container, { width: tileWidth, height: tileWidth * 1.4 }]}
    >
      {video.thumbnailUrl ? (
        <Image source={{ uri: video.thumbnailUrl }} resizeMode="cover" style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]} />
      )}
      <View style={styles.overlay}>
        <Text style={styles.caption} numberOfLines={2}>{video.caption}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { borderRadius: radius.md, overflow: 'hidden', marginBottom: spacing.sm },
  image: { width: '100%', height: '100%' },
  placeholder: { backgroundColor: colors.border },
  overlay: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: colors.overlay, padding: spacing.sm,
  },
  caption: { ...typography.caption, color: colors.white },
});
