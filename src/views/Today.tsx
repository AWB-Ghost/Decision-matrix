import { ViewHeader, outline } from '@/components/ViewHeader';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, CornerDownRight, Pencil, Share2, Trash2 } from 'lucide-react';
import { BinaryChoice, Button, FieldError, Segmented, TextArea, TextInput } from '@/components/ui';
import { Rating } from '@/components/Rating';
import { useToast } from '@/components/Toast';
import { cn } from '@/lib/cn';
import { addDays, formatDayLong, formatDayShort, type DayKey } from '@/lib/dates';
import { NOTE_MAX, type Energy, type Reflection } from '@/lib/store';
import { BUCKETS, QUADRANTS, TITLE_MAX, bucketFor, groupByBucket, needsRecurring, quadrantOf, recommendationFor, type Bucket, type Task } from '@/lib/tasks';
import { getTriageRecommendation } from '@/lib/triage';
import { useData } from '@/state';
import { CoachPanel } from '@/components/Coach';

interface Answers {
  urgent: boolean | null;
  important: boolean | null;
  moreThanFive: boolean | null;
  recurring: boolean | null;
}
const EMPTY: Answers = { urgent: null, important: null, moreThanFive: null, recurring: null };

/** Each task is marked with its quadrant's colour, so red only ever means urgent and important. */
const quadrantColor = (t: Task) => QUADRANTS.find((q) => q.id === quadrantOf(t))!.color;

const short = (s: string, n = 28) => (s.length > n ? `${s.slice(0, n)}…` : s);

export function TodayView() {
  const { data, today, upsertTask, removeTask, restoreTasks, setTasks } = useData();
  const toast = useToast();
  const [day, setDay] = useState<DayKey>(today);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [prefill, setPrefill] = useState<{ title: string; n: number } | null>(null);
  const formRef = useRef<HTMLElement>(null);
  const prevToday = useRef(today);

  // Follow the calendar over midnight if the user was looking at "today".
  useEffect(() => {
    if (prevToday.current !== today) {
      setDay((d) => (d === prevToday.current ? today : d));
      prevToday.current = today;
    }
  }, [today]);

  const dayTasks = data.tasks.filter((t) => t.date === day);
  const open = dayTasks.filter((t) => !t.done);
  const done = dayTasks.filter((t) => t.done).sort((a, b) => ((a.doneAt ?? '') < (b.doneAt ?? '') ? 1 : -1));
  const groups = groupByBucket(dayTasks);
  const carried = day === today ? data.tasks.filter((t) => !t.done && t.date < today).sort((a, b) => (a.date < b.date ? 1 : -1)) : [];
  const editing = data.tasks.find((t) => t.id === editingId) ?? null;
  const intention = data.reflections[addDays(day, -1)]?.tomorrow.trim();
  const rated = done.filter((t) => t.rating !== null);
  const avgRating = rated.length ? rated.reduce((s, t) => s + t.rating!, 0) / rated.length : null;
  const label = formatDayShort(day, today);

  function remove(t: Task) {
    removeTask(t.id);
    if (editingId === t.id) setEditingId(null);
    toast({ message: `Deleted “${short(t.title)}”`, tone: 'info', action: { label: 'Undo', onClick: () => restoreTasks([t]) } });
  }
  function toggleDone(t: Task) {
    const next: Task = { ...t, done: !t.done, doneAt: t.done ? null : new Date().toISOString(), rating: t.done ? null : t.rating };
    upsertTask(next);
    if (next.done) toast({ message: 'Done — rate how it went below', action: { label: 'Undo', onClick: () => upsertTask(t) } });
  }
  function moveTo(t: Task, to: DayKey) {
    upsertTask({ ...t, date: to });
    toast({ message: `Moved to ${formatDayShort(to, today).toLowerCase() === 'today' ? 'today' : formatDayShort(to, today)}`, action: { label: 'Undo', onClick: () => upsertTask(t) } });
  }
  function startEdit(t: Task) {
    setEditingId(t.id);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const counts = [open.length ? `${open.length} open` : null, done.length ? `${done.length} done` : null, avgRating ? `rated ${avgRating.toFixed(1)} of 5` : null].filter(Boolean).join(' · ');
  return (
    <div>
      <ViewHeader
        title={label === 'Today' ? 'Your day' : label}
        subtitle={
          <>
            {formatDayLong(day)}
            {counts && <span className="tabular"> · {counts}</span>}
          </>
        }
        actions={
          <div className="flex items-center gap-1.5" role="group" aria-label="Choose day">
            <button type="button" onClick={() => setDay(addDays(day, -1))} aria-label="Previous day" className={cn('flex h-11 w-11 items-center justify-center', outline)}>
              <ChevronLeft size={19} aria-hidden />
            </button>
            {day !== today && (
              <button type="button" onClick={() => setDay(today)} className="min-h-[44px] px-4 text-[15px] font-semibold bg-ink text-white hover:bg-accent">
                Back to today
              </button>
            )}
            <button type="button" onClick={() => setDay(addDays(day, 1))} aria-label="Next day" className={cn('flex h-11 w-11 items-center justify-center', outline)}>
              <ChevronRight size={19} aria-hidden />
            </button>
          </div>
        }
      />

      {intention && (
        <div className="anim-fade-up mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-l-0 border-t border-ink pt-3 sm:max-w-[760px]">
          <p className="min-w-0 flex-1 text-[15px] text-ink">
            <span className="font-semibold">Your one important thing{day === today ? ' today' : ''}:</span> {intention}
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setEditingId(null);
              setPrefill({ title: intention.slice(0, TITLE_MAX), n: Date.now() });
              formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          >
            Add as a task
          </Button>
        </div>
      )}

      <div className="mt-6 grid items-start gap-6 md:grid-cols-[340px_minmax(0,1fr)] lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-10">
        <section ref={formRef} aria-labelledby="form-h" className={cn('scroll-mt-20 md:sticky md:top-[84px]', dayTasks.length > 0 && !editing && 'order-2 md:order-none')}>
          <TaskForm
            key={editing?.id ?? `new-${prefill?.n ?? 0}`}
            editing={editing}
            prefillTitle={editing ? undefined : prefill?.title}
            dayLabel={label}
            onCancelEdit={() => setEditingId(null)}
            onSubmit={(t, isNew) => {
              upsertTask(isNew ? { ...t, date: day } : t);
              setEditingId(null);
              setPrefill(null);
              const bucket = BUCKETS.find((b) => b.id === bucketFor(t))!;
              toast({ message: isNew ? `Added to “${bucket.title}”` : `Updated · ${bucket.title}` });
            }}
          />
        </section>

        <div className={cn('flex min-w-0 flex-col gap-6', dayTasks.length > 0 && !editing && 'order-1 md:order-none')}>
          {carried.length > 0 && <CarryOver tasks={carried} today={today} onMove={(t) => moveTo(t, today)} onToggle={toggleDone} onMoveAll={() => {
            const before = carried;
            setTasks((prev) => prev.map((p) => (before.some((c) => c.id === p.id) ? { ...p, date: today } : p)));
            toast({ message: `Moved ${before.length} to today`, action: { label: 'Undo', onClick: () => setTasks((prev) => prev.map((p) => before.find((c) => c.id === p.id) ?? p)) } });
          }} />}

          <section aria-labelledby="list-h" className="min-w-0">
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 id="list-h" className="display scroll-mt-20 text-[26px] leading-none">
                Task log
              </h2>
              <p className="text-[13.5px] text-ink-secondary tabular" aria-live="polite">
                {open.length === 0 ? 'No open tasks' : `${open.length} open`}
                {done.length > 0 && ` · ${done.length} done`}
              </p>
            </div>

            {open.length === 0 ? (
              <div className="border-y border-ink px-1 py-6">
                <p className="text-[16px] font-semibold text-ink">{done.length ? 'All clear.' : 'Nothing here yet.'}</p>
                <p className="mt-1 max-w-[46ch] text-[14.5px] leading-relaxed text-ink-secondary">
                  {done.length ? 'Everything logged for this day is done.' : 'Type a task and answer three yes-or-no questions. It lands in the right group by itself.'}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {BUCKETS.filter((b) => groups[b.id].length > 0).map((b) => (
                  <BucketSection
                    key={b.id}
                    bucket={b}
                    tasks={groups[b.id]}
                    editingId={editingId}
                    day={day}
                    today={today}
                    onToggle={toggleDone}
                    onEdit={startEdit}
                    onDelete={remove}
                    onMove={moveTo}
                  />
                ))}
              </div>
            )}

            {done.length > 0 && (
              <section aria-labelledby="done-h" className="mt-6 border-t-2 border-ink">
                <div className="flex items-baseline justify-between gap-3 border-b border-line py-3">
                  <h3 id="done-h" className="text-[16px] font-semibold text-ink">
                    Done ({done.length})
                  </h3>
                  <span className="text-[13px] text-ink-quiet">How did it go?</span>
                </div>
                <ul>
                  {done.map((t) => (
                    <li key={t.id} className="flex flex-wrap items-center gap-x-3 gap-y-0 border-b border-line py-1.5 pl-2 last:border-b-0">
                      <DoneToggle task={t} onToggle={toggleDone} />
                      <span className="min-w-0 flex-1 truncate text-[15px] text-ink-secondary line-through decoration-ink-tertiary">{t.title}</span>
                      <div className="ml-auto flex items-center gap-1 max-[399px]:w-full max-[399px]:justify-between max-[399px]:pl-[44px]">
                        <Rating label={`Rate ${t.title}`} value={t.rating} size="sm" onChange={(v) => upsertTask({ ...t, rating: v })} />
                        <button type="button" onClick={() => remove(t)} aria-label={`Delete ${t.title}`} className="flex h-11 w-11 items-center justify-center text-ink-quiet hover:bg-surface-muted hover:text-danger">
                          <Trash2 size={17} aria-hidden />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </section>

          <ReflectionCard key={day} day={day} today={today} tasks={dayTasks} />
        </div>
      </div>

      <div className="mt-10">
        <CoachPanel />
      </div>
    </div>
  );
}

function CarryOver({ tasks, today, onMove, onToggle, onMoveAll }: { tasks: Task[]; today: DayKey; onMove: (t: Task) => void; onToggle: (t: Task) => void; onMoveAll: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <section aria-labelledby="carry-h" className="border-t-2 border-ink">
      <div className="flex items-center justify-between gap-3 py-2">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2 text-left">
          <ChevronDown size={18} className={cn('shrink-0 text-ink transition-transform duration-150', !open && '-rotate-90')} aria-hidden />
          <h2 id="carry-h" className="text-[16px] font-bold text-ink">
            Still open from earlier · {tasks.length}
          </h2>
        </button>
        <Button variant="secondary" size="sm" onClick={onMoveAll}>
          Move all to today
        </Button>
      </div>
      {open && (
        <ul>
          {tasks.map((t) => (
            <li key={t.id} className="flex items-center gap-3 border-t border-line py-2 pl-2">
              <DoneToggle task={t} onToggle={onToggle} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold text-ink">{t.title}</span>
                <span className="block text-[12.5px] text-ink-secondary">from {formatDayShort(t.date, today)}</span>
              </span>
              <Button variant="ghost" size="sm" onClick={() => onMove(t)} aria-label={`Move ${t.title} to today`}>
                <CornerDownRight size={15} aria-hidden /> Today
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function TaskForm({
  editing,
  prefillTitle,
  dayLabel,
  onSubmit,
  onCancelEdit,
}: {
  editing: Task | null;
  prefillTitle?: string;
  dayLabel: string;
  onSubmit: (t: Task, isNew: boolean) => void;
  onCancelEdit: () => void;
}) {
  const [title, setTitle] = useState(editing?.title ?? prefillTitle ?? '');
  const [a, setA] = useState<Answers>(editing ? { urgent: editing.urgent, important: editing.important, moreThanFive: editing.moreThanFive, recurring: editing.recurring } : EMPTY);
  const [error, setError] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const id = useId();

  useEffect(() => {
    if (prefillTitle) titleRef.current?.focus({ preventScroll: true });
  }, [prefillTitle]);

  const askRecurring = needsRecurring(a);
  const complete = a.urgent !== null && a.important !== null && a.moreThanFive !== null && (!askRecurring || a.recurring !== null);
  const preview =
    a.urgent !== null && a.important !== null && a.moreThanFive !== null
      ? getTriageRecommendation({ urgent: a.urgent, important: a.important, moreThanFive: a.moreThanFive, recurring: a.recurring ?? undefined })
      : null;

  const set = (k: keyof Answers, v: boolean) => {
    setA((p) => {
      const n = { ...p, [k]: v };
      if (!needsRecurring(n)) n.recurring = null;
      return n;
    });
    setError(null);
  };

  function submit(e: FormEvent) {
    e.preventDefault();
    const name = title.trim();
    if (!name) {
      setError('Name the task so you can find it in your list.');
      titleRef.current?.focus();
      return;
    }
    if (!complete) {
      setError(askRecurring ? 'Answer whether this happens regularly.' : 'Answer all three questions.');
      return;
    }
    const t: Task = {
      id: editing?.id ?? crypto.randomUUID(),
      title: name.slice(0, TITLE_MAX),
      urgent: a.urgent!,
      important: a.important!,
      moreThanFive: a.moreThanFive!,
      recurring: askRecurring ? a.recurring : null,
      done: editing?.done ?? false,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
      doneAt: editing?.doneAt ?? null,
      date: editing?.date ?? '',
      rating: editing?.rating ?? null,
    };
    onSubmit(t, !editing);
    if (!editing) {
      setTitle('');
      setA(EMPTY);
      titleRef.current?.focus({ preventScroll: true });
    }
  }

  return (
    <form onSubmit={submit} noValidate className="border-t-2 border-ink bg-surface p-4 md:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="form-h" className="display text-[26px] leading-none">
          {editing ? 'Edit task' : 'New task'}
        </h2>
        {!editing && <span className="text-[13px] text-ink-quiet">for {dayLabel.toLowerCase() === 'today' ? 'today' : dayLabel}</span>}
      </div>
      <div className="mt-4 flex flex-col gap-5">
        <div>
          <label htmlFor={`${id}-t`} className="mb-2 block text-[15px] font-semibold text-ink">
            Task
          </label>
          <TextInput
            ref={titleRef}
            id={`${id}-t`}
            value={title}
            maxLength={TITLE_MAX}
            onChange={(e) => {
              setTitle(e.target.value);
              setError(null);
            }}
            placeholder="e.g. Reply to the vendor email"
            autoComplete="off"
            enterKeyHint="done"
            invalid={Boolean(error) && !title.trim()}
          />
        </div>
        <BinaryChoice label="Is it urgent?" value={a.urgent} onChange={(v) => set('urgent', v)} />
        <BinaryChoice label="Is it important to you?" value={a.important} onChange={(v) => set('important', v)} />
        <div>
          <BinaryChoice label="Will it take more than 5 minutes?" value={a.moreThanFive} onChange={(v) => set('moreThanFive', v)} />
          <p className="mt-1.5 text-[13px] text-ink-quiet">Exactly 5 minutes counts as No.</p>
        </div>
        {askRecurring && (
          <div className="anim-fade-up">
            <BinaryChoice label="Does this happen regularly?" value={a.recurring} onChange={(v) => set('recurring', v)} />
          </div>
        )}

        <div aria-live="polite">
          {preview && complete ? (
            <div className="anim-fade-up bg-ink px-4 py-3.5 text-white">
              <p className="display text-[22px] leading-tight">{preview.action}</p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-white/80">{preview.detail}</p>
              <p className="mt-2 text-[12.5px] font-semibold text-white/70 tabular">Case {preview.caseNumber} of the 8 combinations</p>
            </div>
          ) : (
            <p className="text-[14px] text-ink-quiet">{preview ? 'One more question.' : 'Answer the questions to see the recommendation.'}</p>
          )}
        </div>

        <FieldError id={`${id}-err`}>{error}</FieldError>
        <div className={cn('grid gap-2', editing ? 'grid-cols-2' : 'grid-cols-1')}>
          {editing && (
            <Button variant="secondary" size="lg" onClick={onCancelEdit}>
              Cancel
            </Button>
          )}
          <Button type="submit" variant="primary" size="lg">
            {editing ? 'Save changes' : 'Add to list'}
          </Button>
        </div>
      </div>
    </form>
  );
}

function DoneToggle({ task, onToggle }: { task: Task; onToggle: (t: Task) => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={task.done}
      aria-label={`${task.done ? 'Mark not done' : 'Mark done'}: ${task.title}`}
      onClick={() => onToggle(task)}
      className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center"
    >
      <span
        className={cn(
          'flex h-[22px] w-[22px] items-center justify-center border-[1.5px] transition-colors duration-150',
          task.done ? 'border-ink bg-ink text-white' : 'border-ink bg-surface hover:bg-surface-muted',
        )}
      >
        {task.done && <Check size={14} strokeWidth={3} aria-hidden />}
      </span>
    </button>
  );
}

function BucketSection({
  bucket,
  tasks,
  editingId,
  day,
  today,
  onToggle,
  onEdit,
  onDelete,
  onMove,
}: {
  bucket: Bucket;
  tasks: Task[];
  editingId: string | null;
  day: DayKey;
  today: DayKey;
  onToggle: (t: Task) => void;
  onEdit: (t: Task) => void;
  onDelete: (t: Task) => void;
  onMove: (t: Task, to: DayKey) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const tomorrow = addDays(day, 1);
  return (
    <section aria-labelledby={`b-${bucket.id}`} className="border-t-2 border-ink">
      <div className="flex items-start gap-3 border-b border-line py-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <h3 id={`b-${bucket.id}`} className="text-[17px] font-bold tracking-[-0.01em] text-ink">
              {bucket.title}
            </h3>
            <span className="text-[14px] font-semibold text-ink tabular">
              {tasks.length}
            </span>
          </div>
          <p className="mt-0.5 text-[13.5px] leading-snug text-ink-secondary">{bucket.hint}</p>
        </div>
      </div>
      <ul>
        {tasks.map((t) => {
          const r = recommendationFor(t);
          const expanded = openId === t.id;
          return (
            <li key={t.id} className={cn('border-b border-line last:border-b-0', editingId === t.id && 'bg-surface-muted')}>
              <div className="flex items-center gap-3 py-2.5 pl-2">
                <DoneToggle task={t} onToggle={onToggle} />
                <span className="h-2.5 w-2.5 shrink-0" style={{ background: quadrantColor(t) }} aria-hidden />
                <button type="button" onClick={() => setOpenId(expanded ? null : t.id)} aria-expanded={expanded} className="flex min-h-[44px] min-w-0 flex-1 items-center justify-between gap-3 text-left">
                  <span className="min-w-0">
                    <span className="block truncate text-[15.5px] font-semibold text-ink">{t.title}</span>
                    <span className="mt-0.5 block text-[12.5px] text-ink-secondary">
                      {[t.urgent ? 'Urgent' : 'Not urgent', t.important ? 'Important' : 'Not important', t.moreThanFive ? '> 5 min' : '≤ 5 min', t.recurring ? 'Recurring' : null].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                  <ChevronDown size={18} className={cn('shrink-0 text-ink-tertiary transition-transform duration-150', expanded && 'rotate-180')} aria-hidden />
                </button>
              </div>
              {expanded && (
                <div className="anim-fade-up pb-3 pl-[70px] pr-2">
                  <p className="text-[14.5px] font-semibold text-ink">{r.action}</p>
                  <p className="mt-0.5 text-[14px] leading-relaxed text-ink-secondary">{r.detail}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <Button variant="ghost" size="sm" onClick={() => onEdit(t)} aria-label={`Edit ${t.title}`}>
                      <Pencil size={15} aria-hidden /> Edit
                    </Button>
                    {day < today ? (
                      <Button variant="ghost" size="sm" onClick={() => onMove(t, today)} aria-label={`Move ${t.title} to today`}>
                        <ArrowRight size={15} aria-hidden /> Move to today
                      </Button>
                    ) : (
                      <Button variant="ghost" size="sm" onClick={() => onMove(t, tomorrow)} aria-label={`Move ${t.title} to the next day`}>
                        <ArrowRight size={15} aria-hidden /> {day === today ? 'Tomorrow' : 'Next day'}
                      </Button>
                    )}
                    <Button variant="danger" size="sm" onClick={() => onDelete(t)} aria-label={`Delete ${t.title}`}>
                      <Trash2 size={15} aria-hidden /> Delete
                    </Button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const ENERGY: Array<{ value: Energy | 'none'; label: string }> = [
  { value: 'low', label: 'Low' },
  { value: 'steady', label: 'Steady' },
  { value: 'high', label: 'High' },
];

function ReflectionCard({ day, today, tasks }: { day: DayKey; today: DayKey; tasks: Task[] }) {
  const { data, saveReflection } = useData();
  const id = useId();
  const stored = data.reflections[day];
  const r: Reflection = stored ?? { date: day, happy: null, dayRating: null, energy: null, wentWell: '', improve: '', tomorrow: '', updatedAt: '' };
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const update = (patch: Partial<Reflection>) => {
    const now = new Date().toISOString();
    saveReflection({ ...r, ...patch, updatedAt: now });
    setSavedAt(now);
  };
  const future = day > today;
  const mix = QUADRANTS.map((q) => ({ ...q, n: tasks.filter((t) => quadrantOf(t) === q.id).length }));
  const total = tasks.length;

  // Closed while the day is still young; it opens itself in the evening, once something is done, or for past days.
  const [expanded, setExpanded] = useState(() => Boolean(stored) || day < today || new Date().getHours() >= 17 || tasks.some((t) => t.done));
  return (
    <section aria-labelledby="refl-h" className="border-t-2 border-ink pt-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="refl-h" className="min-w-0 flex-1">
          <button type="button" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} className="flex min-h-[48px] w-full items-center gap-2 text-left">
            <ChevronDown size={20} className={cn('shrink-0 transition-transform duration-150', !expanded && '-rotate-90')} aria-hidden />
            <span className="display text-[26px] leading-none">Evening check-in</span>
          </button>
        </h2>
        <p className="text-[13px] text-ink-secondary" aria-live="polite">
          {savedAt ? 'Saved' : stored ? 'Saved automatically' : 'Saves as you go'}
        </p>
      </div>
      {!future && (total > 0 || stored) && (
        <a href={`#/feed?log=${day}`} className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-semibold underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
          <Share2 size={15} aria-hidden /> Post this day’s log
        </a>
      )}
      {!expanded ? null : (
      <>
      {future ? (
        <p className="mt-2 text-[14.5px] text-ink-secondary">Come back at the end of this day to reflect on it.</p>
      ) : (
        <div className="mt-4 flex flex-col gap-5">
          {total > 0 && (
            <div>
              <p className="mb-2 text-[13.5px] font-medium text-ink-secondary">This day’s mix · {total} task{total === 1 ? '' : 's'}</p>
              <div className="flex h-3 overflow-hidden bg-surface-muted" role="img" aria-label={mix.map((m) => `${m.title}: ${m.n}`).join(', ')}>
                {mix.filter((m) => m.n).map((m) => (
                  <span key={m.id} style={{ width: `${(m.n / total) * 100}%`, background: m.color }} />
                ))}
              </div>
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-ink-secondary">
                {mix.filter((m) => m.n).map((m) => (
                  <li key={m.id} className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5" style={{ background: m.color }} aria-hidden />
                    {m.short} {Math.round((m.n / total) * 100)}%
                  </li>
                ))}
              </ul>
            </div>
          )}
          <BinaryChoice label="Did you feel happy with how the day went?" value={r.happy} onChange={(v) => update({ happy: v })} />
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p id={`${id}-rate`} className="mb-1 text-[15px] font-semibold text-ink">
                Rate the day
              </p>
              <Rating label="Rate the day" value={r.dayRating} onChange={(v) => update({ dayRating: v })} showWord />
            </div>
            <div>
              <p className="mb-2 text-[15px] font-semibold text-ink">Energy</p>
              <Segmented
                label="Energy"
                value={(r.energy ?? 'none') as Energy | 'none'}
                options={ENERGY}
                onChange={(v) => update({ energy: r.energy === v ? null : (v as Energy) })}
                className="w-full [&>button]:flex-1"
              />
            </div>
          </div>
          <Note id={`${id}-w`} label="What went well?" value={r.wentWell} placeholder="A win, big or small" onChange={(v) => update({ wentWell: v })} />
          <Note id={`${id}-i`} label="What would you do differently?" value={r.improve} placeholder="One thing to try next time" onChange={(v) => update({ improve: v })} />
          <Note
            id={`${id}-t`}
            label={day === today ? 'Tomorrow’s one important thing' : 'Next day’s one important thing'}
            value={r.tomorrow}
            placeholder="It will greet you on the next day’s log"
            onChange={(v) => update({ tomorrow: v })}
            rows={2}
          />
        </div>
      )}
      </>
      )}
    </section>
  );
}

function Note({ id, label, value, placeholder, onChange, rows = 3 }: { id: string; label: string; value: string; placeholder: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[15px] font-semibold text-ink">
        {label}
      </label>
      <TextArea id={id} value={value} rows={rows} maxLength={NOTE_MAX} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="min-h-[64px]" />
    </div>
  );
}
