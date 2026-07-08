import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { BigButton } from '@/components/big-button';
import { ChorePickTile } from '@/components/chore-pick-tile';
import { CircleButton } from '@/components/circle-button';
import { Screen } from '@/components/screen';
import { useRepo } from '@/data/repo-provider';
import { CHORES } from '@/data/seed';
import { MAX_CHORES_PER_DAY } from '@/lib/bucks';
import { todayKey, weekStartOf } from '@/lib/dates';
import { useFocusData } from '@/lib/use-focus-data';
import { colors, radius, roundedFont, spacing } from '@/theme';

export default function PlanScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const repo = useRepo();
  const router = useRouter();
  const today = todayKey();
  const weekStart = weekStartOf(today);

  const [selected, setSelected] = useState<string[] | null>(null);

  const load = useCallback(async () => {
    const [kid, dayList, weekPlan] = await Promise.all([
      repo.getKid(id),
      repo.getDayList(id, today),
      repo.getWeekPlan(id, weekStart),
    ]);
    // Prefill: today's confirmed list, else this week's plan, else empty.
    setSelected((prev) => prev ?? dayList?.choreIds ?? weekPlan?.choreIds ?? []);
    return { kid, dayList, weekPlan };
  }, [repo, id, today, weekStart]);
  const { data } = useFocusData(load);

  if (!data?.kid || selected === null) return null;
  const { kid, dayList, weekPlan } = data;
  const editing = dayList !== null;

  function toggle(choreId: string) {
    setSelected((prev) => {
      if (!prev) return prev;
      if (prev.includes(choreId)) return prev.filter((c) => c !== choreId);
      if (prev.length >= MAX_CHORES_PER_DAY) return prev;
      return [...prev, choreId];
    });
  }

  async function confirm() {
    if (!selected || selected.length === 0) return;
    await repo.confirmDayList(id, today, selected);
    // The first confirm of the week becomes the week's default chore list.
    if (!weekPlan) await repo.setWeekPlanChores(id, weekStart, selected);
    router.replace(`/kid/${id}`);
  }

  return (
    <Screen>
      <View style={styles.header}>
        <CircleButton icon="‹" onPress={() => router.back()} />
        <View style={styles.headerText}>
          <Text style={styles.title}>
            {kid.avatar} {editing ? 'Change your chores' : 'Pick your chores'}
          </Text>
          <Text style={styles.subtitle}>
            Choose up to {MAX_CHORES_PER_DAY} for today
          </Text>
        </View>
      </View>

      <View style={styles.counterChip}>
        <Text style={styles.counterText}>
          {selected.length} of {MAX_CHORES_PER_DAY} picked
        </Text>
      </View>

      <View style={styles.grid}>
        {CHORES.map((chore) => (
          <ChorePickTile
            key={chore.id}
            chore={chore}
            selected={selected.includes(chore.id)}
            disabled={
              !selected.includes(chore.id) && selected.length >= MAX_CHORES_PER_DAY
            }
            onPress={() => toggle(chore.id)}
          />
        ))}
      </View>

      <BigButton
        label={editing ? 'Save my chores ✅' : 'Start my day 🚀'}
        onPress={confirm}
        disabled={selected.length === 0}
      />
    </Screen>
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
    fontSize: 22,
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
  counterChip: {
    alignSelf: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  counterText: {
    color: colors.primary,
    fontWeight: '800',
    fontSize: 15,
    fontFamily: roundedFont,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
