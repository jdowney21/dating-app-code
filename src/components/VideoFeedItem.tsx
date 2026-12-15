import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useWindowDimensions, Platform } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Video } from '../types/video.types';
import { BehaviorPattern } from '../types/behavior.types';
import { CommentSheet } from './CommentSheet';
import { MatchToast } from './MatchToast';
import { HeadsUpCard } from './HeadsUpCard';
import { likeVideo, unlikeVideo } from '../api/videos.api';
import { getBehaviorAlert } from '../api/behavior.api';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { typography } from '../theme/typography';

const MAX_APP_WIDTH = 430;

interface VideoFeedItemProps {
  video: Video;
  isActive?: boolean;
}

export function VideoFeedItem({ video, isActive = false }: VideoFeedItemProps) {
  const { width: winWidth, height } = useWindowDimensions();
  const width = Platform.OS === 'web' ? Math.min(winWidth, MAX_APP_WIDTH) : winWidth;

  const [showComments, setShowComments] = useState(false);
  const [showMatchToast, setShowMatchToast] = useState(false);
  const [headsUpPatterns, setHeadsUpPatterns] = useState<BehaviorPattern[]>([]);
  const [pendingLike, setPendingLike] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(video.likeCount);

  const player = useVideoPlayer(video.url, (p) => {
    p.loop = true;
    p.muted = true; // required for browser autoplay policy
  });

  // Only play the video currently in view — pause all others
  React.useEffect(() => {
    if (isActive) {
      player.play();
    } else {
      player.pause();
    }
  }, [isActive, player]);

  const doLike = async () => {
    setLiked(true);
    setLikeCount((c) => c + 1);
    const result = await likeVideo(video.id).catch(() => {
      setLiked(false);
      setLikeCount((c) => c - 1);
      return null;
    });
    if (result?.matched) setShowMatchToast(true);
  };

  const handleLikeTap = async () => {
    if (liked) {
      setLiked(false);
      setLikeCount((c) => c - 1);
      await unlikeVideo(video.id).catch(() => { setLiked(true); setLikeCount((c) => c + 1); });
      return;
    }

    // Check for behavioral alert before liking
    const alert = await getBehaviorAlert(video.userId).catch(() => null);
    if (alert?.hasAlert) {
      setHeadsUpPatterns(alert.patterns);
      setPendingLike(true);
    } else {
      await doLike();
    }
  };

  return (
    <View style={{ width, height }}>
      {/* Only mount VideoView when visible — prevents audio node conflicts on web */}
      {isActive && (
        <VideoView
          style={StyleSheet.absoluteFill}
          player={player}
          contentFit="cover"
          nativeControls={false}
        />
      )}

      <View style={[StyleSheet.absoluteFill, styles.overlay]}>
        <View style={styles.info}>
          <Text style={styles.username}>@user_{video.userId.slice(-4)}</Text>
          <Text style={styles.caption} numberOfLines={3}>{video.caption}</Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity onPress={handleLikeTap} style={styles.actionBtn}>
            <Text style={styles.actionIcon}>{liked ? '❤️' : '🤍'}</Text>
            <Text style={styles.actionCount}>{likeCount}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowComments(true)} style={styles.actionBtn}>
            <Text style={styles.actionIcon}>💬</Text>
            <Text style={styles.actionCount}>{video.commentCount}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <MatchToast visible={showMatchToast} onHide={() => setShowMatchToast(false)} />

      <HeadsUpCard
        visible={pendingLike}
        patterns={headsUpPatterns}
        onProceed={async () => { setPendingLike(false); await doLike(); }}
        onPass={() => { setPendingLike(false); setHeadsUpPatterns([]); }}
      />

      <CommentSheet videoId={video.id} visible={showComments} onClose={() => setShowComments(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    justifyContent: 'flex-end', flexDirection: 'row', alignItems: 'flex-end',
    paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl + spacing.xl,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  info: { flex: 1, marginRight: spacing.lg },
  username: { ...typography.label, color: colors.white, fontWeight: '700', marginBottom: spacing.xs },
  caption: { ...typography.body, color: colors.white },
  actions: { alignItems: 'center' },
  actionBtn: { alignItems: 'center', marginTop: spacing.xl },
  actionIcon: { fontSize: 28 },
  actionCount: { ...typography.caption, color: colors.white, marginTop: 2 },
});
