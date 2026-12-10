import { daysBetween, type DayKey } from './dates';
import type { DimensionId } from './assessment';
import { focusAreas } from './assessment';
import { series, summarize } from './stats';
import type { AppData } from './store';
import { TIPS } from './tips-data';

export type TipTag = 'procrastination' | 'habits' | 'focus' | 'environment' | 'accountability' | 'reflection' | 'rest' | 'planning' | 'mindset';

export interface Tip {
  id: string;
  dimension: DimensionId;
  tags: TipTag[];
  title: string;
  body: string;
  tryToday: string;
  /** Which of the owner's study notes the technique was adapted from. */
  source: string;
}

export { TIPS };

/** Stable pseudo-random index from a string (so "tip of the day" doesn't change on reload). */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function tipsFor(dims: DimensionId[], n: number, salt = ''): Tip[] {
  const pool = TIPS.filter((t) => dims.includes(t.dimension));
  return [...pool].sort((a, b) => hash(a.id + salt) - hash(b.id + salt)).slice(0, n);
}

export function tipOfTheDay(day: DayKey, pool: readonly Tip[] = TIPS): Tip | null {
  if (!pool.length) return null;
  return pool[hash(day) % pool.length];
}

export interface Suggestion {
  id: string;
  /** Why this was suggested — shown to the user, so it must read kindly. */
  reason: string;
  dimension: DimensionId;
  tag?: Tip['tags'][number];
}

/**
 * Looks at the person's own log and latest assessment and says which skills to work on, with a reason.
 * Every user gets suggestions that fit their data; with no data yet, they get the basics.
 */
export function coachSuggestions(data: AppData, today: DayKey): Suggestion[] {
  const out: Suggestion[] = [];
  const pts = series(data, today, 14);
  const s = summarize(pts);
  const past = summarize(pts.slice(0, -1)); // completion is judged on finished days only
  const carried = data.tasks.filter((t) => !t.done && daysBetween(t.date, today) >= 2);
  const reflectedRecently = pts.slice(-7).filter((p) => p.happy !== null || p.dayRating !== null).length;
  const latest = data.assessments.at(-1);

  if (carried.length >= 2)
    out.push({ id: 'carried', reason: `${carried.length} tasks have waited two days or more — a classic sign of putting things off.`, dimension: 'focus', tag: 'procrastination' });
  if (s.tasksTotal >= 6 && s.importantShare !== null && s.importantShare < 0.2)
    out.push({ id: 'low-important', reason: `Only ${Math.round(s.importantShare * 100)}% of your recent tasks were important but not urgent.`, dimension: 'invest', tag: 'habits' });
  if (s.tasksTotal >= 6 && (s.quadrants.urgent + s.quadrants.both) / s.tasksTotal > 0.6)
    out.push({ id: 'urgent-heavy', reason: 'Most of your recent tasks were urgent — interruptions may be steering your days.', dimension: 'interrupt', tag: 'environment' });
  if (s.daysLogged >= 3 && reflectedRecently === 0)
    out.push({ id: 'no-reflection', reason: 'You’ve been logging but not reflecting — the evening check-in is where patterns show up.', dimension: 'measure', tag: 'reflection' });
  if (s.avgDayRating !== null && s.avgDayRating < 3)
    out.push({ id: 'low-days', reason: 'Your recent days have rated below 3 on average. Rest and control come first.', dimension: 'balance', tag: 'rest' });
  if (past.completion !== null && past.tasksTotal >= 6 && past.daysLogged >= 3 && past.completion < 0.4)
    out.push({ id: 'low-completion', reason: 'Many recent tasks stayed open — making first steps smaller often helps.', dimension: 'focus', tag: 'procrastination' });
  if (latest) {
    for (const d of focusAreas(latest.scores, 2)) {
      if (!out.some((o) => o.dimension === d.id)) out.push({ id: `assess-${d.id}`, reason: `${d.title} is one of your two lowest skills in your last assessment (${latest.scores[d.id]}).`, dimension: d.id });
    }
  }
  if (!out.length) {
    if (s.daysLogged < 3) out.push({ id: 'start', reason: 'Start by logging a few days — the course asks for 10 before drawing conclusions.', dimension: 'measure' });
    out.push({ id: 'beat-delay', reason: 'A starter technique everyone benefits from: beat the urge to delay.', dimension: 'focus', tag: 'procrastination' });
  }
  return out.slice(0, 3);
}

/** One tip per suggestion, preferring tips with the matching tag, varied by day. */
export function tipsForSuggestions(sugs: readonly Suggestion[], today: DayKey): Array<{ s: Suggestion; tip: Tip }> {
  const used = new Set<string>();
  const out: Array<{ s: Suggestion; tip: Tip }> = [];
  for (const s of sugs) {
    const pool = TIPS.filter((t) => t.dimension === s.dimension && !used.has(t.id));
    const tagged = s.tag ? pool.filter((t) => t.tags.includes(s.tag!)) : [];
    const from = tagged.length ? tagged : pool.length ? pool : TIPS.filter((t) => s.tag && t.tags.includes(s.tag) && !used.has(t.id));
    const tip = from.length ? from[hash(today + s.id) % from.length] : null;
    if (tip) {
      used.add(tip.id);
      out.push({ s, tip });
    }
  }
  return out;
}

