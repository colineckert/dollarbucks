import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Chore } from '@/data/types';
import { colors, radius, roundedFont, spacing } from '@/theme';

/** A grid tile on the chore-picker screen. */
export function ChorePickTile({
  chore,
  selected,
  disabled,
  onPress,
}: {
  chore: Chore;
  selected: boolean;
  /** True when the 5-chore limit is reached and this tile isn't selected. */
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        selected && styles.tileSelected,
        disabled && styles.tileDisabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      {selected && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>✓</Text>
        </View>
      )}
      <Text style={styles.emoji}>{chore.emoji}</Text>
      <Text style={styles.name}>{chore.name}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexBasis: '31%',
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    minHeight: 96,
  },
  tileSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  tileDisabled: {
    opacity: 0.4,
  },
  pressed: {
    transform: [{ scale: 0.96 }],
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  emoji: {
    fontSize: 32,
  },
  name: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
    fontFamily: roundedFont,
  },
});
