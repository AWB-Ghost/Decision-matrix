import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Swiss-style page opener: a heavy rule, a numbered label, a large grotesk title on the left
 * and a black-and-white photograph on the right (stacked on phones).
 */
export function PageHero({
  image,
  alt,
  index,
  eyebrow,
  title,
  subtitle,
  aside,
  position = 'center',
  className,
}: {
  image: string;
  alt: string;
  index?: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  aside?: ReactNode;
  position?: string;
  className?: string;
}) {
  return (
    <header className={cn('grid border-t-[3px] border-ink pt-4 md:grid-cols-[1.2fr_1fr] md:gap-10', className)}>
      <div className="flex min-w-0 flex-col justify-between gap-6">
        <div>
          {(index || eyebrow) && (
            <p className="flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.14em] text-ink">
              {index && <span className="tabular text-accent">{index}</span>}
              {index && eyebrow && <span aria-hidden className="h-px w-6 bg-ink" />}
              {eyebrow}
            </p>
          )}
          <h1 className="display mt-5 text-[46px] leading-[0.92] text-ink md:text-[60px] lg:text-[72px]">{title}</h1>
          {subtitle && <div className="mt-4 max-w-[52ch] text-[15.5px] leading-relaxed text-ink-secondary">{subtitle}</div>}
        </div>
        {aside && <div>{aside}</div>}
      </div>
      <div className="relative mt-6 aspect-[16/9] overflow-hidden bg-surface-muted md:mt-0 md:aspect-auto md:min-h-[280px]">
        <img src={image} alt={alt} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: position }} decoding="async" />
      </div>
    </header>
  );
}

/** Outline control used beside a PageHero title. */
export const glass = 'border border-ink bg-surface text-ink hover:bg-ink hover:text-white';
