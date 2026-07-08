import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { CircleButton } from '@/components/circle-button';
import { ConfettiBurst } from '@/components/confetti-burst';
import { Screen } from '@/components/screen';
import { useRepo } from '@/data/repo-provider';
import { bucksForDay, weekTotal } from '@/lib/bucks';
import {
  dayLabel,
  formatWeekRange,
  parseKey,
  todayKey,
  weekDates,
  weekStartOf,
} from '@/lib/dates';
import { useFocusData } from '@/lib/use-focus-data';
import { colors, radius, roundedFont, spacing } from '@/theme';

export default function WeekScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const repo = useRepo();
  const router = useRouter();
  const today = todayKey();
  const weekStart = weekStartOf(today);

  const load = useCallback(async () => {
    const [kid, weekPlan, counts, records] = await Promise.all([
      repo.getKid(id),
      repo.getWeekPlan(id, weekStart),
      repo.getCompletionCounts(id, weekDates(weekStart)),
      repo.listWeekRecords(id),
    ]);
    return { kid, weekPlan, counts, records };
  }, [repo, id, weekStart]);
  const { data, reload } = useFocusData(load);

  const [burst, setBurst] = useState(0);
  const [armed, setArmed] = useState(false);
  const armedTimer = useRef<ReturnType<typeof setTimeout>>(null);
  useEffect(() => () => clearTimeout(armedTimer.current ?? undefined), []);

  if (!data?.kid) return null;
  const { kid, weekPlan, counts, records } = data;

  const total = weekTotal(counts, weekStart);
  const cashedIn = weekPlan?.cashedInAt != null;
  const displayTotal = cashedIn ? weekPlan?.bucksAtCashIn ?? total : total;
  const pastWeeks = records.filter((r) => r.weekStart !== weekStart);

  async function cashIn() {
    if (!armed) {
      setArmed(true);
      armedTimer.current = setTimeout(() => setArmed(false), 3000);
      return;
    }
    clearTimeout(armedTimer.current ?? undefined);
    setArmed(false);
    await repo.cashInWeek(id, weekStart, total);
    setBurst((b) => b + 1);
    await reload();
  }

  return (
    <>
      <Screen>
        <View style={styles.header}>
          <CircleButton icon="‹" onPress={() => router.back()} />
          <View style={styles.headerText}>
            <Text style={styles.title}>
              {kid.avatar} {kid.name}’s week
            </Text>
            <Text style={styles.subtitle}>{formatWeekRange(weekStart)}</Text>
          </View>
        </View>

        <View style={styles.dayCard}>
          {weekDates(weekStart).map((date) => {
            const bucks = bucksForDay(counts[date] ?? 0);
            const isToday = date === today;
            const isFuture = date > today;
            return (
              <View key={date} style={[styles.dayRow, isToday && styles.dayRowToday]}>
                <Text style={[styles.dayName, isFuture && styles.futureText]}>
                  {dayLabel(date)} {parseKey(date).getDate()}
                  {isToday ? '  · today' : ''}
                </Text>
                <Text style={[styles.dayBucks, isFuture && styles.futureText]}>
                  {bucks > 0 ? `💵 ${bucks}` : isFuture ? '' : '—'}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>This week you’ve earned</Text>
          <Text style={styles.totalValue}>
            💵 {displayTotal} Dollarbuck{displayTotal === 1 ? '' : 's'}
          </Text>
        </View>

        {cashedIn ? (
          <View style={styles.cashedBanner}>
            <Text style={styles.cashedText}>
              Cashed in! 🎉 Time to pick a prize at the store!
            </Text>
          </View>
        ) : (
          <BigButton
            label={armed ? 'Tap again to cash in! 🤑' : 'Cash in my Dollarbucks 💰'}
            onPress={cashIn}
            disabled={total === 0}
            variant="green"
          />
        )}

        {pastWeeks.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Past weeks</Text>
            <View style={styles.historyCard}>
              {pastWeeks.map((record) => (
                <View key={record.weekStart} style={styles.historyRow}>
                  <Text style={styles.historyRange}>
                    {formatWeekRange(record.weekStart)}
                  </Text>
                  <Text style={styles.historyBucks}>💵 {record.totalBucks}</Text>
                  <Text
                    style={[
                      styles.historyStatus,
                      record.cashedInAt != null && styles.historyStatusDone,
                    ]}
                  >
                    {record.cashedInAt != null ? '✓ Cashed in' : 'Not cashed in'}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}
      </Screen>
      <ConfettiBurst burst={burst} />
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.text,
    fontFamily: roundedFont,
  },
  subtitle: {
    fontSize: 14,
    color: colors.subtle,
    fontWeight: '600',
    fontFamily: roundedFont,
  },
  dayCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  dayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
  },
  dayRowToday: {
    backgroundColor: colors.primarySoft,
  },
  dayName: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    fontFamily: roundedFont,
  },
  dayBucks: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.green,
    fontFamily: roundedFont,
  },
  futureText: {
    color: colors.disabled,
  },
  totalCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.gold,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.subtle,
    fontFamily: roundedFont,
  },
  totalValue: {
    fontSize: 26,
    fontWeight: '900',
    color: colors.text,
    fontFamily: roundedFont,
  },
  cashedBanner: {
    backgroundColor: colors.greenSoft,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.green,
    padding: spacing.md,
    alignItems: 'center',
  },
  cashedText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.green,
    textAlign: 'center',
    fontFamily: roundedFont,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
    fontFamily: roundedFont,
    marginTop: spacing.sm,
  },
  historyCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.sm,
    gap: spacing.sm,
  },
  historyRange: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    fontFamily: roundedFont,
  },
  historyBucks: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.green,
    fontFamily: roundedFont,
  },
  historyStatus: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.subtle,
    fontFamily: roundedFont,
  },
  historyStatusDone: {
    color: colors.green,
  },
});
