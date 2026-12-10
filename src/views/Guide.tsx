import { ViewHeader } from '@/components/ViewHeader';
import { useRef, useState } from 'react';
import { Download, Plus, Trash2, Upload } from 'lucide-react';
import { Button, Chip, Notice } from '@/components/ui';
import { ImprovementLoop, LOOP_STEPS } from '@/components/charts';
import { useToast } from '@/components/Toast';
import { DIMENSIONS } from '@/lib/assessment';
import { dayKey } from '@/lib/dates';
import { parseData, serializeData } from '@/lib/store';
import { TIPS } from '@/lib/tips';
import { getTriageRecommendation } from '@/lib/triage';
import { useData } from '@/state';

export function GuideView() {
  return (
    <div>
      <ViewHeader title="How Triage works" subtitle="The decision rule, the improvement loop, a library of techniques, and your data." />
      <nav aria-label="On this page" className="mt-4 flex flex-wrap gap-x-6 text-[14.5px] font-semibold">
        {[
          ['#how', 'How it decides'],
          ['#loop', 'The loop'],
          ['#techniques', 'Techniques'],
          ['#data', 'Your data'],
        ].map(([href, label]) => (
          <a key={href} href={href} onClick={(e) => { e.preventDefault(); document.querySelector(href)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="inline-flex min-h-[44px] items-center underline decoration-line-strong decoration-1 underline-offset-4 hover:decoration-accent hover:decoration-2">
            {label}
          </a>
        ))}
      </nav>
      <HowItDecides />
      <Loop />
      <Techniques />
      <YourData />
      <footer className="mt-14 max-w-[80ch] border-t border-ink pt-5 text-[13.5px] leading-relaxed text-ink-secondary">
        <p>Everything is saved in this browser only — no account, nothing sent anywhere. Clearing this site’s data removes it, and other devices won’t see it.</p>
        <p className="mt-1">Decision rule from the course “Take Charge of Your Time”, Module 1. Techniques are adapted in our own words from the owner’s study notes on discipline, habits and procrastination.</p>
      </footer>
    </div>
  );
}

function HowItDecides() {
  const rows: Array<[boolean, boolean, boolean]> = [
    [true, true, false],
    [true, true, true],
    [false, true, false],
    [false, true, true],
    [true, false, false],
    [true, false, true],
    [false, false, false],
    [false, false, true],
  ];
  const yn = (b: boolean) => (b ? 'Yes' : 'No');
  return (
    <section id="how" aria-labelledby="how-h" className="mt-10 scroll-mt-24 border-t-2 border-ink pt-4">
      <h2 id="how-h" className="display text-[32px] leading-none">
        How it decides
      </h2>
      <p className="mt-2 max-w-[66ch] text-[15px] leading-relaxed text-ink-secondary">
        The classic urgent/important matrix gets a third question: <strong className="text-ink">how long will it take?</strong> Five minutes or less counts as short. The definitions are yours — <em>urgent</em> means it has to happen now or soon; <em>important</em> means it matters to you, whatever anyone else thinks.
      </p>
      <div className="mt-5 overflow-x-auto border-y border-ink" tabIndex={0} role="region" aria-label="The eight cases (scrolls sideways on small screens)">
        <table className="w-full min-w-[560px] border-collapse text-[14px]">
          <caption className="sr-only">The eight cases</caption>
          <thead>
            <tr className="border-b border-ink text-left text-[13px] font-semibold text-ink">
              <th scope="col" className="py-3 pl-1 pr-4">Urgent</th>
              <th scope="col" className="px-2 py-3">Important</th>
              <th scope="col" className="px-2 py-3">&gt; 5 min</th>
              <th scope="col" className="px-4 py-3">What to do</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([u, i, l]) => {
              const r = getTriageRecommendation({ urgent: u, important: i, moreThanFive: l });
              return (
                <tr key={`${u}${i}${l}`} className="border-b border-line align-top last:border-b-0">
                  <td className="py-3 pl-1 pr-4 tabular">{yn(u)}</td>
                  <td className="px-2 py-3 tabular">{yn(i)}</td>
                  <td className="px-2 py-3 tabular">{yn(l)}</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-ink">{r.action}</span>
                    <span className="block text-[13px] text-ink-secondary">{r.courseExample}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 max-w-[66ch] text-[14px] leading-relaxed text-ink-secondary">
        <strong className="text-ink">Urgent, not important, more than 5 minutes</strong> depends on one more question: if it happens regularly, reserve a repeatable buffer for it, sized from your own experience; if it’s occasional, handle it once the important work has had its time.
      </p>
    </section>
  );
}

function Loop() {
  return (
    <section id="loop" aria-labelledby="loop-h" className="mt-14 grid scroll-mt-24 items-center gap-6 border-t-2 border-ink pt-4 lg:grid-cols-[1fr_1fr]">
      <div>
        <h2 id="loop-h" className="display text-[32px] leading-none">
          The improvement loop
        </h2>
        <p className="mt-2 max-w-[56ch] text-[15px] leading-relaxed text-ink-secondary">The goal isn’t compulsory productivity — it’s feeling more in control of your time. Measure first, then allocate deliberately.</p>
        <ol className="mt-4 flex flex-col gap-2.5">
          {LOOP_STEPS.map((s, i) => (
            <li key={s.id} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-ink text-[13px] font-bold text-white tabular" aria-hidden>
                {i + 1}
              </span>
              <span>
                <span className="font-semibold text-ink">{s.title}</span> <span className="text-ink-secondary">— {s.detail}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div>
        <ImprovementLoop />
      </div>
    </section>
  );
}

function Techniques() {
  const [onlyProcrastination, setOnly] = useState(false);
  const list = TIPS.filter((t) => !onlyProcrastination || t.tags.includes('procrastination'));
  return (
    <section id="techniques" aria-labelledby="tech-h" className="mt-14 scroll-mt-24 border-t-2 border-ink pt-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="tech-h" className="display text-[32px] leading-none">
            Discipline techniques
          </h2>
          <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-ink-secondary">
            {TIPS.length} practical techniques, grouped by skill, each with something small to try today. Open one to read why it works. Today and the Dashboard also pick a few for you.
          </p>
        </div>
        <Chip selected={onlyProcrastination} onClick={() => setOnly(!onlyProcrastination)}>
          Anti-procrastination only
        </Chip>
      </div>
      <div className="mt-6 grid gap-x-10 gap-y-10 lg:grid-cols-2">
        {DIMENSIONS.map((d) => {
          const items = list.filter((t) => t.dimension === d.id);
          if (!items.length) return null;
          return (
            <section key={d.id} aria-labelledby={`tech-${d.id}`}>
              <h3 id={`tech-${d.id}`} className="flex items-baseline justify-between gap-3 border-b border-ink pb-2 text-[18px] font-bold tracking-[-0.01em]">
                {d.title}
                <span className="text-[13.5px] font-semibold text-ink-secondary tabular">{items.length}</span>
              </h3>
              <ul>
                {items.map((t) => (
                  <li key={t.id}>
                    <article className="border-b border-line">
                      <details className="group">
                        <summary className="flex min-h-[52px] cursor-pointer list-none items-start justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
                          <span className="min-w-0">
                            <span className="block text-[15.5px] font-semibold leading-snug text-ink">{t.title}</span>
                            <span className="mt-0.5 block text-[14px] leading-snug text-ink-secondary">
                              <span className="font-semibold text-accent-strong">Try today — </span>
                              {t.tryToday}
                            </span>
                          </span>
                          <Plus size={18} className="mt-0.5 shrink-0 transition-transform duration-200 group-open:rotate-45" aria-hidden />
                        </summary>
                        <p className="max-w-[68ch] pb-4 text-[14.5px] leading-relaxed text-ink-secondary">
                          {t.body}
                          {t.tags.includes('procrastination') && <span className="mt-2 block text-[13px] font-semibold text-ink">Anti-procrastination</span>}
                        </p>
                      </details>
                    </article>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}

function YourData() {
  const { data, replaceAll, eraseAll } = useData();
  const toast = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mediaCount = data.posts.reduce((n, p) => n + p.media.length, 0);

  function exportJson() {
    const blob = new Blob([serializeData(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `triage-backup-${dayKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function importJson(f: File | undefined) {
    setError(null);
    if (!f) return;
    const parsed = parseData(await f.text());
    if (!parsed) {
      setError('That file isn’t a Triage backup.');
      return;
    }
    replaceAll({ ...parsed, profile: { ...parsed.profile, onboarded: true } });
    toast({ message: `Restored ${parsed.tasks.length} tasks, ${Object.keys(parsed.reflections).length} reflections, ${parsed.posts.length} posts` });
    if (fileRef.current) fileRef.current.value = '';
  }

  return (
    <section id="data" aria-labelledby="data-h" className="mt-14 scroll-mt-24 border-t-2 border-ink pt-4">
      <h2 id="data-h" className="display text-[32px] leading-none">
        Your data
      </h2>
      <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-ink-secondary">
        {data.tasks.length} tasks, {Object.keys(data.reflections).length} reflections, {data.assessments.length} assessments and {data.posts.length} posts in this browser. Back them up to move to another device.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="secondary" onClick={exportJson}>
          <Download size={16} aria-hidden /> Download backup
        </Button>
        <input ref={fileRef} id="import-file" type="file" accept="application/json,.json" className="sr-only" onChange={(e) => void importJson(e.target.files?.[0])} />
        <label htmlFor="import-file" className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[2px] border border-ink bg-surface px-5 text-[15px] font-semibold text-ink hover:bg-ink hover:text-white">
          <Upload size={16} aria-hidden /> Restore from backup
        </label>
        <Button variant="danger" onClick={() => setConfirm(true)}>
          <Trash2 size={16} aria-hidden /> Erase everything
        </Button>
      </div>
      {mediaCount > 0 && <p className="mt-2 text-[13.5px] text-ink-secondary">Backups hold your text, ratings and scores; photos and videos stay in this browser.</p>}
      {error && (
        <p role="alert" className="mt-3 text-[14px] font-medium text-danger">
          {error}
        </p>
      )}
      {confirm && (
        <div className="mt-4 max-w-[620px]">
          <Notice
            tone="danger"
            action={
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => setConfirm(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  className="bg-danger hover:bg-accent-strong"
                  onClick={() => {
                    eraseAll();
                    setConfirm(false);
                    toast({ message: 'Everything erased', tone: 'info' });
                  }}
                >
                  Erase
                </Button>
              </div>
            }
          >
            Erase all tasks, reflections, assessments, posts, photos and videos from this browser? This can’t be undone.
          </Notice>
        </div>
      )}
    </section>
  );
}
