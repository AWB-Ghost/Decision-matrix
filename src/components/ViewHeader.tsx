import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Title row for an app tab: one heavy grotesk title, a plain line of context and the tab's own
 * controls on the right. No photo and no label above the title, so the work starts high on the page.
 */
export function ViewHeader({ title, subtitle, actions, className }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <header className={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-b-[3px] border-ink pb-4', className)}>
      <div className="min-w-0">
        <h1 className="display text-[40px] leading-[0.95] text-ink md:text-[52px]">{title}</h1>
        {subtitle && <div className="mt-2 max-w-[60ch] text-[15px] leading-snug text-ink-secondary">{subtitle}</div>}
      </div>
      {actions && <div className="shrink-0">{actions}</div>}
    </header>
  );
}

/** Outline control used beside a title. */
export const outline = 'border border-ink bg-surface text-ink hover:bg-ink hover:text-white';
