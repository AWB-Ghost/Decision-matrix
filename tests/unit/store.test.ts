import { describe, expect, it } from 'vitest';
import { emptyData, parseData, serializeData, type AppData } from '@/lib/store';
import { QUESTIONS } from '@/lib/assessment';
import { currentRun, happyPattern, longestRun, series, summarize } from '@/lib/stats';
import { coachSuggestions, tipsForSuggestions, TIPS } from '@/lib/tips';
import type { Task } from '@/lib/tasks';

const task = (date: string, o: Partial<Task> = {}): Task => ({
  id: Math.random().toString(36).slice(2),
  title: 't',
  urgent: false,
  important: true,
  moreThanFive: true,
  recurring: null,
  done: false,
  createdAt: `${date}T09:00:00.000Z`,
  doneAt: null,
  date,
  rating: null,
  ...o,
});

describe('stored data', () => {
  it('round-trips and recomputes assessment scores from answers', () => {
    const d: AppData = emptyData();
    d.tasks = [task('2026-12-09', { done: true, rating: 5 })];
    d.reflections['2026-12-09'] = { date: '2026-12-09', happy: true, dayRating: 4, energy: 'high', wentWell: 'a', improve: '', tomorrow: 'b', updatedAt: 'x' };
    const answers = Object.fromEntries(QUESTIONS.map((q) => [q.id, 0]));
    d.assessments = [{ id: 'a', takenAt: '2026-12-09T10:00:00Z', answers, scores: { prioritise: 999 } as never, overall: 999 }];
    d.posts = [{ id: 'p', createdAt: '2026-12-09T10:00:00Z', date: '2026-12-09', kind: 'win', text: 'hi', media: [{ id: 'm', type: 'image', name: 'x.jpg', size: 1, mime: 'image/jpeg' }], replies: [], pinned: true }];
    const back = parseData(serializeData(d))!;
    expect(back.tasks).toEqual(d.tasks);
    expect(back.reflections).toEqual(d.reflections);
    expect(back.posts).toEqual(d.posts);
    expect(back.assessments[0].overall).toBeLessThanOrEqual(100);
  });
  it('rejects corrupt or foreign data, and drops bad items', () => {
    expect(parseData('{x')).toBeNull();
    expect(parseData('{"version":1}')).toBeNull();
    const d = parseData(JSON.stringify({ version: 2, tasks: [{ id: 1 }], reflections: { x: { date: 'bad' } }, assessments: [{ id: 'a' }], posts: [{ id: 'p' }] }))!;
    expect(d.tasks).toEqual([]);
    expect(d.reflections).toEqual({});
    expect(d.assessments).toEqual([]);
    expect(d.posts).toEqual([]);
  });
});

describe('stats', () => {
  const d = emptyData();
  d.tasks = [task('2026-12-08', { done: true, rating: 4 }), task('2026-12-09'), task('2026-12-10', { urgent: true, important: false, done: true })];
  it('summarises a window', () => {
    const s = summarize(series(d, '2026-12-10', 7));
    expect(s.daysLogged).toBe(3);
    expect(s.tasksDone).toBe(2);
    expect(s.avgTaskRating).toBe(4);
    expect(s.quadrants.important).toBe(2);
  });
  it('counts runs of logged days', () => {
    expect(currentRun(d, '2026-12-10')).toBe(3);
    expect(currentRun(d, '2026-12-11')).toBe(3); // today not logged yet
    expect(currentRun(d, '2026-12-13')).toBe(0);
    expect(longestRun(d)).toBe(3);
  });
  it('needs enough days for the happy-day pattern', () => {
    expect(happyPattern(series(d, '2026-12-10', 7))).toBeNull();
  });
});

describe('coach', () => {
  it('has a varied tips library', () => {
    expect(TIPS.length).toBeGreaterThanOrEqual(36);
    expect(new Set(TIPS.map((t) => t.id)).size).toBe(TIPS.length);
    expect(TIPS.filter((t) => t.tags.includes('procrastination')).length).toBeGreaterThanOrEqual(12);
  });
  it('suggests anti-procrastination help when tasks keep waiting', () => {
    const d = emptyData();
    d.tasks = [task('2026-12-01'), task('2026-12-02'), task('2026-12-03')];
    const s = coachSuggestions(d, '2026-12-10');
    expect(s[0].tag).toBe('procrastination');
    const picks = tipsForSuggestions(s, '2026-12-10');
    expect(picks[0].tip.tags).toContain('procrastination');
  });
  it('always gives a new user something to start with', () => {
    expect(tipsForSuggestions(coachSuggestions(emptyData(), '2026-12-10'), '2026-12-10').length).toBeGreaterThan(0);
  });
});
