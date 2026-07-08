/**
 * All dates are handled as local-timezone "date keys" (YYYY-MM-DD strings).
 * Weeks start on Monday.
 */

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function todayKey(): string {
  return dateKey(new Date());
}

/** Parse a date key as local midnight (never UTC). */
export function parseKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, n: number): string {
  const d = parseKey(key);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

/** Monday of the week containing the given date key. */
export function weekStartOf(key: string): string {
  const d = parseKey(key);
  const offset = (d.getDay() + 6) % 7; // Mon=0 ... Sun=6
  return addDays(key, -offset);
}

/** The 7 date keys of a week, Monday through Sunday. */
export function weekDates(weekStart: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_LABELS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function dayLabel(key: string): string {
  return DAY_LABELS[parseKey(key).getDay()];
}

/** e.g. "Jul 6 – Jul 12" */
export function formatWeekRange(weekStart: string): string {
  const start = parseKey(weekStart);
  const end = parseKey(addDays(weekStart, 6));
  const fmt = (d: Date) => `${MONTH_LABELS[d.getMonth()]} ${d.getDate()}`;
  return `${fmt(start)} – ${fmt(end)}`;
}
