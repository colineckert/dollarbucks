import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Chore } from '@/data/types';
import { colors, radius, roundedFont, spacing } from '@/theme';

/** A big tappable row on the Today screen: tap to complete (or undo) a chore. */
export function ChoreCheckRow({
  chore,
  done,
  onPress,
}: {
  chore: Chore;
  done: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        done && styles.rowDone,
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.emoji}>{chore.emoji}</Text>
      <Text style={[styles.name, done && styles.nameDone]}>{chore.name}</Text>
      <View style={[styles.checkCircle, done && styles.checkCircleDone]}>
        {done && <Text style={styles.checkMark}>✓</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    padding: spacing.md,
    minHeight: 76,
  },
  rowDone: {
    backgroundColor: colors.greenSoft,
    borderColor: colors.green,
  },
  pressed: {
    transform: [{ scale: 0.98 }],
  },
  emoji: {
    fontSize: 34,
  },
  name: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    fontFamily: roundedFont,
  },
  nameDone: {
    color: colors.green,
  },
  checkCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  checkCircleDone: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
});
