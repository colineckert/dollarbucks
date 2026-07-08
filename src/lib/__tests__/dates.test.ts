import { describe, expect, it } from '@jest/globals';

import {
  addDays,
  dateKey,
  dayLabel,
  formatWeekRange,
  parseKey,
  weekDates,
  weekStartOf,
} from '../dates';

describe('dateKey / parseKey', () => {
  it('round-trips a local date', () => {
    const d = new Date(2026, 6, 7); // Jul 7 2026, local
    expect(dateKey(d)).toBe('2026-07-07');
    expect(parseKey('2026-07-07').getTime()).toBe(d.getTime());
  });

  it('pads single-digit months and days', () => {
    expect(dateKey(new Date(2026, 0, 3))).toBe('2026-01-03');
  });
});

describe('addDays', () => {
  it('adds and subtracts across month boundaries', () => {
    expect(addDays('2026-07-31', 1)).toBe('2026-08-01');
    expect(addDays('2026-08-01', -1)).toBe('2026-07-31');
  });

  it('crosses year boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
});

describe('weekStartOf (Monday start)', () => {
  it('returns the same day for a Monday', () => {
    expect(weekStartOf('2026-07-06')).toBe('2026-07-06'); // a Monday
  });

  it('returns the previous Monday for midweek days', () => {
    expect(weekStartOf('2026-07-07')).toBe('2026-07-06'); // Tuesday
    expect(weekStartOf('2026-07-11')).toBe('2026-07-06'); // Saturday
  });

  it('treats Sunday as the end of the week, not the start', () => {
    expect(weekStartOf('2026-07-12')).toBe('2026-07-06'); // Sunday
  });
});

describe('weekDates', () => {
  it('returns Monday through Sunday', () => {
    const days = weekDates('2026-07-06');
    expect(days).toHaveLength(7);
    expect(days[0]).toBe('2026-07-06');
    expect(days[6]).toBe('2026-07-12');
    expect(dayLabel(days[0])).toBe('Mon');
    expect(dayLabel(days[6])).toBe('Sun');
  });
});

describe('formatWeekRange', () => {
  it('formats a Monday–Sunday range', () => {
    expect(formatWeekRange('2026-07-06')).toBe('Jul 6 – Jul 12');
  });

  it('spans months', () => {
    expect(formatWeekRange('2026-06-29')).toBe('Jun 29 – Jul 5');
  });
});
