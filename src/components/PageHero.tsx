import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Photo banner that opens each tab: image, dark scrim, serif title in white. */
export function PageHero({
  image,
  alt,
  eyebrow,
  title,
  subtitle,
  aside,
  position = 'center',
  className,
  size = 'md',
}: {
  image: string;
  alt: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  aside?: ReactNode;
  position?: string;
  className?: string;
  size?: 'md' | 'lg';
}) {
  return (
    <header className={cn('relative isolate overflow-hidden rounded-[28px] bg-ink text-white shadow-[0_18px_50px_-20px_rgba(60,35,15,0.45)]', className)}>
      <img src={image} alt={alt} className="absolute inset-0 -z-10 h-full w-full object-cover" style={{ objectPosition: position }} decoding="async" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(24,18,12,0.86)_0%,rgba(24,18,12,0.45)_45%,rgba(24,18,12,0.08)_100%)]" />
      <div className={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-5 pb-5 sm:px-8 sm:pb-7', size === 'lg' ? 'min-h-[300px] pt-28 md:min-h-[380px]' : 'min-h-[230px] pt-20 md:min-h-[290px]')}>
        <div className="min-w-0 max-w-[640px]">
          {eyebrow && <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-white/85">{eyebrow}</p>}
          <h1 className="display mt-1.5 text-[44px] leading-[0.98] text-white md:text-[64px]">{title}</h1>
          {subtitle && <div className="mt-2 max-w-[56ch] text-[15px] leading-relaxed text-white/90">{subtitle}</div>}
        </div>
        {aside && <div className="shrink-0">{aside}</div>}
      </div>
    </header>
  );
}

/** Translucent button style for controls placed on a PageHero. */
export const glass = 'border border-white/30 bg-white/15 text-white backdrop-blur-md hover:bg-white/25';
