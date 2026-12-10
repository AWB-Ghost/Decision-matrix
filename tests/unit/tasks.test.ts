import { describe, expect, it } from 'vitest';
import { bucketFor, groupByBucket, needsRecurring, normalizeTask, parseLegacy, quadrantOf, type Task } from '@/lib/tasks';

const t = (urgent: boolean, important: boolean, moreThanFive: boolean, recurring: boolean | null = null, done = false): Task => ({
  id: `${urgent}${important}${moreThanFive}${recurring}`,
  title: 'x',
  urgent,
  important,
  moreThanFive,
  recurring,
  done,
  createdAt: '2026-11-18T10:00:00.000Z',
  doneAt: null,
  date: '2026-11-18',
  rating: null,
});

describe('bucket mapping (all eight cases + recurring branch)', () => {
  it.each([
    [false, false, false, null, 'break'],
    [false, false, true, null, 'later'],
    [false, true, false, null, 'now'],
    [false, true, true, null, 'schedule'],
    [true, false, false, null, 'now'],
    [true, false, true, true, 'buffer'],
    [true, false, true, false, 'later'],
    [true, true, false, null, 'now'],
    [true, true, true, null, 'soon'],
  ] as const)('U=%s I=%s >5=%s recurring=%s → %s', (u, i, l, r, bucket) => {
    expect(bucketFor(t(u, i, l, r))).toBe(bucket);
  });

  it('only urgent + not important + long needs the recurring answer', () => {
    expect(needsRecurring({ urgent: true, important: false, moreThanFive: true })).toBe(true);
    expect(needsRecurring({ urgent: true, important: true, moreThanFive: true })).toBe(false);
    expect(needsRecurring({ urgent: true, important: false, moreThanFive: false })).toBe(false);
    expect(needsRecurring({ urgent: null, important: false, moreThanFive: true })).toBe(false);
  });

  it('done tasks leave the board', () => {
    const g = groupByBucket([t(false, true, true), t(false, true, true, null, true)].map((x, k) => ({ ...x, id: String(k) })));
    expect(g.schedule).toHaveLength(1);
  });

  it('maps to the four quadrants', () => {
    expect(quadrantOf(t(true, true, false))).toBe('both');
    expect(quadrantOf(t(false, true, false))).toBe('important');
    expect(quadrantOf(t(true, false, false))).toBe('urgent');
    expect(quadrantOf(t(false, false, false))).toBe('neither');
  });
});

describe('version-1 migration', () => {
  it('gives old tasks a day from createdAt and no rating', () => {
    const { date, rating, ...legacy } = t(true, true, false);
    void date;
    void rating;
    const raw = JSON.stringify({ version: 1, tasks: [{ ...legacy, createdAt: new Date(2026, 10, 18, 9).toISOString() }] });
    const [m] = parseLegacy(raw);
    expect(m.date).toBe('2026-11-18');
    expect(m.rating).toBeNull();
  });
  it('ignores corrupt, foreign or wrong-version data instead of crashing', () => {
    expect(parseLegacy(null)).toEqual([]);
    expect(parseLegacy('{not json')).toEqual([]);
    expect(parseLegacy('{"version":2,"tasks":[]}')).toEqual([]);
    expect(parseLegacy(JSON.stringify({ version: 1, tasks: [{ id: 1 }, t(false, false, false)] }))).toHaveLength(1);
  });
  it('drops a rating on a task that is not done, and invalid ratings', () => {
    expect(normalizeTask({ ...t(true, true, false), rating: 4 }).rating).toBeNull();
    expect(normalizeTask({ ...t(true, true, false, null, true), rating: 4 }).rating).toBe(4);
    expect(normalizeTask({ ...t(true, true, false, null, true), rating: 9 }).rating).toBeNull();
  });
});
