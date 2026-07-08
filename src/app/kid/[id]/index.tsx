import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ChoreCheckRow } from '@/components/chore-check-row';
import { CircleButton } from '@/components/circle-button';
import { ConfettiBurst } from '@/components/confetti-burst';
import { DollarbucksBar } from '@/components/dollarbucks-bar';
import { Screen } from '@/components/screen';
import { WeekStrip } from '@/components/week-strip';
import { useRepo } from '@/data/repo-provider';
import { choreById } from '@/data/seed';
import { bucksForDay } from '@/lib/bucks';
import { todayKey, weekDates, weekStartOf } from '@/lib/dates';
import { useFocusData } from '@/lib/use-focus-data';
import { colors, radius, roundedFont, spacing } from '@/theme';

export default function TodayScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const repo = useRepo();
  const router = useRouter();
  const today = todayKey();
  const weekStart = weekStartOf(today);

  const load = useCallback(async () => {
    const [kid, dayList, completedIds, counts] = await Promise.all([
      repo.getKid(id),
      repo.getDayList(id, today),
      repo.getCompletedChoreIds(id, today),
      repo.getCompletionCounts(id, weekDates(weekStart)),
    ]);
    return { kid, dayList, completedIds, counts };
  }, [repo, id, today, weekStart]);
  const { data, reload } = useFocusData(load);

  const [burst, setBurst] = useState(0);

  if (!data) return null;
  if (!data.kid) return <Redirect href="/" />;
  if (!data.dayList) return <Redirect href={`/kid/${id}/plan`} />;

  const { kid, dayList, completedIds, counts } = data;
  const doneSet = new Set(completedIds);
  const doneCount = dayList.choreIds.filter((c) => doneSet.has(c)).length;
  const earned = bucksForDay(doneCount);
  const allDone = doneCount === dayList.choreIds.length;

  async function toggle(choreId: string) {
    const nowDone = !doneSet.has(choreId);
    await repo.setChoreCompleted(id, today, choreId, nowDone);
    if (nowDone) setBurst((b) => b + 1);
    await reload();
  }

  const encouragement = allDone
    ? 'All done today! You’re amazing! 🎉'
    : doneCount > 0
      ? 'Keep going, you’ve got this! 💪'
      : 'Tap a chore when it’s done!';

  return (
    <>
      <Screen>
        <View style={styles.header}>
          <CircleButton icon="‹" onPress={() => router.navigate('/')} />
          <View style={styles.headerText}>
            <Text style={styles.title}>
              {kid.avatar} Hi, {kid.name}!
            </Text>
            <Text style={styles.subtitle}>{encouragement}</Text>
          </View>
        </View>

        <DollarbucksBar earned={earned} />

        <WeekStrip
          weekStart={weekStart}
          countsByDate={counts}
          today={today}
          onPress={() => router.push(`/kid/${id}/week`)}
        />

        <Text style={styles.sectionTitle}>Today’s chores</Text>
        <View style={styles.choreList}>
          {dayList.choreIds.map((choreId) => {
            const chore = choreById(choreId);
            if (!chore) return null;
            return (
              <ChoreCheckRow
                key={choreId}
                chore={chore}
                done={doneSet.has(choreId)}
                onPress={() => toggle(choreId)}
              />
            );
          })}
        </View>

        {allDone && (
          <View style={styles.allDoneCard}>
            <Text style={styles.allDoneText}>
              🌟 You earned {earned} Dollarbuck{earned === 1 ? '' : 's'} today! 🌟
            </Text>
          </View>
        )}

        <Pressable onPress={() => router.push(`/kid/${id}/plan`)} hitSlop={8}>
          <Text style={styles.editLink}>✏️ Change today’s chores</Text>
        </Pressable>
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
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
    fontFamily: roundedFont,
    marginTop: spacing.sm,
  },
  choreList: {
    gap: spacing.sm,
  },
  allDoneCard: {
    backgroundColor: colors.greenSoft,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.green,
    padding: spacing.md,
    alignItems: 'center',
  },
  allDoneText: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.green,
    textAlign: 'center',
    fontFamily: roundedFont,
  },
  editLink: {
    textAlign: 'center',
    color: colors.subtle,
    fontWeight: '700',
    padding: spacing.sm,
    fontFamily: roundedFont,
  },
});
