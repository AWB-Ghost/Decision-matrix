import { addDays, lastNDays, type DayKey } from './dates';
import { hasContent, type AppData } from './store';
import { QUADRANTS, quadrantOf, type QuadrantId, type Task } from './tasks';

export interface DayPoint {
  day: DayKey;
  total: number;
  done: number;
  /** Average task rating that day, or null. */
  taskRating: number | null;
  dayRating: number | null;
  happy: boolean | null;
  logged: boolean;
  quadrants: Record<QuadrantId, number>;
}

const emptyQ = (): Record<QuadrantId, number> => ({ both: 0, important: 0, urgent: 0, neither: 0 });
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export function tasksByDay(tasks: readonly Task[]): Map<DayKey, Task[]> {
  const m = new Map<DayKey, Task[]>();
  for (const t of tasks) {
    const list = m.get(t.date);
    if (list) list.push(t);
    else m.set(t.date, [t]);
  }
  return m;
}

/** A day counts as logged if it has at least one task or a reflection with something in it. */
export function series(data: AppData, end: DayKey, n: number): DayPoint[] {
  const byDay = tasksByDay(data.tasks);
  return lastNDays(end, n).map((day) => {
    const ts = byDay.get(day) ?? [];
    const r = data.reflections[day];
    const quadrants = emptyQ();
    for (const t of ts) quadrants[quadrantOf(t)]++;
    const rated = ts.filter((t) => t.done && t.rating !== null).map((t) => t.rating!);
    return {
      day,
      total: ts.length,
      done: ts.filter((t) => t.done).length,
      taskRating: avg(rated),
      dayRating: r?.dayRating ?? null,
      happy: r?.happy ?? null,
      logged: ts.length > 0 || hasContent(r),
      quadrants,
    };
  });
}

export interface Summary {
  days: number;
  daysLogged: number;
  tasksTotal: number;
  tasksDone: number;
  /** 0–1, or null with no tasks */
  completion: number | null;
  avgTaskRating: number | null;
  avgDayRating: number | null;
  reflected: number;
  happyDays: number;
  quadrants: Record<QuadrantId, number>;
  /** Share of all logged tasks that were important but not urgent (0–1), or null. */
  importantShare: number | null;
}

export function summarize(points: readonly DayPoint[]): Summary {
  const quadrants = emptyQ();
  let tasksTotal = 0;
  let tasksDone = 0;
  const taskRatings: number[] = [];
  const dayRatings: number[] = [];
  let reflected = 0;
  let happyDays = 0;
  for (const p of points) {
    tasksTotal += p.total;
    tasksDone += p.done;
    for (const q of QUADRANTS) quadrants[q.id] += p.quadrants[q.id];
    if (p.taskRating !== null) taskRatings.push(p.taskRating);
    if (p.dayRating !== null) dayRatings.push(p.dayRating);
    if (p.happy !== null) {
      reflected++;
      if (p.happy) happyDays++;
    }
  }
  return {
    days: points.length,
    daysLogged: points.filter((p) => p.logged).length,
    tasksTotal,
    tasksDone,
    completion: tasksTotal ? tasksDone / tasksTotal : null,
    avgTaskRating: avg(taskRatings),
    avgDayRating: avg(dayRatings),
    reflected,
    happyDays,
    quadrants,
    importantShare: tasksTotal ? quadrants.important / tasksTotal : null,
  };
}

/** Consecutive logged days ending today (or yesterday, so an unlogged morning doesn't read as a break). */
export function currentRun(data: AppData, today: DayKey): number {
  const logged = loggedDays(data);
  let day = logged.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (logged.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

export function longestRun(data: AppData): number {
  const days = [...loggedDays(data)].sort();
  let best = 0;
  let run = 0;
  let prev: DayKey | null = null;
  for (const d of days) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

export function loggedDays(data: AppData): Set<DayKey> {
  const s = new Set<DayKey>(data.tasks.map((t) => t.date));
  for (const r of Object.values(data.reflections)) if (hasContent(r)) s.add(r.date);
  return s;
}

export interface HappyPattern {
  happyDays: number;
  otherDays: number;
  /** Average share of important-not-urgent tasks on each kind of day (0–1). */
  happyImportant: number;
  otherImportant: number;
  happyUrgent: number;
  otherUrgent: number;
}

/**
 * The course's Unit 3 exercise: compare the urgent/important mix on days you felt happy with the others.
 * Needs at least `min` reflected days with tasks on each side; otherwise null.
 */
export function happyPattern(points: readonly DayPoint[], min = 3): HappyPattern | null {
  const withTasks = points.filter((p) => p.total > 0 && p.happy !== null);
  const happy = withTasks.filter((p) => p.happy);
  const other = withTasks.filter((p) => !p.happy);
  if (happy.length < min || other.length < min) return null;
  const share = (ps: DayPoint[], q: QuadrantId[]) => avg(ps.map((p) => q.reduce((s, k) => s + p.quadrants[k], 0) / p.total)) ?? 0;
  return {
    happyDays: happy.length,
    otherDays: other.length,
    happyImportant: share(happy, ['important']),
    otherImportant: share(other, ['important']),
    happyUrgent: share(happy, ['both', 'urgent']),
    otherUrgent: share(other, ['both', 'urgent']),
  };
}
