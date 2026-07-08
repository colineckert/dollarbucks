import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { MAX_BUCKS_PER_DAY } from '@/lib/bucks';
import { colors, radius, roundedFont, spacing } from '@/theme';

/**
 * The day's Dollarbucks meter: always scaled to the 5-buck daily max,
 * so each completed chore fills 20%.
 */
export function DollarbucksBar({ earned }: { earned: number }) {
  const [anim] = useState(() => new Animated.Value(earned));

  useEffect(() => {
    Animated.timing(anim, {
      toValue: earned,
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // animating width percentage
    }).start();
  }, [earned, anim]);

  const width = anim.interpolate({
    inputRange: [0, MAX_BUCKS_PER_DAY],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.card}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>💵 Dollarbucks today</Text>
        <Text style={styles.count}>
          {earned} of {MAX_BUCKS_PER_DAY}
        </Text>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { width }]} />
        {Array.from({ length: MAX_BUCKS_PER_DAY - 1 }, (_, i) => (
          <View
            key={i}
            style={[styles.tick, { left: `${((i + 1) / MAX_BUCKS_PER_DAY) * 100}%` }]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    fontFamily: roundedFont,
  },
  count: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.green,
    fontFamily: roundedFont,
  },
  track: {
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.track,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 11,
    backgroundColor: colors.green,
  },
  tick: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: colors.bg,
    opacity: 0.6,
  },
});
