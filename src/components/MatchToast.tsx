import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';
import { spacing, radius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { shadow } from '../theme/shadows';

interface MatchToastProps {
  visible: boolean;
  onHide: () => void;
}

export function MatchToast({ visible, onHide }: MatchToastProps) {
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.delay(2500),
      Animated.timing(opacity, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start(() => onHide());
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <Text style={styles.emoji}>🎉</Text>
      <View>
        <Text style={styles.title}>It's a Match!</Text>
        <Text style={styles.subtitle}>Start the conversation</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    ...shadow(0.3, 8, 4),
    gap: spacing.md,
  },
  emoji: { fontSize: 28 },
  title: { ...typography.h3, color: colors.white },
  subtitle: { ...typography.caption, color: 'rgba(255,255,255,0.85)' },
});
