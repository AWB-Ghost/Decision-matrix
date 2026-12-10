import { isDayKey, type DayKey } from './dates';
import { STORAGE_KEY as LEGACY_KEY, isTaskShape, isValidRating, normalizeTask, parseLegacy, type Task } from './tasks';
import { scoreAnswers, type AssessmentResult } from './assessment';
import { parsePost, type Post } from './posts';

export type Energy = 'low' | 'steady' | 'high';

export interface Reflection {
  date: DayKey;
  /** The course's end-of-day question: did you feel happy with how the day went? */
  happy: boolean | null;
  /** 1–5 */
  dayRating: number | null;
  energy: Energy | null;
  wentWell: string;
  improve: string;
  /** Tomorrow's one important thing — shown on the next day's log. */
  tomorrow: string;
  updatedAt: string;
}

export interface Profile {
  name: string;
  onboarded: boolean;
}

export interface AppData {
  version: 2;
  tasks: Task[];
  reflections: Record<DayKey, Reflection>;
  assessments: AssessmentResult[];
  posts: Post[];
  profile: Profile;
}

export const DATA_KEY = 'triage.data.v2';
export const NAME_MAX = 40;
export const NOTE_MAX = 600;

export function emptyData(): AppData {
  return { version: 2, tasks: [], reflections: {}, assessments: [], posts: [], profile: { name: '', onboarded: false } };
}

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');

function parseReflection(x: unknown): Reflection | null {
  const r = x as Partial<Reflection> | null;
  if (!r || !isDayKey(r.date)) return null;
  return {
    date: r.date,
    happy: typeof r.happy === 'boolean' ? r.happy : null,
    dayRating: isValidRating(r.dayRating) ? r.dayRating : null,
    energy: r.energy === 'low' || r.energy === 'steady' || r.energy === 'high' ? r.energy : null,
    wentWell: str(r.wentWell, NOTE_MAX),
    improve: str(r.improve, NOTE_MAX),
    tomorrow: str(r.tomorrow, NOTE_MAX),
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : new Date(0).toISOString(),
  };
}

function parseAssessment(x: unknown): AssessmentResult | null {
  const a = x as Partial<AssessmentResult> | null;
  if (!a || typeof a.id !== 'string' || typeof a.takenAt !== 'string' || !a.answers || typeof a.answers !== 'object') return null;
  const answers: Record<string, number> = {};
  for (const [k, v] of Object.entries(a.answers)) if (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 3) answers[k] = v;
  // Scores are always recomputed from the answers, so stored scores can never disagree with the questions.
  const scored = scoreAnswers(answers);
  if (!scored) return null;
  return { id: a.id, takenAt: a.takenAt, answers, ...scored };
}

/** Parses stored JSON defensively: anything corrupt or foreign is dropped item by item, never crashing the page. */
export function parseData(raw: string | null): AppData | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as Partial<AppData> & { version?: unknown };
    if (!d || d.version !== 2) return null;
    const out = emptyData();
    if (Array.isArray(d.tasks)) out.tasks = d.tasks.filter(isTaskShape).map(normalizeTask);
    if (d.reflections && typeof d.reflections === 'object') {
      for (const v of Object.values(d.reflections)) {
        const r = parseReflection(v);
        if (r) out.reflections[r.date] = r;
      }
    }
    if (Array.isArray(d.assessments)) {
      out.assessments = d.assessments
        .map(parseAssessment)
        .filter((a): a is AssessmentResult => a !== null)
        .sort((a, b) => (a.takenAt < b.takenAt ? -1 : 1));
    }
    if (Array.isArray(d.posts)) out.posts = d.posts.map(parsePost).filter((x): x is Post => x !== null);
    const p = d.profile as Partial<Profile> | undefined;
    out.profile = { name: str(p?.name, NAME_MAX), onboarded: p?.onboarded === true };
    return out;
  } catch {
    return null;
  }
}

export function serializeData(d: AppData): string {
  return JSON.stringify(d);
}

/** Loads version 2, or migrates the version-1 list (left untouched on disk) into it. */
export function loadData(): { data: AppData; storageOk: boolean; migrated: boolean } {
  try {
    const v2 = parseData(localStorage.getItem(DATA_KEY));
    if (v2) return { data: v2, storageOk: true, migrated: false };
    const legacy = parseLegacy(localStorage.getItem(LEGACY_KEY));
    const data = emptyData();
    if (legacy.length) {
      data.tasks = legacy;
      data.profile.onboarded = true; // they've used the site before
    }
    return { data, storageOk: true, migrated: legacy.length > 0 };
  } catch {
    return { data: emptyData(), storageOk: false, migrated: false };
  }
}

export function saveData(d: AppData): boolean {
  try {
    localStorage.setItem(DATA_KEY, serializeData(d));
    return true;
  } catch {
    return false;
  }
}

export function hasContent(r: Reflection | undefined): boolean {
  return !!r && (r.happy !== null || r.dayRating !== null || r.energy !== null || !!r.wentWell.trim() || !!r.improve.trim() || !!r.tomorrow.trim());
}

