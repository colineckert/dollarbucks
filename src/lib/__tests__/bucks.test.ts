import { describe, expect, it } from '@jest/globals';

import type { WeekPlan } from '@/data/types';
import { bucksForDay, buildWeekRecords, weekTotal } from '../bucks';

describe('bucksForDay', () => {
  it('pays one buck per completed chore', () => {
    expect(bucksForDay(0)).toBe(0);
    expect(bucksForDay(1)).toBe(1);
    expect(bucksForDay(3)).toBe(3);
  });

  it('caps at 5 bucks per day', () => {
    expect(bucksForDay(5)).toBe(5);
    expect(bucksForDay(9)).toBe(5);
  });

  it('never goes negative', () => {
    expect(bucksForDay(-2)).toBe(0);
  });
});

describe('weekTotal', () => {
  it('sums capped daily bucks across the week', () => {
    const counts = {
      '2026-07-06': 5,
      '2026-07-07': 3,
      '2026-07-08': 7, // capped to 5
    };
    expect(weekTotal(counts, '2026-07-06')).toBe(13);
  });

  it('ignores dates outside the week', () => {
    const counts = { '2026-07-05': 4, '2026-07-06': 2 }; // Jul 5 is prior Sunday
    expect(weekTotal(counts, '2026-07-06')).toBe(2);
  });

  it('is zero for an empty week', () => {
    expect(weekTotal({}, '2026-07-06')).toBe(0);
  });
});

describe('buildWeekRecords', () => {
  const plan = (weekStart: string, over: Partial<WeekPlan> = {}): WeekPlan => ({
    kidId: 'kid1',
    weekStart,
    choreIds: [],
    cashedInAt: null,
    bucksAtCashIn: null,
    ...over,
  });

  it('groups daily counts into weeks', () => {
    const records = buildWeekRecords(
      { '2026-07-06': 2, '2026-07-07': 3, '2026-06-30': 1 },
      []
    );
    expect(records).toEqual([
      { weekStart: '2026-07-06', totalBucks: 5, cashedInAt: null },
      { weekStart: '2026-06-29', totalBucks: 1, cashedInAt: null },
    ]);
  });

  it('uses the locked-in total for cashed-in weeks', () => {
    const records = buildWeekRecords({ '2026-07-06': 4 }, [
      plan('2026-07-06', { cashedInAt: '2026-07-12T20:00:00Z', bucksAtCashIn: 3 }),
    ]);
    expect(records).toEqual([
      { weekStart: '2026-07-06', totalBucks: 3, cashedInAt: '2026-07-12T20:00:00Z' },
    ]);
  });

  it('includes planned weeks with no completions', () => {
    const records = buildWeekRecords({}, [plan('2026-07-06')]);
    expect(records).toEqual([
      { weekStart: '2026-07-06', totalBucks: 0, cashedInAt: null },
    ]);
  });

  it('sorts newest week first', () => {
    const records = buildWeekRecords({ '2026-06-01': 1, '2026-07-06': 1 }, []);
    expect(records.map((r) => r.weekStart)).toEqual(['2026-07-06', '2026-06-01']);
  });
});
