import { PageHero } from '@/components/PageHero';
import { IMG } from '@/assets/images';
import { useRef, useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import { Button, Chip, Notice } from '@/components/ui';
import { ImprovementLoop, LOOP_STEPS } from '@/components/charts';
import { TipCard } from '@/components/Coach';
import { useToast } from '@/components/Toast';
import { DIMENSIONS, type DimensionId } from '@/lib/assessment';
import { dayKey } from '@/lib/dates';
import { parseData, serializeData } from '@/lib/store';
import { TIPS } from '@/lib/tips';
import { getTriageRecommendation } from '@/lib/triage';
import { useData } from '@/state';

export function GuideView() {
  return (
    <div>
      <PageHero image={IMG.reading} alt="A quiet reading corner with an armchair and an open book in afternoon light" position="center 55%" eyebrow="Guide" title="How Triage works" subtitle="The decision rule, the improvement loop, a library of discipline and anti-procrastination techniques, and your data." />
      <HowItDecides />
      <Loop />
      <Techniques />
      <YourData />
      <footer className="mt-12 border-t border-line pt-5 text-[13px] leading-relaxed text-ink-quiet">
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
    <section id="how" aria-labelledby="how-h" className="mt-10 scroll-mt-24">
      <h2 id="how-h" className="text-[24px] font-semibold tracking-[-0.02em]">
        How it decides
      </h2>
      <p className="mt-2 max-w-[66ch] text-[15px] leading-relaxed text-ink-secondary">
        The classic urgent/important matrix gets a third question: <strong className="text-ink">how long will it take?</strong> Five minutes or less counts as short. The definitions are yours — <em>urgent</em> means it has to happen now or soon; <em>important</em> means it matters to you, whatever anyone else thinks.
      </p>
      <div className="card mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label="The eight cases (scrolls sideways on small screens)">
        <table className="w-full min-w-[560px] border-collapse text-[14px]">
          <caption className="sr-only">The eight cases</caption>
          <thead>
            <tr className="border-b border-line text-left text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-secondary">
              <th scope="col" className="px-4 py-3">Urgent</th>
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
                  <td className="px-4 py-3 tabular">{yn(u)}</td>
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
    <section aria-labelledby="loop-h" className="mt-12 grid items-center gap-6 lg:grid-cols-[1fr_1fr]">
      <div>
        <h2 id="loop-h" className="text-[24px] font-semibold tracking-[-0.02em]">
          The improvement loop
        </h2>
        <p className="mt-2 max-w-[56ch] text-[15px] leading-relaxed text-ink-secondary">The goal isn’t compulsory productivity — it’s feeling more in control of your time. Measure first, then allocate deliberately.</p>
        <ol className="mt-4 flex flex-col gap-2.5">
          {LOOP_STEPS.map((s, i) => (
            <li key={s.id} className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent text-[13px] font-bold text-white" aria-hidden>
                {i + 1}
              </span>
              <span>
                <span className="font-semibold text-ink">{s.title}</span> <span className="text-ink-secondary">— {s.detail}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="card p-4">
        <ImprovementLoop />
      </div>
    </section>
  );
}

function Techniques() {
  const [dim, setDim] = useState<DimensionId | 'all' | 'procrastination'>('all');
  const list = TIPS.filter((t) => (dim === 'all' ? true : dim === 'procrastination' ? t.tags.includes('procrastination') : t.dimension === dim));
  return (
    <section id="techniques" aria-labelledby="tech-h" className="mt-12 scroll-mt-24">
      <h2 id="tech-h" className="text-[24px] font-semibold tracking-[-0.02em]">
        Discipline techniques
      </h2>
      <p className="mt-2 max-w-[62ch] text-[15px] leading-relaxed text-ink-secondary">
        {TIPS.length} practical techniques, grouped by skill. Each comes with something small to try today. The app also picks a few for you on Today and the Dashboard, based on your own log and assessment.
      </p>
      <div className="-mx-1 mt-4 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter techniques">
        <Chip selected={dim === 'all'} onClick={() => setDim('all')} className="shrink-0">
          All
        </Chip>
        <Chip selected={dim === 'procrastination'} onClick={() => setDim('procrastination')} className="shrink-0">
          Anti-procrastination
        </Chip>
        {DIMENSIONS.map((d) => (
          <Chip key={d.id} selected={dim === d.id} onClick={() => setDim(d.id)} className="shrink-0">
            {d.title}
          </Chip>
        ))}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((t) => (
          <TipCard key={t.id} tip={t} />
        ))}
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
    <section id="data" aria-labelledby="data-h" className="mt-12 scroll-mt-24">
      <h2 id="data-h" className="text-[24px] font-semibold tracking-[-0.02em]">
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
        <label htmlFor="import-file" className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface px-4 text-[15px] font-semibold text-ink hover:bg-surface-muted">
          <Upload size={16} aria-hidden /> Restore from backup
        </label>
        <Button variant="danger" onClick={() => setConfirm(true)}>
          <Trash2 size={16} aria-hidden /> Erase everything
        </Button>
      </div>
      {mediaCount > 0 && <p className="mt-2 text-[13px] text-ink-quiet">Backups hold your text, ratings and scores; photos and videos stay in this browser.</p>}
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
                  className="bg-danger hover:bg-[#a93436]"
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
