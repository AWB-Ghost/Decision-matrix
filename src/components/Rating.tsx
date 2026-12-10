import { Star } from 'lucide-react';
import { cn } from '@/lib/cn';

const WORDS = ['', 'Rough', 'Meh', 'Okay', 'Good', 'Great'];

/**
 * 1–5 star rating as an accessible radiogroup. Clicking the current value clears it.
 */
export function Rating({
  label,
  value,
  onChange,
  size = 'md',
  showWord = false,
}: {
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
  size?: 'sm' | 'md';
  showWord?: boolean;
}) {
  const px = size === 'sm' ? 16 : 24;
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = Math.min(5, Math.max(1, (value ?? 0) + step));
    onChange(next);
    (e.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-star="${next}"]`)?.focus();
  };
  return (
    <div className="flex items-center gap-2">
      <div role="radiogroup" aria-label={label} onKeyDown={onKey} className={cn('flex items-center', size === 'sm' ? '-mx-1' : '-mx-1.5')}>
        {[1, 2, 3, 4, 5].map((n) => {
          const on = value !== null && n <= value;
          const focusable = value === null ? n === 1 : n === value;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={value === n}
              aria-label={`${n} of 5${WORDS[n] ? ` — ${WORDS[n]}` : ''}`}
              data-star={n}
              tabIndex={focusable ? 0 : -1}
              onClick={() => onChange(value === n ? null : n)}
              className={cn('group flex items-center justify-center rounded-lg', size === 'sm' ? 'h-9 w-7' : 'h-11 w-10')}
            >
              <Star
                size={px}
                strokeWidth={1.8}
                aria-hidden
                className={cn(
                  'transition-[color,fill,transform] duration-150 group-active:scale-90',
                  on ? 'fill-[#f2b233] text-[#e0a21f]' : 'fill-transparent text-line-strong group-hover:text-[#e0a21f]',
                )}
              />
            </button>
          );
        })}
      </div>
      {showWord && <span className="min-w-[48px] text-[13.5px] font-medium text-ink-secondary">{value ? WORDS[value] : ''}</span>}
    </div>
  );
}

/** Read-only stars for summaries. */
export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const rounded = Math.round(value);
  return (
    <span className="inline-flex items-center gap-px" role="img" aria-label={`${value.toFixed(1)} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} strokeWidth={1.8} aria-hidden className={n <= rounded ? 'fill-[#f2b233] text-[#e0a21f]' : 'fill-transparent text-line-strong'} />
      ))}
    </span>
  );
}
