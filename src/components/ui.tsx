import { forwardRef, useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'quiet';
type Size = 'md' | 'lg' | 'sm';

export const Button = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; block?: boolean }>(
  function Button({ variant = 'secondary', size = 'md', block, className, type = 'button', ...rest }, ref) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-[2px] font-semibold select-none transition-[background-color,border-color,color,opacity] duration-150 disabled:opacity-45',
          size === 'lg' && 'min-h-[52px] px-6 text-[16px]',
          size === 'md' && 'min-h-[44px] px-5 text-[15px]',
          size === 'sm' && 'min-h-[44px] px-3 text-[14px]',
          variant === 'primary' && 'bg-ink text-white hover:bg-accent active:bg-accent',
          variant === 'secondary' && 'bg-surface text-ink border border-ink hover:bg-ink hover:text-white active:bg-ink active:text-white',
          variant === 'ghost' && 'text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent',
          variant === 'quiet' && 'text-ink-secondary hover:bg-surface-muted hover:text-ink',
          variant === 'danger' && 'text-danger underline-offset-4 hover:underline',
          block && 'w-full',
          className,
        )}
        {...rest}
      />
    );
  },
);

export function Card({ className, children, as: As = 'section', ...rest }: { className?: string; children: ReactNode; as?: 'section' | 'div' | 'article' } & Record<string, unknown>) {
  return (
    <As className={cn('card', className)} {...rest}>
      {children}
    </As>
  );
}

export function CardHeader({ title, description, action, id }: { title: ReactNode; description?: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 id={id} className="text-[17px] font-bold leading-tight tracking-[-0.01em] text-ink">
          {title}
        </h2>
        {description && <p className="mt-0.5 text-[14px] text-ink-secondary">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/**
 * Accessible Yes/No segmented control (radiogroup). null = unanswered, rendered with neither selected.
 */
export function BinaryChoice({
  label,
  value,
  onChange,
  noLabel = 'No',
  yesLabel = 'Yes',
  size = 'md',
  describedBy,
  name,
}: {
  label: ReactNode;
  value: boolean | null;
  onChange: (v: boolean) => void;
  noLabel?: string;
  yesLabel?: string;
  size?: 'md' | 'lg';
  describedBy?: string;
  name?: string;
}) {
  const id = useId();
  const options: Array<[boolean, string]> = [
    [false, noLabel],
    [true, yesLabel],
  ];
  const onKey = (e: React.KeyboardEvent) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      const next = value === null ? e.key === 'ArrowRight' || e.key === 'ArrowDown' : !value;
      onChange(next);
      const el = (e.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-value="${String(next)}"]`);
      el?.focus();
    }
  };
  return (
    <div>
      <div id={`${id}-label`} className="mb-2 text-[15px] font-semibold text-ink">
        {label}
      </div>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-describedby={describedBy}
        data-name={name}
        onKeyDown={onKey}
        className="grid grid-cols-2 border border-ink"
      >
        {options.map(([v, text]) => {
          const selected = value === v;
          const focusable = value === null ? v === false : selected;
          return (
            <button
              key={text}
              type="button"
              role="radio"
              aria-checked={selected}
              data-value={String(v)}
              tabIndex={focusable ? 0 : -1}
              onClick={() => onChange(v)}
              className={cn(
                'font-semibold transition-[background-color,color] duration-150 first:border-r first:border-ink',
                size === 'lg' ? 'min-h-[52px] text-[16px]' : 'min-h-[44px] text-[15px]',
                selected ? 'bg-ink text-white' : 'bg-surface text-ink-secondary hover:bg-surface-muted hover:text-ink',
              )}
            >
              {text}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex border border-ink', className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'min-h-[44px] px-3.5 text-[13.5px] font-semibold transition-colors duration-150 [&+&]:border-l [&+&]:border-ink',
            value === o.value ? 'bg-ink text-white' : 'bg-surface text-ink-secondary hover:bg-surface-muted hover:text-ink',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(function TextInput(
  { className, invalid, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        'block min-h-[48px] w-full rounded-[2px] border bg-surface px-3.5 text-[16px] text-ink placeholder:text-ink-quiet transition-[border-color,box-shadow] duration-150 focus:outline-none focus:border-ink focus:shadow-[inset_0_0_0_1px_var(--color-ink)]',
        invalid ? 'border-danger' : 'border-line-strong',
        className,
      )}
      {...rest}
    />
  );
});

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }>(function TextArea(
  { className, invalid, ...rest },
  ref,
) {
  return (
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(
        'block min-h-[88px] w-full resize-y rounded-[2px] border bg-surface px-3.5 py-3 text-[15px] leading-relaxed text-ink placeholder:text-ink-quiet focus:outline-none focus:border-ink focus:shadow-[inset_0_0_0_1px_var(--color-ink)]',
        invalid ? 'border-danger' : 'border-line-strong',
        className,
      )}
      {...rest}
    />
  );
});

export function FieldLabel({ htmlFor, children, hint }: { htmlFor: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-2">
      <label htmlFor={htmlFor} className="text-[15px] font-semibold text-ink">
        {children}
      </label>
      {hint && <span className="text-[13px] text-ink-quiet">{hint}</span>}
    </div>
  );
}

export function FieldError({ id, children }: { id: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} role="alert" className="mt-2 text-[14px] font-medium text-danger">
      {children}
    </p>
  );
}

export function Chip({ selected, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'inline-flex min-h-[44px] items-center border px-3.5 text-[14px] font-semibold transition-colors duration-150',
        selected ? 'border-ink bg-ink text-white' : 'border-line bg-surface text-ink hover:border-ink',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('animate-pulse bg-surface-muted', className)} />;
}

export function Notice({ tone = 'neutral', icon, children, action }: { tone?: 'neutral' | 'warning' | 'accent' | 'danger' | 'success'; icon?: ReactNode; children: ReactNode; action?: ReactNode }) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 border-t-2 bg-surface px-4 py-3 text-[14px] text-ink',
        tone === 'neutral' && 'border-line-strong',
        tone === 'warning' && 'border-warning',
        tone === 'accent' && 'border-accent',
        tone === 'danger' && 'border-danger',
        tone === 'success' && 'border-success',
      )}
    >
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="min-w-0 flex-1">{children}</div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
