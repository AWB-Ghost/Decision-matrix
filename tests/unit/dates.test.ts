import { describe, expect, it } from 'vitest';
import { addDays, dayKey, daysBetween, isDayKey, lastNDays } from '@/lib/dates';

describe('local day keys', () => {
  it('formats the local calendar date', () => {
    expect(dayKey(new Date(2026, 1, 9, 23, 59))).toBe('2026-02-09');
  });
  it('adds days across month, year and leap-day boundaries', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2028-02-29', 1)).toBe('2028-03-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-29', -1)).toBe('2026-03-28'); // around EU DST change
  });
  it('counts days between and lists windows oldest first', () => {
    expect(daysBetween('2026-12-01', '2026-12-10')).toBe(9);
    expect(lastNDays('2026-12-10', 3)).toEqual(['2026-12-08', '2026-12-09', '2026-12-10']);
  });
  it('validates keys', () => {
    expect(isDayKey('2026-02-30')).toBe(false);
    expect(isDayKey('2028-02-29')).toBe(true);
    expect(isDayKey('nope')).toBe(false);
  });
});
