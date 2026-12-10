import { useMemo, useState } from 'react';
import { ArrowRight, Flame, Smile, Star, Target, Trophy, CalendarDays, MessageSquareText } from 'lucide-react';
import { Segmented } from '@/components/ui';
import { DailyBars, Heatmap, QuadrantMatrix, RadarChart, RatingLine, ScoreRing } from '@/components/charts';
import { DIMENSIONS, levelFor } from '@/lib/assessment';
import { formatDayShort } from '@/lib/dates';
import { currentRun, happyPattern, longestRun, series, summarize } from '@/lib/stats';
import { useData } from '@/state';
import { CoachPanel } from '@/components/Coach';

type Range = '7' | '30' | '90';

export function DashboardView() {
  const { data, today } = useData();
  const [range, setRange] = useState<Range>('30');
  const n = Number(range);
  const points = useMemo(() => series(data, today, n), [data, today, n]);
  const heat = useMemo(() => series(data, today, 7 * 15), [data, today]);
  const s = summarize(points);
  const run = currentRun(data, today);
  const best = longestRun(data);
  const pattern = happyPattern(series(data, today, 90));
  const latest = data.assessments.at(-1);
  const prev = data.assessments.at(-2);
  const posts = data.posts.filter((p) => p.date >= points[0].day).length;
  const empty = data.tasks.length === 0 && Object.keys(data.reflections).length === 0;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your record</p>
          <h1 className="mt-1.5 text-[30px] font-semibold leading-[1.1] tracking-[-0.025em] md:text-[38px]">Dashboard</h1>
          <p className="mt-1 text-[15px] text-ink-secondary">How your days have gone — a mirror, not a scorecard.</p>
        </div>
        <Segmented
          label="Time range"
          value={range}
          onChange={setRange}
          options={[
            { value: '7', label: '7 days' },
            { value: '30', label: '30 days' },
            { value: '90', label: '90 days' },
          ]}
        />
      </div>

      {empty && (
        <div className="card mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="text-[16px] font-semibold">Your dashboard fills in as you log.</p>
            <p className="mt-1 max-w-[56ch] text-[14.5px] text-ink-secondary">Add a few tasks on Today, tick them off, rate them, and answer the evening reflection. The course suggests 10 days before looking for patterns.</p>
          </div>
          <a href="#/today" className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-4 text-[15px] font-semibold text-white hover:bg-accent-strong">
            Go to Today <ArrowRight size={16} aria-hidden />
          </a>
        </div>
      )}

      <dl className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        <Kpi icon={CalendarDays} label="Days logged" value={`${s.daysLogged}`} sub={`of ${s.days}`} />
        <Kpi icon={Target} label="Tasks done" value={`${s.tasksDone}`} sub={s.completion !== null ? `${Math.round(s.completion * 100)}% of ${s.tasksTotal}` : 'none logged'} />
        <Kpi icon={Star} label="Task rating" value={s.avgTaskRating ? s.avgTaskRating.toFixed(1) : '–'} sub="average, of 5" />
        <Kpi icon={Smile} label="Happy days" value={`${s.happyDays}`} sub={s.reflected ? `of ${s.reflected} reflected` : 'no reflections yet'} />
        <Kpi icon={Flame} label="Current run" value={`${run}`} sub={`day${run === 1 ? '' : 's'} logged in a row`} />
        <Kpi icon={Trophy} label="Longest run" value={`${best}`} sub={`${posts} post${posts === 1 ? '' : 's'} this range`} />
      </dl>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <Panel title="Tasks per day" note={`Last ${n} days`}>
          <DailyBars points={points} today={today} />
        </Panel>
        <Panel title="Day rating" note="From your evening reflection">
          <RatingLine points={points} today={today} />
          <p className="mt-3 text-[13.5px] text-ink-secondary">
            {s.avgDayRating ? (
              <>
                Average <strong className="text-ink tabular">{s.avgDayRating.toFixed(1)}</strong> of 5 across {points.filter((p) => p.dayRating !== null).length} rated days.
              </>
            ) : (
              'No rated days in this range yet.'
            )}
          </p>
        </Panel>
        <Panel title="Where your tasks fell" note="Urgent × important, all logged tasks">
          <QuadrantMatrix counts={s.quadrants} />
          <p className="mt-3 text-[13.5px] leading-relaxed text-ink-secondary">
            {s.importantShare !== null
              ? `${Math.round(s.importantShare * 100)}% of your tasks were important but not urgent — the quadrant that builds over time and is easiest to skip.`
              : 'Log tasks to see your mix of the four quadrants.'}
          </p>
        </Panel>
        <Panel title="Happy days vs. the rest" note="The course’s 10-day exercise">
          {pattern ? (
            <div className="flex flex-col gap-4">
              <Compare label="Important, not urgent" a={pattern.happyImportant} b={pattern.otherImportant} color="var(--color-q-imp)" />
              <Compare label="Urgent (any)" a={pattern.happyUrgent} b={pattern.otherUrgent} color="var(--color-q-urg)" />
              <p className="text-[13px] leading-relaxed text-ink-quiet">
                Based on {pattern.happyDays} happy and {pattern.otherDays} other days with tasks. A clue about what suits you — never a target.
              </p>
            </div>
          ) : (
            <p className="text-[14.5px] leading-relaxed text-ink-secondary">
              Answer “Did you feel happy with how the day went?” on days you log tasks. Once you have at least three happy and three other days, this compares your mix on each.
            </p>
          )}
        </Panel>
      </div>

      <Panel title="Your record" note="Last 15 weeks" className="mt-5">
        <Heatmap points={heat} today={today} />
      </Panel>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Panel title="Self-assessment" note={latest ? `Last taken ${formatDayShort(latest.takenAt.slice(0, 10), today).toLowerCase()}` : 'Not taken yet'}>
          {latest ? (
            <div className="grid items-center gap-4 sm:grid-cols-[auto_1fr]">
              <div className="flex flex-col items-center gap-1">
                <ScoreRing value={latest.overall} size={110} label="Overall score" />
                <p className="text-[13.5px] font-semibold text-ink">{levelFor(latest.overall).label}</p>
                {prev && (
                  <p className="text-[12.5px] text-ink-secondary tabular">
                    {latest.overall - prev.overall >= 0 ? '+' : ''}
                    {latest.overall - prev.overall} since last time
                  </p>
                )}
              </div>
              <RadarChart axes={DIMENSIONS.map((d) => d.short)} values={DIMENSIONS.map((d) => latest.scores[d.id])} compare={prev ? DIMENSIONS.map((d) => prev.scores[d.id]) : undefined} size={300} />
            </div>
          ) : (
            <div>
              <p className="text-[14.5px] leading-relaxed text-ink-secondary">18 quick questions map six time-management skills and suggest where to grow first.</p>
              <a href="#/assess" className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-accent px-4 text-[15px] font-semibold text-white hover:bg-accent-strong">
                Take the assessment <ArrowRight size={16} aria-hidden />
              </a>
            </div>
          )}
        </Panel>
        <Panel title="Reflections" note="Most recent">
          <RecentReflections />
        </Panel>
      </div>

      <div className="mt-10">
        <CoachPanel title="How to improve next" />
      </div>
    </div>
  );
}

function Kpi({ icon: Icon, label, value, sub }: { icon: typeof Star; label: string; value: string; sub: string }) {
  return (
    <div className="card px-4 py-3.5">
      <dt className="flex items-center gap-1.5 text-[12.5px] font-medium text-ink-secondary">
        <Icon size={14} aria-hidden className="text-accent" />
        {label}
      </dt>
      <dd className="mt-1">
        <span className="block text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink tabular">{value}</span>
        <span className="block truncate text-[12.5px] text-ink-quiet">{sub}</span>
      </dd>
    </div>
  );
}

function Panel({ title, note, children, className }: { title: string; note?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`card min-w-0 p-4 md:p-5 ${className ?? ''}`} aria-label={title}>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <h2 className="text-[17px] font-semibold tracking-[-0.01em]">{title}</h2>
        {note && <p className="text-[12.5px] text-ink-quiet">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function Compare({ label, a, b, color }: { label: string; a: number; b: number; color: string }) {
  const row = (name: string, v: number, strong: boolean) => (
    <div className="grid grid-cols-[92px_1fr_40px] items-center gap-2 text-[13px]">
      <span className="text-ink-secondary">{name}</span>
      <span className="h-2.5 overflow-hidden rounded-full bg-surface-muted">
        <span className="block h-full rounded-full" style={{ width: `${Math.max(v * 100, 2)}%`, background: color, opacity: strong ? 1 : 0.45 }} />
      </span>
      <span className="text-right font-semibold text-ink tabular">{Math.round(v * 100)}%</span>
    </div>
  );
  return (
    <div>
      <p className="mb-1.5 text-[14px] font-semibold text-ink">{label}</p>
      <div className="flex flex-col gap-1.5">
        {row('Happy days', a, true)}
        {row('Other days', b, false)}
      </div>
    </div>
  );
}

function RecentReflections() {
  const { data, today } = useData();
  const list = Object.values(data.reflections)
    .filter((r) => r.wentWell.trim() || r.improve.trim() || r.dayRating !== null || r.happy !== null)
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 4);
  if (!list.length) return <p className="text-[14.5px] text-ink-secondary">Your evening notes will collect here.</p>;
  return (
    <ul className="flex flex-col divide-y divide-line">
      {list.map((r) => (
        <li key={r.date} className="py-2.5 first:pt-0 last:pb-0">
          <div className="flex items-center justify-between gap-2 text-[13px]">
            <span className="font-semibold text-ink">{formatDayShort(r.date, today)}</span>
            <span className="flex items-center gap-2 text-ink-secondary">
              {r.happy !== null && <span>{r.happy ? 'Happy' : 'Not happy'}</span>}
              {r.dayRating !== null && (
                <span className="inline-flex items-center gap-0.5 tabular">
                  <Star size={12} className="fill-[#f2b233] text-[#e0a21f]" aria-hidden />
                  {r.dayRating}
                </span>
              )}
            </span>
          </div>
          {(r.wentWell || r.improve) && (
            <p className="mt-1 flex gap-1.5 text-[13.5px] leading-snug text-ink-secondary">
              <MessageSquareText size={14} className="mt-0.5 shrink-0 text-ink-quiet" aria-hidden />
              <span className="line-clamp-2">{r.wentWell || r.improve}</span>
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
