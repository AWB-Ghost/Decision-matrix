import { useId } from 'react';
import { cn } from '@/lib/cn';
import { formatDayShort, parseDayKey, weekdayInitial, type DayKey } from '@/lib/dates';
import type { DayPoint } from '@/lib/stats';
import { QUADRANTS, type QuadrantId } from '@/lib/tasks';

/* ------------------------------------------------------------------ Radar */

export function RadarChart({
  axes,
  values,
  compare,
  size = 340,
  className,
}: {
  axes: string[];
  values: number[];
  /** Earlier result, drawn dashed underneath. */
  compare?: number[];
  size?: number;
  className?: string;
}) {
  const W = 400;
  const H = 360;
  const cx = W / 2;
  const cy = H / 2 + 4;
  const R = 118;
  const n = axes.length;
  const angle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const pt = (i: number, v: number) => [cx + Math.cos(angle(i)) * R * (v / 100), cy + Math.sin(angle(i)) * R * (v / 100)] as const;
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, Math.max(v, 3)).join(',')).join(' ');
  const titleId = useId();
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: size }} className={cn('mx-auto block h-auto', className)} role="img" aria-labelledby={titleId}>
      <title id={titleId}>{axes.map((a, i) => `${a}: ${values[i]}`).join(', ')}</title>
      {[25, 50, 75, 100].map((r) => (
        <polygon key={r} points={poly(axes.map(() => r))} fill={r === 100 ? 'var(--color-surface)' : 'none'} stroke="var(--color-line)" strokeWidth={1} />
      ))}
      {axes.map((_, i) => {
        const [x, y] = pt(i, 100);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--color-line)" strokeWidth={1} />;
      })}
      {compare && <polygon points={poly(compare)} fill="none" stroke="var(--color-ink-tertiary)" strokeWidth={1.75} strokeDasharray="5 4" />}
      <polygon points={poly(values)} fill="var(--color-accent)" fillOpacity={0.16} stroke="var(--color-accent)" strokeWidth={2.25} strokeLinejoin="round" className="radar-shape" />
      {values.map((v, i) => {
        const [x, y] = pt(i, Math.max(v, 3));
        return <circle key={i} cx={x} cy={y} r={4.5} fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth={2.25} />;
      })}
      {axes.map((a, i) => {
        const [x, y] = pt(i, 128);
        const c = Math.cos(angle(i));
        const anchor = Math.abs(c) < 0.2 ? 'middle' : c > 0 ? 'start' : 'end';
        return (
          <g key={a}>
            <text x={x} y={y - 2} textAnchor={anchor} fontSize={15} fontWeight={600} fill="var(--color-ink)">
              {a}
            </text>
            <text x={x} y={y + 16} textAnchor={anchor} fontSize={14} fill="var(--color-ink-secondary)" className="tabular">
              {values[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ Daily bars */

export function DailyBars({ points, today }: { points: DayPoint[]; today: DayKey }) {
  const max = Math.max(4, ...points.map((p) => p.total));
  const dense = points.length > 31;
  const labelEvery = points.length <= 7 ? 1 : points.length <= 31 ? 5 : 14;
  return (
    <figure>
      <div className="relative h-[150px]">
        <div aria-hidden className="absolute inset-x-0 top-0 border-t border-dashed border-line" />
        <div aria-hidden className="absolute inset-x-0 top-1/2 border-t border-dashed border-line" />
        <span aria-hidden className="absolute -top-2 right-0 bg-surface pl-1 text-[11px] text-ink-quiet tabular">{max}</span>
        <ol className={cn('absolute inset-0 flex items-end', dense ? 'gap-px' : 'gap-[3px] sm:gap-1.5')} aria-label="Tasks per day">
          {points.map((p) => {
            const label = `${formatDayShort(p.day, today)}: ${p.done} of ${p.total} done`;
            return (
              <li key={p.day} className="group relative flex h-full min-w-0 flex-1 flex-col justify-end" title={label} aria-label={label}>
                <div className="relative w-full overflow-hidden rounded-t-[4px] bg-accent-soft transition-[height] duration-300" style={{ height: `${(p.total / max) * 100}%` }}>
                  <div className="absolute inset-x-0 bottom-0 rounded-t-[4px] bg-accent" style={{ height: p.total ? `${(p.done / p.total) * 100}%` : 0 }} />
                </div>
                {p.day === today && <span aria-hidden className="absolute -bottom-[7px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-accent" />}
              </li>
            );
          })}
        </ol>
      </div>
      <div aria-hidden className="mt-3 flex text-[11px] text-ink-quiet tabular">
        {points.map((p, i) => (
          <span key={p.day} className="min-w-0 flex-1 overflow-visible whitespace-nowrap text-center">
            {points.length <= 7 ? weekdayInitial(p.day) : (points.length - 1 - i) % labelEvery === 0 ? parseDayKey(p.day).getDate() : ''}
          </span>
        ))}
      </div>
      <figcaption className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-ink-secondary">
        <Legend color="var(--color-accent)">Done</Legend>
        <Legend color="var(--color-accent-soft)" border>
          Still open
        </Legend>
      </figcaption>
    </figure>
  );
}

export function Legend({ color, border, children }: { color: string; border?: boolean; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={cn('h-2.5 w-2.5 rounded-[3px]', border && 'border border-[#e7c3ae]')} style={{ background: color }} aria-hidden />
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ Rating line */

export function RatingLine({ points, today }: { points: DayPoint[]; today: DayKey }) {
  const n = points.length;
  const x = (i: number) => (n === 1 ? 50 : (i / (n - 1)) * 100);
  const y = (v: number) => 100 - ((v - 1) / 4) * 100;
  const rated = points.map((p, i) => ({ p, i })).filter(({ p }) => p.dayRating !== null);
  // Break the line where days are missing.
  const segments: Array<Array<{ i: number; v: number }>> = [];
  let cur: Array<{ i: number; v: number }> = [];
  points.forEach((p, i) => {
    if (p.dayRating === null) {
      if (cur.length) segments.push(cur);
      cur = [];
    } else cur.push({ i, v: p.dayRating });
  });
  if (cur.length) segments.push(cur);
  return (
    <figure>
      <div className="flex gap-2">
        <div aria-hidden className="flex h-[130px] flex-col justify-between py-0 text-[11px] leading-none text-ink-quiet tabular">
          <span>5</span>
          <span>3</span>
          <span>1</span>
        </div>
        <div className="relative h-[130px] flex-1">
          {[0, 50, 100].map((t) => (
            <div key={t} aria-hidden className="absolute inset-x-0 border-t border-dashed border-line" style={{ top: `${t}%` }} />
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            {segments
              .filter((s) => s.length > 1)
              .map((s, k) => (
                <polyline key={k} points={s.map(({ i, v }) => `${x(i)},${y(v)}`).join(' ')} fill="none" stroke="var(--color-q-imp)" strokeWidth={2.25} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
              ))}
          </svg>
          <ol aria-label="Day rating">
            {rated.map(({ p, i }) => (
              <li
                key={p.day}
                className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-q-imp bg-surface"
                style={{ left: `${x(i)}%`, top: `${y(p.dayRating!)}%` }}
                title={`${formatDayShort(p.day, today)}: ${p.dayRating} of 5`}
                aria-label={`${formatDayShort(p.day, today)}: rated ${p.dayRating} of 5`}
              />
            ))}
          </ol>
          {rated.length === 0 && <p className="absolute inset-0 flex items-center justify-center text-[13.5px] text-ink-quiet">Rate a day in your reflection to see it here.</p>}
        </div>
      </div>
    </figure>
  );
}

/* ------------------------------------------------------------------ Heatmap */

export function Heatmap({ points, today }: { points: DayPoint[]; today: DayKey }) {
  // Pad the front so columns are whole Monday-first weeks.
  const first = parseDayKey(points[0].day).getDay(); // 0 = Sun
  const lead = (first + 6) % 7;
  const cells: Array<DayPoint | null> = [...Array.from({ length: lead }, () => null), ...points];
  const weeks: Array<Array<DayPoint | null>> = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  const level = (p: DayPoint) => (!p.logged ? 0 : p.done === 0 ? 1 : p.done <= 2 ? 2 : p.done <= 5 ? 3 : 4);
  const shades = ['var(--color-surface-muted)', '#f1d9cb', '#e3ac8e', '#cc7a52', '#a84a22'];
  return (
    <figure>
      <div className="flex gap-1.5">
        <div aria-hidden className="grid grid-rows-7 gap-[3px] text-[10.5px] leading-none text-ink-quiet">
          {['M', '', 'W', '', 'F', '', 'S'].map((d, i) => (
            <span key={i} className="flex h-full items-center">
              {d}
            </span>
          ))}
        </div>
        <ol className="grid min-w-0 flex-1 auto-cols-[minmax(0,22px)] grid-flow-col justify-start gap-[3px]" aria-label="Days logged">
          {weeks.map((w, wi) => (
            <li key={wi} className="grid grid-rows-7 gap-[3px]">
              <ol className="contents">
                {Array.from({ length: 7 }, (_, di) => {
                  const p = w[di];
                  if (!p) return <li key={di} aria-hidden className="aspect-square w-full" />;
                  const label = `${formatDayShort(p.day, today)}: ${p.logged ? `${p.done} done of ${p.total}` : 'not logged'}`;
                  return (
                    <li
                      key={di}
                      className={cn('aspect-square w-full rounded-[4px]', p.day === today && 'ring-2 ring-ink/70 ring-offset-1')}
                      style={{ background: shades[level(p)] }}
                      title={label}
                      aria-label={label}
                    />
                  );
                })}
              </ol>
            </li>
          ))}
        </ol>
      </div>
      <figcaption className="mt-3 flex items-center justify-end gap-1.5 text-[12px] text-ink-quiet">
        Less
        {shades.map((s) => (
          <span key={s} aria-hidden className="h-3 w-3 rounded-[3px]" style={{ background: s }} />
        ))}
        More done
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ Quadrant matrix */

export function QuadrantMatrix({ counts }: { counts: Record<QuadrantId, number> }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const max = Math.max(1, ...Object.values(counts));
  const q = Object.fromEntries(QUADRANTS.map((x) => [x.id, x])) as Record<QuadrantId, (typeof QUADRANTS)[number]>;
  const Cell = ({ id }: { id: QuadrantId }) => {
    const c = counts[id];
    const pct = total ? Math.round((c / total) * 100) : 0;
    return (
      <div className="relative flex min-h-[104px] flex-col justify-between overflow-hidden rounded-[12px] p-3" style={{ background: q[id].soft }}>
        <div aria-hidden className="absolute inset-x-0 bottom-0 transition-[height] duration-500" style={{ height: `${(c / max) * 62}%`, background: q[id].color, opacity: 0.16 }} />
        <p className="relative flex items-center gap-1.5 text-[12.5px] font-semibold leading-tight text-ink">
          <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: q[id].color }} />
          {q[id].title}
        </p>
        <p className="relative mt-2 flex items-baseline gap-1.5">
          <span className="text-[26px] font-semibold leading-none tracking-[-0.02em] text-ink tabular">{pct}%</span>
          <span className="text-[12.5px] text-ink-secondary tabular">
            {c} task{c === 1 ? '' : 's'}
          </span>
        </p>
      </div>
    );
  };
  return (
    <figure aria-label={`Urgent and important mix: ${QUADRANTS.map((x) => `${x.title} ${counts[x.id]}`).join(', ')}`}>
      <div className="grid grid-cols-[18px_1fr_1fr] grid-rows-[auto_1fr_1fr] gap-1.5">
        <span />
        <span className="text-center text-[11.5px] font-semibold uppercase tracking-[0.06em] text-ink-quiet">Urgent</span>
        <span className="text-center text-[11.5px] font-semibold uppercase tracking-[0.06em] text-ink-quiet">Not urgent</span>
        <span className="flex items-center justify-center text-[11.5px] font-semibold uppercase tracking-[0.06em] text-ink-quiet [writing-mode:vertical-rl] rotate-180">Important</span>
        <Cell id="both" />
        <Cell id="important" />
        <span className="flex items-center justify-center text-[11.5px] font-semibold uppercase tracking-[0.06em] text-ink-quiet [writing-mode:vertical-rl] rotate-180">Not important</span>
        <Cell id="urgent" />
        <Cell id="neither" />
      </div>
    </figure>
  );
}

/* ------------------------------------------------------------------ Improvement loop diagram */

export const LOOP_STEPS = [
  { id: 'assess', title: 'Assess', detail: 'See your six skills' },
  { id: 'plan', title: 'Plan', detail: 'Pick one area to grow' },
  { id: 'log', title: 'Log', detail: 'Decide & rate each task' },
  { id: 'reflect', title: 'Reflect', detail: 'How did the day go?' },
  { id: 'review', title: 'Review', detail: 'Spot your patterns' },
] as const;
export type LoopStep = (typeof LOOP_STEPS)[number]['id'];

export function ImprovementLoop({ active, className }: { active?: LoopStep; className?: string }) {
  const W = 420;
  const H = 380;
  const cx = W / 2;
  const cy = H / 2 + 6;
  const R = 128;
  const n = LOOP_STEPS.length;
  const a = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const p = (i: number, r = R) => [cx + Math.cos(a(i)) * r, cy + Math.sin(a(i)) * r] as const;
  const titleId = useId();
  const arc = (i: number) => {
    const gap = 0.33;
    const s = a(i) + gap;
    const e = a(i + 1) - gap;
    return `M ${cx + Math.cos(s) * R} ${cy + Math.sin(s) * R} A ${R} ${R} 0 0 1 ${cx + Math.cos(e) * R} ${cy + Math.sin(e) * R}`;
  };
  const markerId = `${titleId}-arrow`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxWidth: 420 }} className={cn('mx-auto block h-auto', className)} role="img" aria-labelledby={titleId}>
      <title id={titleId}>Improvement loop: {LOOP_STEPS.map((s) => s.title).join(', then ')}, then back to Assess.</title>
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--color-line-strong)" />
        </marker>
      </defs>
      {LOOP_STEPS.map((_, i) => (
        <path key={i} d={arc(i)} fill="none" stroke="var(--color-line-strong)" strokeWidth={2} markerEnd={`url(#${markerId})`} />
      ))}
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize={15} fontWeight={600} fill="var(--color-ink)">
        Feel more in
      </text>
      <text x={cx} y={cy + 14} textAnchor="middle" fontSize={15} fontWeight={600} fill="var(--color-ink)">
        control of time
      </text>
      {LOOP_STEPS.map((s, i) => {
        const [x, y] = p(i);
        const on = s.id === active;
        return (
          <g key={s.id}>
            <circle cx={x} cy={y} r={34} fill={on ? 'var(--color-accent)' : 'var(--color-surface)'} stroke={on ? 'var(--color-accent)' : 'var(--color-line-strong)'} strokeWidth={1.5} />
            <text x={x} y={y - 2} textAnchor="middle" fontSize={14.5} fontWeight={700} fill={on ? '#fff' : 'var(--color-ink)'}>
              {s.title}
            </text>
            <text x={x} y={y + 15} textAnchor="middle" fontSize={11.5} fontWeight={600} fill={on ? '#f3dccf' : 'var(--color-ink-tertiary)'}>
              {i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ Score ring */

export function ScoreRing({ value, size = 120, label }: { value: number; size?: number; label?: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={`${label ?? 'Score'}: ${value} out of 100`}>
      <circle cx={60} cy={60} r={r} fill="none" stroke="var(--color-surface-muted)" strokeWidth={10} />
      <circle
        cx={60}
        cy={60}
        r={r}
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth={10}
        strokeLinecap="round"
        strokeDasharray={`${(value / 100) * c} ${c}`}
        transform="rotate(-90 60 60)"
        className="score-ring"
        style={{ ['--ring-c' as string]: c }}
      />
      <text x={60} y={60} textAnchor="middle" dominantBaseline="central" fontSize={30} fontWeight={700} fill="var(--color-ink)" className="tabular">
        {value}
      </text>
    </svg>
  );
}

/** Horizontal 0–100 bar with optional earlier marker. */
export function ScoreBar({ value, previous, color = 'var(--color-accent)' }: { value: number; previous?: number; color?: string }) {
  return (
    <div className="relative h-2 rounded-full bg-surface-muted" aria-hidden>
      <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.max(value, 2)}%`, background: color }} />
      {previous !== undefined && <span className="absolute -top-1 h-4 w-0.5 rounded-full bg-ink-tertiary" style={{ left: `calc(${previous}% - 1px)` }} />}
    </div>
  );
}
