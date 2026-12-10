import { Lightbulb, Sparkles } from 'lucide-react';
import { DIMENSIONS } from '@/lib/assessment';
import { coachSuggestions, tipsForSuggestions, type Tip } from '@/lib/tips';
import { useData } from '@/state';

const dimTitle = (id: Tip['dimension']) => DIMENSIONS.find((d) => d.id === id)?.title ?? id;

export function TipCard({ tip, reason, compact }: { tip: Tip; reason?: string; compact?: boolean }) {
  return (
    <article className="card flex flex-col p-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11.5px] font-semibold text-accent-strong">{dimTitle(tip.dimension)}</span>
        {tip.tags.includes('procrastination') && <span className="rounded-full bg-warning-soft px-2 py-0.5 text-[11.5px] font-semibold text-[#7f561f]">Anti-procrastination</span>}
      </div>
      <h3 className="mt-2 text-[16px] font-semibold leading-snug text-ink">{tip.title}</h3>
      {reason && <p className="mt-1 text-[13px] italic leading-snug text-ink-quiet">{reason}</p>}
      {!compact && <p className="mt-1.5 text-[14px] leading-relaxed text-ink-secondary">{tip.body}</p>}
      <p className="mt-3 flex gap-2 rounded-[10px] bg-surface-muted px-3 py-2 text-[13.5px] leading-snug text-ink">
        <Sparkles size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden />
        <span>
          <span className="font-semibold">Try today: </span>
          {tip.tryToday}
        </span>
      </p>
    </article>
  );
}

/** Personal suggestions from the user's own log and assessment. */
export function CoachPanel({ title = 'Suggested for you', limit = 3 }: { title?: string; limit?: number }) {
  const { data, today } = useData();
  const picks = tipsForSuggestions(coachSuggestions(data, today), today).slice(0, limit);
  if (!picks.length) return null;
  return (
    <section aria-labelledby="coach-h">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="coach-h" className="flex items-center gap-2 text-[20px] font-semibold tracking-[-0.01em]">
          <Lightbulb size={19} className="text-accent" aria-hidden />
          {title}
        </h2>
        <a href="#/guide" className="text-[13.5px] font-semibold text-accent hover:underline">
          All techniques
        </a>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {picks.map(({ s, tip }) => (
          <TipCard key={tip.id} tip={tip} reason={s.reason} />
        ))}
      </div>
    </section>
  );
}
