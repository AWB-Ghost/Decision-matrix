import { DIMENSIONS } from '@/lib/assessment';
import { coachSuggestions, tipsForSuggestions, type Tip } from '@/lib/tips';
import { useData } from '@/state';

const dimTitle = (id: Tip['dimension']) => DIMENSIONS.find((d) => d.id === id)?.title ?? id;

export function TipCard({ tip, reason, compact }: { tip: Tip; reason?: string; compact?: boolean }) {
  const procrastination = tip.tags.includes('procrastination');
  return (
    <article className="flex flex-col border-t border-ink pt-3">
      <p className="text-[12.5px] font-semibold text-ink-secondary">
        {dimTitle(tip.dimension)}
        {procrastination && ' · Anti-procrastination'}
      </p>
      <h3 className="mt-1 text-[17px] font-bold leading-snug tracking-[-0.01em] text-ink">{tip.title}</h3>
      {reason && <p className="mt-1 text-[13.5px] leading-snug text-ink-secondary">{reason}</p>}
      {!compact && <p className="mt-1.5 max-w-[68ch] text-[14.5px] leading-relaxed text-ink-secondary">{tip.body}</p>}
      <p className="mt-3 text-[14px] leading-snug text-ink">
        <span className="font-semibold text-accent-strong">Try today — </span>
        {tip.tryToday}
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
        <h2 id="coach-h" className="display text-[24px] leading-none">
          {title}
        </h2>
        <a href="#/guide" className="inline-flex min-h-[44px] items-center text-[14px] font-semibold underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
          All techniques
        </a>
      </div>
      <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 xl:grid-cols-3">
        {picks.map(({ s, tip }) => (
          <TipCard key={tip.id} tip={tip} reason={s.reason} />
        ))}
      </div>
    </section>
  );
}
