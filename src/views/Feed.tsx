import { PageHero } from '@/components/PageHero';
import { IMG } from '@/assets/images';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Copy, Download, FileText, ImagePlus, MessageCircle, Pin, PinOff, Share2, Trash2, X } from 'lucide-react';
import { Button, Chip } from '@/components/ui';
import { useToast } from '@/components/Toast';
import { cn } from '@/lib/cn';
import { formatDayLong, formatDayShort, isDayKey, type DayKey } from '@/lib/dates';
import { askPersistence, getMedia, putMedia, shrinkImage } from '@/lib/media';
import {
  IMAGE_MAX_BYTES,
  MEDIA_MAX_COUNT,
  POST_KINDS,
  POST_MAX,
  REPLY_MAX,
  VIDEO_MAX_BYTES,
  dayLogText,
  relativeTime,
  shareText,
  sortFeed,
  type MediaRef,
  type Post,
  type PostKind,
} from '@/lib/posts';
import { routeParams } from '@/router';
import { useData } from '@/state';

type Filter = 'all' | PostKind | 'media';

const PLACEHOLDER: Record<PostKind, string> = {
  progress: 'What did you move forward today?',
  thought: 'What’s on your mind?',
  question: 'What are you wondering about your time or habits?',
  win: 'What went well? Big or small, it counts.',
};

export function FeedView() {
  const { data, today } = useData();
  const [filter, setFilter] = useState<Filter>('all');
  const logDay = routeParams().get('log');
  const posts = useMemo(() => sortFeed(data.posts), [data.posts]);
  const shown = posts.filter((p) => (filter === 'all' ? true : filter === 'media' ? p.media.length > 0 : p.kind === filter));
  const counts = { all: posts.length, media: posts.filter((p) => p.media.length).length } as Record<Filter, number>;
  for (const k of POST_KINDS) counts[k.id] = posts.filter((p) => p.kind === k.id).length;

  return (
    <div className="mx-auto max-w-[680px]">
      <PageHero image={IMG.posts} alt="Hands photographing a finished notebook page at a café table" position="center 40%" eyebrow="Your journal" title="Posts" subtitle="Share progress, thoughts, questions, photos and videos. Private to this browser — share any post out when you want to." />

      <Composer key={logDay ?? 'new'} initialLogDay={logDay && isDayKey(logDay) ? logDay : null} today={today} />

      <div className="-mx-1 mt-6 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter posts">
        <Chip selected={filter === 'all'} onClick={() => setFilter('all')}>
          All {counts.all ? `· ${counts.all}` : ''}
        </Chip>
        {POST_KINDS.map((k) => (
          <Chip key={k.id} selected={filter === k.id} onClick={() => setFilter(k.id)} className="shrink-0">
            {k.plural} {counts[k.id] ? `· ${counts[k.id]}` : ''}
          </Chip>
        ))}
        <Chip selected={filter === 'media'} onClick={() => setFilter('media')} className="shrink-0">
          Photos & videos {counts.media ? `· ${counts.media}` : ''}
        </Chip>
      </div>

      {shown.length === 0 ? (
        <div className="mt-4 rounded-[var(--radius-card)] border border-dashed border-line-strong px-5 py-10 text-center">
          <p className="text-[16px] font-semibold text-ink">{posts.length ? 'Nothing in this filter yet.' : 'Your first post is one tap away.'}</p>
          <p className="mx-auto mt-1 max-w-[44ch] text-[14.5px] leading-relaxed text-ink-secondary">Post a win, a question you’re chewing on, or today’s log. Over time this becomes the story of how you improved.</p>
        </div>
      ) : (
        <ul className="mt-4 flex flex-col gap-3" aria-label="Posts">
          {shown.map((p) => (
            <li key={p.id}>
              <PostCard post={p} today={today} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface Draft {
  file: File | Blob;
  name: string;
  type: 'image' | 'video';
  url: string;
}

function Composer({ initialLogDay, today }: { initialLogDay: DayKey | null; today: DayKey }) {
  const { data, upsertPost } = useData();
  const toast = useToast();
  const id = useId();
  const logText = (day: DayKey) => {
    const ts = data.tasks.filter((t) => t.date === day);
    const done = ts.filter((t) => t.done);
    const rated = done.filter((t) => t.rating !== null);
    return dayLogText(
      { label: formatDayLong(day), total: ts.length, done: done.length, avgRating: rated.length ? rated.reduce((s, t) => s + t.rating!, 0) / rated.length : null },
      data.reflections[day],
    );
  };
  const [text, setText] = useState(() => (initialLogDay ? logText(initialLogDay) : ''));
  const [kind, setKind] = useState<PostKind>('progress');
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const name = data.profile.name || 'You';

  const urls = useRef<string[]>([]);
  useEffect(() => {
    urls.current = drafts.map((d) => d.url);
  }, [drafts]);
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  useEffect(() => {
    if (initialLogDay) textRef.current?.focus();
  }, [initialLogDay]);

  async function addFiles(list: FileList | null) {
    if (!list) return;
    setError(null);
    const next: Draft[] = [];
    for (const f of Array.from(list)) {
      if (drafts.length + next.length >= MEDIA_MAX_COUNT) {
        setError(`Up to ${MEDIA_MAX_COUNT} photos or videos per post.`);
        break;
      }
      const type = f.type.startsWith('video/') ? 'video' : f.type.startsWith('image/') ? 'image' : null;
      if (!type) {
        setError(`“${f.name}” isn’t a photo or video.`);
        continue;
      }
      if (f.size > (type === 'video' ? VIDEO_MAX_BYTES : IMAGE_MAX_BYTES)) {
        setError(`“${f.name}” is too large (max ${type === 'video' ? '60' : '20'} MB).`);
        continue;
      }
      const blob = type === 'image' ? await shrinkImage(f) : f;
      next.push({ file: blob, name: f.name, type, url: URL.createObjectURL(blob) });
    }
    setDrafts((d) => [...d, ...next]);
    if (fileRef.current) fileRef.current.value = '';
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() && !drafts.length) {
      setError('Write something or add a photo or video.');
      textRef.current?.focus();
      return;
    }
    setBusy(true);
    try {
      const media: MediaRef[] = [];
      if (drafts.length) void askPersistence();
      for (const d of drafts) {
        const mid = crypto.randomUUID();
        await putMedia(mid, d.file);
        media.push({ id: mid, type: d.type, name: d.name, size: d.file.size, mime: d.file.type });
      }
      upsertPost({ id: crypto.randomUUID(), createdAt: new Date().toISOString(), date: today, kind, text: text.trim().slice(0, POST_MAX), media, replies: [], pinned: false });
      setText('');
      drafts.forEach((d) => URL.revokeObjectURL(d.url));
      setDrafts([]);
      setError(null);
      toast({ message: 'Posted' });
      if (initialLogDay) window.history.replaceState(null, '', '#/feed');
    } catch {
      setError('Couldn’t save the photo or video — the browser may be out of space or in private mode.');
    } finally {
      setBusy(false);
    }
  }

  const left = POST_MAX - text.length;
  return (
    <form onSubmit={submit} className="card mt-6 p-4" aria-label="New post" noValidate>
      <div className="flex gap-3">
        <Avatar name={name} />
        <div className="min-w-0 flex-1">
          <label htmlFor={`${id}-t`} className="sr-only">
            Post text
          </label>
          <textarea
            ref={textRef}
            id={`${id}-t`}
            value={text}
            maxLength={POST_MAX}
            rows={text.split('\n').length > 2 ? 5 : 3}
            onChange={(e) => {
              setText(e.target.value);
              setError(null);
            }}
            placeholder={PLACEHOLDER[kind]}
            className="block w-full resize-none border-0 bg-transparent p-0 pt-1.5 text-[16.5px] leading-relaxed text-ink placeholder:text-ink-tertiary focus:outline-none"
          />
          {drafts.length > 0 && (
            <ul className={cn('mt-3 grid gap-2', drafts.length === 1 ? 'grid-cols-1' : 'grid-cols-2')}>
              {drafts.map((d, i) => (
                <li key={d.url} className="relative overflow-hidden rounded-[12px] bg-surface-muted">
                  {d.type === 'image' ? <img src={d.url} alt={`Attachment ${i + 1}`} className="max-h-[260px] w-full object-cover" /> : <video src={d.url} className="max-h-[260px] w-full bg-ink object-contain" controls muted playsInline />}
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(d.url);
                      setDrafts((ds) => ds.filter((x) => x !== d));
                    }}
                    aria-label={`Remove attachment ${i + 1}`}
                    className="absolute right-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-ink/75 text-white hover:bg-ink"
                  >
                    <X size={16} aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Post type">
        {POST_KINDS.map((k) => (
          <button
            key={k.id}
            type="button"
            role="radio"
            aria-checked={kind === k.id}
            onClick={() => setKind(k.id)}
            className={cn('min-h-[34px] rounded-full border px-3 text-[13.5px] font-semibold transition-colors', kind === k.id ? 'border-transparent' : 'border-line bg-surface text-ink-secondary hover:text-ink')}
            style={kind === k.id ? { background: k.soft, color: k.color } : undefined}
          >
            {k.label}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-[14px] font-medium text-danger">
          {error}
        </p>
      )}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3">
        <div className="-ml-2 flex min-w-0 items-center">
          <input ref={fileRef} id={`${id}-f`} type="file" accept="image/*,video/*" multiple className="sr-only" onChange={(e) => void addFiles(e.target.files)} />
          <label htmlFor={`${id}-f`} className="flex h-11 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-[14px] font-semibold text-accent hover:bg-accent-soft" title="Add photos or videos">
            <ImagePlus size={19} aria-hidden />
            <span className="max-[419px]:sr-only">Photo/video</span>
          </label>
          <button type="button" onClick={() => setText((t) => (t.trim() ? `${t.trim()}\n\n${logText(today)}` : logText(today)).slice(0, POST_MAX))} className="flex h-11 items-center gap-1.5 whitespace-nowrap rounded-xl px-2 text-[14px] font-semibold text-accent hover:bg-accent-soft" title="Insert today’s log">
            <FileText size={18} aria-hidden />
            <span className="max-[419px]:sr-only">Today’s log</span>
          </button>
        </div>
        <div className="flex shrink-0 items-center gap-3">
          <span className={cn('text-[12.5px] tabular', left < 40 ? 'text-warning' : 'text-ink-quiet')} aria-live="polite">
            {left < 100 ? left : ''}
          </span>
          <Button type="submit" variant="primary" disabled={busy} className="min-w-[84px] rounded-full">
            {busy ? 'Posting…' : 'Post'}
          </Button>
        </div>
      </div>
    </form>
  );
}

function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <span aria-hidden className="flex shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-white" style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {name.trim().charAt(0).toUpperCase() || 'Y'}
    </span>
  );
}

function useMediaUrl(m: MediaRef): { url: string | null; blob: Blob | null; missing: boolean } {
  const [state, setState] = useState<{ url: string | null; blob: Blob | null; missing: boolean }>({ url: null, blob: null, missing: false });
  useEffect(() => {
    let url: string | null = null;
    let alive = true;
    getMedia(m.id)
      .then((b) => {
        if (!alive) return;
        if (!b) return setState({ url: null, blob: null, missing: true });
        url = URL.createObjectURL(b);
        setState({ url, blob: b, missing: false });
      })
      .catch(() => alive && setState({ url: null, blob: null, missing: true }));
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [m.id]);
  return state;
}

function MediaItem({ m, single, blobs }: { m: MediaRef; single: boolean; blobs: React.MutableRefObject<Map<string, Blob>> }) {
  const { url, blob, missing } = useMediaUrl(m);
  useEffect(() => {
    if (blob) blobs.current.set(m.id, blob);
  }, [blob, m.id, blobs]);
  const h = single ? 'max-h-[460px]' : 'h-[180px] sm:h-[220px]';
  if (missing) return <div className={cn('flex items-center justify-center rounded-[12px] bg-surface-muted px-3 text-center text-[13px] text-ink-quiet', h)}>This {m.type} isn’t stored in this browser.</div>;
  if (!url) return <div className={cn('animate-pulse rounded-[12px] bg-surface-muted', h)} />;
  return m.type === 'image' ? (
    <a href={url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-[12px] bg-surface-muted">
      <img src={url} alt={m.name || 'Photo'} className={cn('w-full', single ? 'max-h-[460px] object-contain' : 'h-full object-cover', h)} loading="lazy" />
    </a>
  ) : (
    <video src={url} controls playsInline preload="metadata" className={cn('w-full rounded-[12px] bg-ink object-contain', h)} />
  );
}

function PostCard({ post, today }: { post: Post; today: DayKey }) {
  const { data, upsertPost, removePost } = useData();
  const toast = useToast();
  const [replying, setReplying] = useState(false);
  const [reply, setReply] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [sharing, setSharing] = useState(false);
  const blobs = useRef(new Map<string, Blob>());
  const k = POST_KINDS.find((x) => x.id === post.kind)!;
  const name = data.profile.name || 'You';
  const id = useId();
  const text = shareText(post);

  async function share() {
    const files = post.media.flatMap((m, i) => {
      const b = blobs.current.get(m.id);
      return b ? [new File([b], m.name || `triage-${i + 1}`, { type: b.type })] : [];
    });
    const payload: ShareData = { text, ...(files.length ? { files } : {}) };
    try {
      if (navigator.share && (!files.length || navigator.canShare?.(payload))) {
        await navigator.share(payload);
        return;
      }
      if (navigator.share && files.length) {
        await navigator.share({ text });
        return;
      }
    } catch (e) {
      if ((e as DOMException)?.name === 'AbortError') return;
    }
    setSharing((s) => !s);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      toast({ message: 'Copied to clipboard' });
    } catch {
      toast({ message: 'Couldn’t copy — select the text instead', tone: 'info' });
    }
  }

  return (
    <article className="card p-4" aria-labelledby={`${id}-h`}>
      <div className="flex gap-3">
        <Avatar name={name} size={40} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <h2 id={`${id}-h`} className="text-[15px] font-semibold text-ink">
              {name}
            </h2>
            <time dateTime={post.createdAt} className="text-[13.5px] text-ink-quiet" title={new Date(post.createdAt).toLocaleString()}>
              {relativeTime(post.createdAt)}
            </time>
            <span className="rounded-full px-2 py-0.5 text-[11.5px] font-semibold" style={{ background: k.soft, color: k.color }}>
              {k.label}
            </span>
            {post.pinned && (
              <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-ink-secondary">
                <Pin size={12} aria-hidden /> Pinned
              </span>
            )}
          </div>
          {post.text && <p className="mt-1.5 whitespace-pre-wrap break-words text-[15.5px] leading-relaxed text-ink">{post.text}</p>}
          {post.media.length > 0 && (
            <div className={cn('mt-3 grid gap-1.5', post.media.length === 1 ? 'grid-cols-1' : 'grid-cols-2')}>
              {post.media.map((m) => (
                <MediaItem key={m.id} m={m} single={post.media.length === 1} blobs={blobs} />
              ))}
            </div>
          )}

          {post.replies.length > 0 && (
            <ul className="mt-3 flex flex-col gap-2 border-l-2 border-line pl-3" aria-label={post.kind === 'question' ? 'Answers' : 'Replies'}>
              {post.replies.map((r) => (
                <li key={r.id} className="text-[14.5px] leading-relaxed text-ink">
                  <span className="mr-1.5 text-[12.5px] text-ink-quiet">{relativeTime(r.createdAt)}</span>
                  <span className="whitespace-pre-wrap break-words">{r.text}</span>
                </li>
              ))}
            </ul>
          )}

          {replying && (
            <form
              className="mt-3 flex items-end gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!reply.trim()) return;
                upsertPost({ ...post, replies: [...post.replies, { id: crypto.randomUUID(), text: reply.trim().slice(0, REPLY_MAX), createdAt: new Date().toISOString() }] });
                setReply('');
                setReplying(false);
              }}
            >
              <label htmlFor={`${id}-r`} className="sr-only">
                {post.kind === 'question' ? 'Your answer' : 'Your reply'}
              </label>
              <textarea
                id={`${id}-r`}
                autoFocus
                rows={2}
                maxLength={REPLY_MAX}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder={post.kind === 'question' ? 'What did you find out?' : 'Add a follow-up'}
                className="block min-h-[48px] w-full resize-none rounded-xl border border-line-strong bg-surface px-3 py-2.5 text-[15px] text-ink placeholder:text-ink-tertiary focus:border-accent focus:shadow-[0_0_0_3px_var(--color-accent-soft)] focus:outline-none"
              />
              <Button type="submit" variant="primary" size="md" disabled={!reply.trim()}>
                {post.kind === 'question' ? 'Answer' : 'Reply'}
              </Button>
            </form>
          )}

          {confirming ? (
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-[12px] bg-danger-soft px-3 py-2" role="alert">
              <span className="flex-1 text-[14px] font-medium text-[#8e2a2c]">Delete this post{post.media.length ? ' and its media' : ''}? This can’t be undone.</span>
              <Button size="sm" variant="secondary" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                variant="primary"
                className="bg-danger hover:bg-[#a93436]"
                onClick={() => {
                  removePost(post.id);
                  toast({ message: 'Post deleted', tone: 'info' });
                }}
              >
                Delete
              </Button>
            </div>
          ) : (
            <div className="-ml-2 mt-2 flex flex-wrap items-center gap-0.5">
              <IconAction label={post.kind === 'question' ? 'Answer' : 'Reply'} onClick={() => setReplying((r) => !r)} count={post.replies.length}>
                <MessageCircle size={17} aria-hidden />
              </IconAction>
              <IconAction label={post.pinned ? 'Unpin' : 'Pin'} onClick={() => upsertPost({ ...post, pinned: !post.pinned })}>
                {post.pinned ? <PinOff size={17} aria-hidden /> : <Pin size={17} aria-hidden />}
              </IconAction>
              <IconAction label="Share" onClick={() => void share()} expanded={sharing}>
                <Share2 size={17} aria-hidden />
              </IconAction>
              <IconAction label="Delete" onClick={() => setConfirming(true)} danger>
                <Trash2 size={17} aria-hidden />
              </IconAction>
            </div>
          )}

          {sharing && (
            <div className="anim-fade-up mt-2 flex flex-wrap gap-2 rounded-[12px] bg-surface-muted p-2">
              <a
                href={`https://x.com/intent/post?text=${encodeURIComponent(text.slice(0, 270))}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-[10px] bg-ink px-3 text-[14px] font-semibold text-white hover:bg-black"
              >
                <span aria-hidden className="text-[15px] font-bold">𝕏</span> Post on X
              </a>
              <button type="button" onClick={() => void copy()} className="inline-flex min-h-[40px] items-center gap-2 rounded-[10px] bg-surface px-3 text-[14px] font-semibold text-ink hover:bg-white">
                <Copy size={15} aria-hidden /> Copy text
              </button>
              {post.media.map((m, i) => (
                <DownloadMedia key={m.id} m={m} n={i + 1} blobs={blobs} />
              ))}
              {post.media.length > 0 && <p className="w-full px-1 text-[12.5px] text-ink-secondary">X can’t receive files from a link — download the media and attach it there.</p>}
            </div>
          )}
        </div>
      </div>
      <span className="sr-only">{formatDayShort(post.date, today)}</span>
    </article>
  );
}

function DownloadMedia({ m, n, blobs }: { m: MediaRef; n: number; blobs: React.MutableRefObject<Map<string, Blob>> }) {
  return (
    <button
      type="button"
      onClick={() => {
        const b = blobs.current.get(m.id);
        if (!b) return;
        const url = URL.createObjectURL(b);
        const a = document.createElement('a');
        a.href = url;
        a.download = m.name || `triage-${n}`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }}
      className="inline-flex min-h-[40px] items-center gap-2 rounded-[10px] bg-surface px-3 text-[14px] font-semibold text-ink hover:bg-white"
    >
      <Download size={15} aria-hidden /> {m.type === 'video' ? 'Video' : 'Photo'} {n}
    </button>
  );
}

function IconAction({ label, onClick, children, count, danger, expanded }: { label: string; onClick: () => void; children: React.ReactNode; count?: number; danger?: boolean; expanded?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-expanded={expanded}
      title={label}
      className={cn('inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1.5 rounded-full px-2.5 text-[13px] font-semibold text-ink-quiet transition-colors', danger ? 'hover:bg-danger-soft hover:text-danger' : 'hover:bg-accent-soft hover:text-accent')}
    >
      {children}
      {count ? <span className="tabular">{count}</span> : null}
    </button>
  );
}
