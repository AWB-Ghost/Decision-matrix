/** Local-calendar day keys (YYYY-MM-DD). Everything in the log is keyed by the user's own local date. */
export type DayKey = string;

const pad = (n: number) => String(n).padStart(2, '0');

export function dayKey(d: Date = new Date()): DayKey {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function isDayKey(s: unknown): s is DayKey {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  return dayKey(parseDayKey(s)) === s;
}

/** Noon local time, so adding days never trips over a DST change. */
export function parseDayKey(k: DayKey): Date {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function addDays(k: DayKey, n: number): DayKey {
  const d = parseDayKey(k);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

/** Whole days from a to b (b − a). */
export function daysBetween(a: DayKey, b: DayKey): number {
  return Math.round((parseDayKey(b).getTime() - parseDayKey(a).getTime()) / 86_400_000);
}

/** The n days ending on `end`, oldest first. */
export function lastNDays(end: DayKey, n: number): DayKey[] {
  return Array.from({ length: n }, (_, i) => addDays(end, i - (n - 1)));
}

export function formatDayShort(k: DayKey, today: DayKey): string {
  const diff = daysBetween(today, k);
  if (diff === 0) return 'Today';
  if (diff === -1) return 'Yesterday';
  if (diff === 1) return 'Tomorrow';
  return parseDayKey(k).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

export function formatDayLong(k: DayKey): string {
  return parseDayKey(k).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
}

export function weekdayInitial(k: DayKey): string {
  return parseDayKey(k).toLocaleDateString(undefined, { weekday: 'narrow' });
}

export function greeting(d: Date = new Date()): string {
  const h = d.getHours();
  if (h < 5) return 'Good night';
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}
