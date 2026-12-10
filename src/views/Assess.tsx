import { PageHero, glass } from '@/components/PageHero';
import { IMG } from '@/assets/images';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, RotateCcw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui';
import { ImprovementLoop, RadarChart, ScoreBar, ScoreRing } from '@/components/charts';
import { TipCard } from '@/components/Coach';
import { useToast } from '@/components/Toast';
import { cn } from '@/lib/cn';
import { formatDayShort } from '@/lib/dates';
import { DIMENSIONS, QUESTIONS, focusAreas, levelFor, scoreAnswers, strongest, type AssessmentResult } from '@/lib/assessment';
import { tipsFor } from '@/lib/tips';
import { useData } from '@/state';

export function AssessView() {
  const { data } = useData();
  const [mode, setMode] = useState<'overview' | 'quiz'>('overview');
  if (mode === 'quiz') return <Quiz onExit={() => setMode('overview')} />;
  return data.assessments.length ? <Results onRetake={() => setMode('quiz')} /> : <Intro onStart={() => setMode('quiz')} />;
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <>
      <PageHero image={IMG.trail} alt="A walker on a winding trail through golden hills at sunrise" position="center 70%" eyebrow="Self-assessment" title="How do you handle your time?" />
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="max-w-[58ch] text-[16px] leading-relaxed text-ink-secondary">
            18 multiple-choice questions, about three minutes. You’ll get a map of six skills, your strongest one, and a short plan for the two areas where you can grow most. Retake it every few weeks
            to see your progress.
          </p>
          <ul className="mt-6 grid gap-2 sm:grid-cols-2">
            {DIMENSIONS.map((d) => (
              <li key={d.id} className="card p-3.5">
                <p className="text-[15px] font-semibold text-ink">{d.title}</p>
                <p className="mt-0.5 text-[13.5px] leading-snug text-ink-secondary">{d.blurb}</p>
              </li>
            ))}
          </ul>
          <Button variant="primary" size="lg" className="mt-6 min-w-[220px]" onClick={onStart}>
            Start the assessment <ArrowRight size={18} aria-hidden />
          </Button>
          <p className="mt-3 text-[13px] text-ink-quiet">Answer for how things usually are, not how you’d like them to be. Your answers stay in this browser.</p>
        </div>
        <div className="card p-5">
          <h2 className="text-[17px] font-semibold">How you’ll improve</h2>
          <p className="mt-1 text-[14px] text-ink-secondary">The assessment is the first step of a loop you repeat.</p>
          <ImprovementLoop active="assess" className="mt-3" />
        </div>
      </div>
    </>
  );
}

function Quiz({ onExit }: { onExit: () => void }) {
  const { addAssessment } = useData();
  const toast = useToast();
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const headRef = useRef<HTMLHeadingElement>(null);
  const advance = useRef<number | null>(null);
  const q = QUESTIONS[i];
  const dim = DIMENSIONS.find((d) => d.id === q.dimension)!;
  const chosen = answers[q.id];
  const last = i === QUESTIONS.length - 1;
  const answered = Object.keys(answers).length;

  useEffect(() => {
    headRef.current?.focus({ preventScroll: true });
    return () => {
      if (advance.current) window.clearTimeout(advance.current);
    };
  }, [i]);

  function choose(idx: number) {
    setAnswers((a) => ({ ...a, [q.id]: idx }));
    if (!last) {
      if (advance.current) window.clearTimeout(advance.current);
      advance.current = window.setTimeout(() => setI((n) => Math.min(n + 1, QUESTIONS.length - 1)), 320);
    }
  }

  function finish() {
    const scored = scoreAnswers(answers);
    if (!scored) {
      const missing = QUESTIONS.findIndex((x) => answers[x.id] === undefined);
      setI(missing);
      return;
    }
    const result: AssessmentResult = {
      id: crypto.randomUUID(),
      takenAt: new Date().toISOString(),
      answers,
      ...scored,
    };
    addAssessment(result);
    toast({ message: 'Assessment saved' });
    onExit();
    window.scrollTo({ top: 0 });
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
    const next = chosen === undefined ? 0 : (chosen + dir + q.options.length) % q.options.length;
    setAnswers((a) => ({ ...a, [q.id]: next }));
    (e.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-opt="${next}"]`)?.focus();
  };

  return (
    <div className="mx-auto max-w-[680px]">
      <div className="flex items-center justify-between gap-3">
        <button type="button" onClick={onExit} className="min-h-[44px] rounded-lg px-1 text-[14.5px] font-semibold text-ink-secondary hover:text-ink">
          Cancel
        </button>
        <p className="text-[13.5px] font-medium text-ink-secondary tabular" aria-live="polite">
          Question {i + 1} of {QUESTIONS.length}
        </p>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-muted" role="progressbar" aria-label="Progress" aria-valuemin={0} aria-valuemax={QUESTIONS.length} aria-valuenow={answered}>
        <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${(answered / QUESTIONS.length) * 100}%` }} />
      </div>
      <div key={q.id} className="anim-fade-up mt-8">
        <p className="eyebrow">{dim.title}</p>
        <h1 ref={headRef} tabIndex={-1} id="q-text" className="mt-2 text-[22px] font-semibold leading-snug tracking-[-0.015em] text-ink outline-none md:text-[26px]">
          {q.text}
        </h1>
        <div role="radiogroup" aria-labelledby="q-text" onKeyDown={onKey} className="mt-6 flex flex-col gap-2.5">
          {q.options.map((o, idx) => {
            const on = chosen === idx;
            return (
              <button
                key={o.label}
                type="button"
                role="radio"
                aria-checked={on}
                data-opt={idx}
                tabIndex={chosen === undefined ? (idx === 0 ? 0 : -1) : on ? 0 : -1}
                onClick={() => choose(idx)}
                className={cn(
                  'flex min-h-[58px] items-center gap-3.5 rounded-[14px] border bg-surface px-4 py-3 text-left text-[15.5px] font-medium transition-[border-color,background-color,box-shadow] duration-150',
                  on ? 'border-accent bg-accent-soft text-ink shadow-[0_0_0_1px_var(--color-accent)]' : 'border-line text-ink hover:border-line-strong hover:bg-surface-muted',
                )}
              >
                <span
                  className={cn(
                    'flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border-[1.5px] text-[12.5px] font-bold',
                    on ? 'border-accent bg-accent text-white' : 'border-line-strong text-ink-secondary',
                  )}
                >
                  {on ? <Check size={14} strokeWidth={3} aria-hidden /> : String.fromCharCode(65 + idx)}
                </span>
                {o.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-8 flex items-center justify-between gap-3">
        <Button variant="secondary" onClick={() => setI((n) => Math.max(0, n - 1))} disabled={i === 0}>
          <ArrowLeft size={17} aria-hidden /> Back
        </Button>
        {last ? (
          <Button variant="primary" size="lg" onClick={finish} disabled={chosen === undefined}>
            See my results
          </Button>
        ) : (
          <Button variant="primary" onClick={() => setI((n) => n + 1)} disabled={chosen === undefined}>
            Next <ArrowRight size={17} aria-hidden />
          </Button>
        )}
      </div>
    </div>
  );
}

function Results({ onRetake }: { onRetake: () => void }) {
  const { data, today, removeAssessment, addAssessment } = useData();
  const toast = useToast();
  const latest = data.assessments.at(-1)!;
  const prev = data.assessments.at(-2);
  const level = levelFor(latest.overall);
  const focus = focusAreas(latest.scores);
  const best = strongest(latest.scores);
  const tips = tipsFor(
    focus.map((d) => d.id),
    4,
  );
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHero
          className="w-full"
          image={IMG.trail}
          alt="A walker on a winding trail through golden hills at sunrise"
          position="center 70%"
          eyebrow={`Self-assessment · ${formatDayShort(latest.takenAt.slice(0, 10), today)}`}
          title="Your time skills"
          aside={
            <button type="button" onClick={onRetake} className={cn('inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 text-[15px] font-semibold', glass)}>
              <RotateCcw size={16} aria-hidden /> Retake
            </button>
          }
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.1fr]">
        <section className="card p-5" aria-label="Skill map">
          <div className="flex items-center gap-4">
            <ScoreRing value={latest.overall} size={104} label="Overall score" />
            <div>
              <p className="text-[13px] font-medium text-ink-secondary">Overall</p>
              <p className="text-[22px] font-semibold tracking-[-0.02em] text-ink">{level.label}</p>
              <p className="text-[14px] text-ink-secondary">{level.note}</p>
              {prev && (
                <p className={cn('mt-1 text-[13.5px] font-semibold tabular', latest.overall >= prev.overall ? 'text-success-ink' : 'text-warning')}>
                  {latest.overall - prev.overall >= 0 ? '▲ +' : '▼ '}
                  {latest.overall - prev.overall} since {formatDayShort(prev.takenAt.slice(0, 10), today).toLowerCase()}
                </p>
              )}
            </div>
          </div>
          <RadarChart
            axes={DIMENSIONS.map((d) => d.short)}
            values={DIMENSIONS.map((d) => latest.scores[d.id])}
            compare={prev ? DIMENSIONS.map((d) => prev.scores[d.id]) : undefined}
            className="mt-2"
          />
          {prev && (
            <p className="flex items-center justify-center gap-4 text-[12.5px] text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-5 bg-accent" aria-hidden /> Now
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0 w-5 border-t-2 border-dashed border-ink-tertiary" aria-hidden /> Last time
              </span>
            </p>
          )}
        </section>

        <section className="card p-5" aria-labelledby="skills-h">
          <h2 id="skills-h" className="text-[17px] font-semibold">
            Six skills
          </h2>
          <ul className="mt-4 flex flex-col gap-4">
            {DIMENSIONS.map((d) => {
              const v = latest.scores[d.id];
              const delta = prev ? v - prev.scores[d.id] : null;
              return (
                <li key={d.id}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <span className="text-[15px] font-semibold text-ink">
                      {d.title}
                      {d.id === best.id && <span className="ml-2 rounded-full bg-success-soft px-2 py-0.5 text-[11.5px] font-semibold text-success-ink">Strongest</span>}
                      {focus.some((f) => f.id === d.id) && <span className="ml-2 rounded-full bg-accent-soft px-2 py-0.5 text-[11.5px] font-semibold text-accent-strong">Focus</span>}
                    </span>
                    <span className="shrink-0 text-[14px] font-semibold text-ink tabular">
                      {v}
                      {delta !== null && delta !== 0 && <span className={cn('ml-1.5 text-[12px]', delta > 0 ? 'text-success-ink' : 'text-warning')}>{delta > 0 ? `+${delta}` : delta}</span>}
                    </span>
                  </div>
                  <ScoreBar value={v} previous={prev?.scores[d.id]} />
                  <p className="mt-1 text-[12.5px] text-ink-quiet">{levelFor(v).label}</p>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section className="mt-8" aria-labelledby="plan-h">
        <h2 id="plan-h" className="text-[22px] font-semibold tracking-[-0.02em]">
          Your growth plan
        </h2>
        <p className="mt-1 max-w-[62ch] text-[15px] text-ink-secondary">
          Start with your two lowest skills. Pick one practice, try it for ten days, log as you go — then retake the assessment and compare.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {focus.map((d, n) => (
            <article key={d.id} className="card p-5">
              <p className="eyebrow">Focus {n + 1}</p>
              <h3 className="mt-1 text-[18px] font-semibold text-ink">{d.title}</h3>
              <p className="mt-1 text-[14px] text-ink-secondary">{d.blurb}</p>
              <ol className="mt-4 flex flex-col gap-3">
                {d.practices.map((p, k) => (
                  <li key={p.title} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[12.5px] font-bold text-accent-strong" aria-hidden>
                      {k + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold text-ink">{p.title}</span>
                      <span className="block text-[14px] leading-relaxed text-ink-secondary">{p.detail}</span>
                      {p.link && (
                        <a href={`#/${p.link}`} className="mt-1 inline-flex min-h-[32px] items-center gap-1 text-[13.5px] font-semibold text-accent hover:underline">
                          Open {p.link === 'today' ? 'Today' : p.link === 'dashboard' ? 'Dashboard' : 'Guide'} <ArrowRight size={14} aria-hidden />
                        </a>
                      )}
                    </span>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
        {tips.length > 0 && (
          <>
            <h3 className="mt-8 text-[17px] font-semibold">Techniques to try</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {tips.map((t) => (
                <TipCard key={t.id} tip={t} />
              ))}
            </div>
          </>
        )}
      </section>

      <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_1fr]">
        <section className="card p-5" aria-labelledby="loop-h">
          <h2 id="loop-h" className="text-[17px] font-semibold">
            Your improvement loop
          </h2>
          <p className="mt-1 text-[14px] text-ink-secondary">You’ve assessed. Next: plan one practice, then log and reflect each day.</p>
          <ImprovementLoop active="plan" className="mt-3" />
        </section>
        <section className="card p-5" aria-labelledby="hist-h">
          <h2 id="hist-h" className="text-[17px] font-semibold">
            History
          </h2>
          <ul className="mt-3 divide-y divide-line">
            {[...data.assessments].reverse().map((a, k, arr) => {
              const before = arr[k + 1];
              return (
                <li key={a.id} className="flex items-center gap-3 py-2.5">
                  <span className="w-[92px] shrink-0 text-[14px] text-ink-secondary">{formatDayShort(a.takenAt.slice(0, 10), today)}</span>
                  <span className="min-w-0 flex-1">
                    <ScoreBar value={a.overall} />
                  </span>
                  <span className="w-[64px] shrink-0 text-right text-[14px] font-semibold text-ink tabular">
                    {a.overall}
                    {before && (
                      <span className={cn('ml-1 text-[12px]', a.overall >= before.overall ? 'text-success-ink' : 'text-warning')}>
                        {a.overall - before.overall >= 0 ? `+${a.overall - before.overall}` : a.overall - before.overall}
                      </span>
                    )}
                  </span>
                  <button
                    type="button"
                    aria-label={`Delete result from ${formatDayShort(a.takenAt.slice(0, 10), today)}`}
                    onClick={() => {
                      removeAssessment(a.id);
                      toast({
                        message: 'Result deleted',
                        tone: 'info',
                        action: {
                          label: 'Undo',
                          onClick: () => addAssessment(a),
                        },
                      });
                    }}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink-quiet hover:bg-surface-muted hover:text-danger"
                  >
                    <Trash2 size={16} aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
