import { weekDates, weekStartOf } from './dates';
import type { WeekPlan, WeekRecord } from '@/data/types';

export const MAX_CHORES_PER_DAY = 5;
export const MAX_BUCKS_PER_DAY = 5;

/** One Dollarbuck per completed chore, capped at the daily max. */
export function bucksForDay(completedCount: number): number {
  return Math.max(0, Math.min(completedCount, MAX_BUCKS_PER_DAY));
}

/** Total bucks for a week given raw completion counts keyed by date. */
export function weekTotal(countsByDate: Record<string, number>, weekStart: string): number {
  return weekDates(weekStart).reduce(
    (sum, date) => sum + bucksForDay(countsByDate[date] ?? 0),
    0
  );
}

/**
 * Fold per-day completion counts and week-plan rows into one record per week.
 * A cashed-in week reports the bucks that were locked in at cash-in time.
 */
export function buildWeekRecords(
  countsByDate: Record<string, number>,
  plans: WeekPlan[]
): WeekRecord[] {
  const byWeek = new Map<string, WeekRecord>();

  for (const date of Object.keys(countsByDate)) {
    const weekStart = weekStartOf(date);
    const record = byWeek.get(weekStart) ?? { weekStart, totalBucks: 0, cashedInAt: null };
    record.totalBucks += bucksForDay(countsByDate[date]);
    byWeek.set(weekStart, record);
  }

  for (const plan of plans) {
    const record = byWeek.get(plan.weekStart) ?? {
      weekStart: plan.weekStart,
      totalBucks: 0,
      cashedInAt: null,
    };
    if (plan.cashedInAt != null) {
      record.cashedInAt = plan.cashedInAt;
      record.totalBucks = plan.bucksAtCashIn ?? record.totalBucks;
    }
    byWeek.set(plan.weekStart, record);
  }

  return [...byWeek.values()].sort((a, b) => (a.weekStart < b.weekStart ? 1 : -1));
}
