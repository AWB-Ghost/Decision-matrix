import { isDayKey, type DayKey } from './dates';

export type PostKind = 'progress' | 'thought' | 'question' | 'win';

export const POST_KINDS: Array<{ id: PostKind; label: string; plural: string; color: string; soft: string }> = [
  { id: 'progress', label: 'Progress', plural: 'Progress', color: 'var(--color-accent-strong)', soft: 'var(--color-accent-soft)' },
  { id: 'thought', label: 'Thought', plural: 'Thoughts', color: '#4d5560', soft: 'var(--color-q-none-soft)' },
  { id: 'question', label: 'Question', plural: 'Questions', color: '#7f561f', soft: 'var(--color-q-urg-soft)' },
  { id: 'win', label: 'Win', plural: 'Wins', color: '#1c6656', soft: 'var(--color-q-imp-soft)' },
];

export interface MediaRef {
  /** Key of the file in IndexedDB (see media.ts). */
  id: string;
  type: 'image' | 'video';
  name: string;
  size: number;
  mime: string;
}

export interface Reply {
  id: string;
  text: string;
  createdAt: string;
}

export interface Post {
  id: string;
  createdAt: string;
  date: DayKey;
  kind: PostKind;
  text: string;
  media: MediaRef[];
  replies: Reply[];
  pinned: boolean;
}

export const POST_MAX = 500;
export const REPLY_MAX = 280;
export const MEDIA_MAX_COUNT = 4;
export const IMAGE_MAX_BYTES = 20 * 1024 * 1024;
export const VIDEO_MAX_BYTES = 60 * 1024 * 1024;

const KIND_IDS = POST_KINDS.map((k) => k.id) as string[];

function parseMedia(x: unknown): MediaRef | null {
  const m = x as Partial<MediaRef> | null;
  if (!m || typeof m.id !== 'string' || (m.type !== 'image' && m.type !== 'video')) return null;
  return { id: m.id, type: m.type, name: typeof m.name === 'string' ? m.name.slice(0, 120) : '', size: typeof m.size === 'number' ? m.size : 0, mime: typeof m.mime === 'string' ? m.mime : '' };
}

export function parsePost(x: unknown): Post | null {
  const p = x as Partial<Post> | null;
  if (!p || typeof p.id !== 'string' || typeof p.createdAt !== 'string' || !isDayKey(p.date) || typeof p.text !== 'string') return null;
  return {
    id: p.id,
    createdAt: p.createdAt,
    date: p.date,
    kind: KIND_IDS.includes(p.kind as string) ? (p.kind as PostKind) : 'thought',
    text: p.text.slice(0, POST_MAX),
    media: Array.isArray(p.media) ? p.media.map(parseMedia).filter((m): m is MediaRef => m !== null).slice(0, MEDIA_MAX_COUNT) : [],
    replies: Array.isArray(p.replies)
      ? p.replies
          .filter((r): r is Reply => !!r && typeof r.id === 'string' && typeof r.text === 'string' && typeof r.createdAt === 'string')
          .map((r) => ({ ...r, text: r.text.slice(0, REPLY_MAX) }))
      : [],
    pinned: p.pinned === true,
  };
}

/** Plain-text version of a post for sharing out (X/Twitter, messages, notes). */
export function shareText(p: Pick<Post, 'kind' | 'text'>): string {
  const tag = p.kind === 'question' ? '❓ ' : p.kind === 'win' ? '🏆 ' : p.kind === 'progress' ? '📈 ' : '';
  return `${tag}${p.text}`.trim();
}

/** Relative time for the feed: "now", "5m", "3h", then a date. */
export function relativeTime(iso: string, now: Date = new Date()): string {
  const t = new Date(iso);
  const s = Math.round((now.getTime() - t.getTime()) / 1000);
  if (s < 45) return 'now';
  if (s < 3600) return `${Math.round(s / 60)}m`;
  if (s < 86_400) return `${Math.round(s / 3600)}h`;
  const sameYear = t.getFullYear() === now.getFullYear();
  return t.toLocaleDateString(undefined, { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) });
}

export function sortFeed(posts: readonly Post[]): Post[] {
  return [...posts].sort((a, b) => (a.pinned !== b.pinned ? (a.pinned ? -1 : 1) : a.createdAt < b.createdAt ? 1 : -1));
}

/** A ready-to-post summary of one day's log (tasks, ratings and reflection). */
export function dayLogText(
  day: { label: string; total: number; done: number; avgRating: number | null },
  r?: { happy: boolean | null; dayRating: number | null; wentWell: string; improve: string; tomorrow: string },
): string {
  const lines = [`Day log · ${day.label}`];
  if (day.total) lines.push(`✅ ${day.done}/${day.total} tasks done${day.avgRating ? ` · ★ ${day.avgRating.toFixed(1)}` : ''}`);
  if (r?.dayRating) lines.push(`Day rated ${r.dayRating}/5${r.happy === true ? ' · felt happy' : r.happy === false ? ' · not my best' : ''}`);
  if (r?.wentWell.trim()) lines.push(`Went well: ${r.wentWell.trim()}`);
  if (r?.improve.trim()) lines.push(`Next time: ${r.improve.trim()}`);
  if (r?.tomorrow.trim()) lines.push(`Tomorrow’s one thing: ${r.tomorrow.trim()}`);
  return lines.join('\n').slice(0, POST_MAX);
}
