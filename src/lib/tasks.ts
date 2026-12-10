import { getTriageRecommendation, type TriageCaseId, type TriageResult } from './triage';
import { dayKey, isDayKey, type DayKey } from './dates';

export interface Task {
  id: string;
  title: string;
  urgent: boolean;
  important: boolean;
  /** true = takes more than 5 minutes */
  moreThanFive: boolean;
  /** Only meaningful for urgent + not important + >5 min. */
  recurring: boolean | null;
  done: boolean;
  createdAt: string;
  doneAt: string | null;
  /** The local day this task is logged under. */
  date: DayKey;
  /** 1–5 "how did it go?", only once done. null = not rated. */
  rating: number | null;
}

/** The four urgent/important quadrants of the classic matrix. */
export type QuadrantId = 'both' | 'important' | 'urgent' | 'neither';
export const QUADRANTS: Array<{ id: QuadrantId; title: string; short: string; color: string; soft: string }> = [
  { id: 'both', title: 'Urgent & important', short: 'Urgent + important', color: 'var(--color-q-ui)', soft: 'var(--color-q-ui-soft)' },
  { id: 'important', title: 'Important, not urgent', short: 'Important', color: 'var(--color-q-imp)', soft: 'var(--color-q-imp-soft)' },
  { id: 'urgent', title: 'Urgent, not important', short: 'Urgent', color: 'var(--color-q-urg)', soft: 'var(--color-q-urg-soft)' },
  { id: 'neither', title: 'Neither', short: 'Neither', color: 'var(--color-q-none)', soft: 'var(--color-q-none-soft)' },
];
export function quadrantOf(t: Pick<Task, 'urgent' | 'important'>): QuadrantId {
  if (t.urgent && t.important) return 'both';
  if (t.important) return 'important';
  if (t.urgent) return 'urgent';
  return 'neither';
}

export function isValidRating(n: unknown): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 5;
}

export type BucketId = 'now' | 'soon' | 'schedule' | 'buffer' | 'later' | 'break';

export interface Bucket {
  id: BucketId;
  title: string;
  hint: string;
  tone: 'accent' | 'teal' | 'amber' | 'slate';
}

/** Board columns, in the order you'd work through them. */
export const BUCKETS: Bucket[] = [
  { id: 'now', title: 'Do now', hint: 'Quick and worth it — clear these first.', tone: 'accent' },
  { id: 'soon', title: 'Attend to soon', hint: 'Urgent and important, but bigger. Give it time soon — without dropping something more critical.', tone: 'accent' },
  { id: 'schedule', title: 'Schedule it', hint: 'Important, not urgent. Give each a fixed slot in your calendar or routine.', tone: 'teal' },
  { id: 'buffer', title: 'Interruption buffer', hint: 'Recurring interruptions. Reserve a repeatable block for them.', tone: 'amber' },
  { id: 'later', title: 'After important work', hint: 'Handle once the important things have had their time.', tone: 'amber' },
  { id: 'break', title: 'Brief breaks', hint: 'Short and harmless. Take them without guilt.', tone: 'slate' },
];

const CASE_TO_BUCKET: Record<TriageCaseId, BucketId> = {
  'important-short': 'now',
  'urgent-short': 'now',
  'both-short': 'now',
  'both-long': 'soon',
  'important-long': 'schedule',
  'urgent-long-recurring': 'buffer',
  'urgent-long-occasional': 'later',
  'urgent-long-unanswered': 'later',
  'neither-long': 'later',
  'neither-short': 'break',
};

export function recommendationFor(t: Pick<Task, 'urgent' | 'important' | 'moreThanFive' | 'recurring'>): TriageResult {
  return getTriageRecommendation({ urgent: t.urgent, important: t.important, moreThanFive: t.moreThanFive, recurring: t.recurring ?? undefined });
}

export function bucketFor(t: Pick<Task, 'urgent' | 'important' | 'moreThanFive' | 'recurring'>): BucketId {
  return CASE_TO_BUCKET[recommendationFor(t).caseId];
}

/** Whether the recurring question must be answered before a task can be added. */
export function needsRecurring(a: { urgent: boolean | null; important: boolean | null; moreThanFive: boolean | null }): boolean {
  return a.urgent === true && a.important === false && a.moreThanFive === true;
}

export function groupByBucket(tasks: readonly Task[]): Record<BucketId, Task[]> {
  const out = { now: [], soon: [], schedule: [], buffer: [], later: [], break: [] } as Record<BucketId, Task[]>;
  for (const t of tasks) if (!t.done) out[bucketFor(t)].push(t);
  return out;
}

// ---------- persistence (this browser only) ----------
/** Version-1 key from the first release (a single list, no days). Read once for migration, never written. */
export const STORAGE_KEY = 'triage.tasks.v1';
export const TITLE_MAX = 160;

type LegacyTask = Omit<Task, 'date' | 'rating'> & { date?: unknown; rating?: unknown };

export function isTaskShape(x: unknown): x is LegacyTask {
  const t = x as Task;
  return (
    !!t &&
    typeof t.id === 'string' &&
    typeof t.title === 'string' &&
    typeof t.urgent === 'boolean' &&
    typeof t.important === 'boolean' &&
    typeof t.moreThanFive === 'boolean' &&
    (t.recurring === null || typeof t.recurring === 'boolean') &&
    typeof t.done === 'boolean' &&
    typeof t.createdAt === 'string'
  );
}

/** Fills in the day and rating for tasks saved before the daily log existed. */
export function normalizeTask(t: LegacyTask): Task {
  const created = new Date(t.createdAt);
  const fallback = Number.isNaN(created.getTime()) ? dayKey() : dayKey(created);
  return {
    ...t,
    doneAt: t.doneAt ?? null,
    date: isDayKey(t.date) ? t.date : fallback,
    rating: t.done && isValidRating(t.rating) ? t.rating : null,
  };
}

/** Parses the version-1 list defensively; corrupt or foreign data yields an empty list rather than a crash. */
export function parseLegacy(raw: string | null): Task[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as { version?: number; tasks?: unknown[] };
    if (data?.version !== 1 || !Array.isArray(data.tasks)) return [];
    return data.tasks.filter(isTaskShape).map(normalizeTask);
  } catch {
    return [];
  }
}
