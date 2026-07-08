import { Pressable, StyleSheet, Text, View } from 'react-native';

import { bucksForDay } from '@/lib/bucks';
import { weekDates } from '@/lib/dates';
import { colors, radius, roundedFont, spacing } from '@/theme';

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

/** Mon–Sun strip showing bucks earned each day; tap to open the week screen. */
export function WeekStrip({
  weekStart,
  countsByDate,
  today,
  onPress,
}: {
  weekStart: string;
  countsByDate: Record<string, number>;
  today: string;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && onPress && styles.pressed]}>
      <View style={styles.row}>
        {weekDates(weekStart).map((date, i) => {
          const bucks = bucksForDay(countsByDate[date] ?? 0);
          const isToday = date === today;
          return (
            <View key={date} style={[styles.day, isToday && styles.dayToday]}>
              <Text style={[styles.letter, isToday && styles.letterToday]}>
                {LETTERS[i]}
              </Text>
              <Text style={[styles.bucks, isToday && styles.bucksToday]}>
                {bucks > 0 ? bucks : '·'}
              </Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.hint}>Tap to see your week 📅</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.85,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  day: {
    flex: 1,
    alignItems: 'center',
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    gap: 2,
  },
  dayToday: {
    backgroundColor: colors.primarySoft,
  },
  letter: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.subtle,
    fontFamily: roundedFont,
  },
  letterToday: {
    color: colors.primary,
  },
  bucks: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.green,
    fontFamily: roundedFont,
  },
  bucksToday: {
    color: colors.primary,
  },
  hint: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.subtle,
    fontFamily: roundedFont,
  },
});
