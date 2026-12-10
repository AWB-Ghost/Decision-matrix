import { useEffect, useId, useState } from 'react';
import { BarChart3, CalendarCheck, ClipboardCheck, Lightbulb, MessagesSquare, Moon, Split } from 'lucide-react';
import { Button, TextInput } from '@/components/ui';
import { LogoMark } from '@/components/LogoMark';
import { NAME_MAX } from '@/lib/store';

/**
 * Loading screen shown while the app opens. Tap or press any key to skip.
 * Short on purpose: ~1.6 s the first time, ~0.8 s afterwards, instant with reduced motion.
 */
export function Splash({ firstVisit, onDone }: { firstVisit: boolean; onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const ms = reduce ? 250 : firstVisit ? 1600 : 800;
    const t1 = window.setTimeout(() => setLeaving(true), ms);
    const t2 = window.setTimeout(onDone, ms + 260);
    const skip = () => onDone();
    window.addEventListener('keydown', skip);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('keydown', skip);
    };
  }, [firstVisit, onDone]);

  return (
    <div
      role="status"
      aria-label="Loading Triage"
      onClick={onDone}
      className={`splash fixed inset-0 z-[100] flex flex-col items-center justify-center bg-canvas transition-opacity duration-[260ms] ${leaving ? 'opacity-0' : 'opacity-100'}`}
      style={{ ['--splash-ms' as string]: `${firstVisit ? 1500 : 700}ms` }}
    >
      <div className="splash-glow" aria-hidden />
      <div className="splash-logo relative">
        <LogoMark size={76} animated />
      </div>
      <p className="splash-word mt-5 text-[30px] font-semibold tracking-[-0.025em] text-ink">Triage</p>
      <p className="splash-tag mt-1 text-[15px] text-ink-secondary">Take charge of your time</p>
      <div className="splash-track mt-8 h-1 w-40 overflow-hidden rounded-full bg-line" aria-hidden>
        <div className="splash-bar h-full rounded-full bg-accent" />
      </div>
      <p className="absolute bottom-[calc(24px+env(safe-area-inset-bottom))] text-[12.5px] text-ink-quiet">Tap to skip</p>
    </div>
  );
}

const FEATURES = [
  { icon: Split, title: 'Decide', text: 'Three Yes/No questions sort any task into one of eight clear calls.' },
  { icon: CalendarCheck, title: 'Log & rate', text: 'Keep a daily task log. Tick things off and rate how each went.' },
  { icon: Moon, title: 'Reflect', text: 'Each evening: did the day go well? What would you change?' },
  { icon: BarChart3, title: 'Track your record', text: 'A dashboard of your days, your mix of work and your ratings.' },
  { icon: ClipboardCheck, title: 'Assess & improve', text: 'An 18-question check of six time skills, with a plan to grow.' },
  { icon: MessagesSquare, title: 'Post your progress', text: 'A private feed for wins, thoughts, questions, photos and videos — share any post out.' },
  { icon: Lightbulb, title: 'Get coached', text: '43 discipline and anti-procrastination techniques, picked for you from your own log.' },
];

export function Welcome({ onStart }: { onStart: (name: string, next: 'today' | 'assess') => void }) {
  const [name, setName] = useState('');
  const id = useId();
  return (
    <div className="min-h-dvh bg-canvas">
      <div className="mx-auto grid w-full max-w-[1080px] items-center gap-10 px-5 pb-12 pt-[max(28px,env(safe-area-inset-top))] max-[359px]:px-4 md:min-h-dvh md:grid-cols-[1.05fr_1fr] md:gap-14 lg:px-10">
        <div className="anim-rise">
          <div className="flex items-center gap-2.5">
            <LogoMark size={34} />
            <span className="text-[19px] font-semibold tracking-[-0.01em]">Triage</span>
          </div>
          <h1 className="mt-8 text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] text-ink md:text-[48px]">
            Decide what matters.
            <br />
            <span className="text-accent">See yourself improve.</span>
          </h1>
          <p className="mt-4 max-w-[46ch] text-[16.5px] leading-relaxed text-ink-secondary">
            A calm daily companion built on the eight-case rule from <em>Take Charge of Your Time</em>: sort your tasks, log your day, reflect, and watch your record grow.
          </p>
          <form
            className="mt-7 max-w-[420px]"
            onSubmit={(e) => {
              e.preventDefault();
              onStart(name.trim(), 'today');
            }}
          >
            <label htmlFor={`${id}-n`} className="mb-2 block text-[15px] font-semibold text-ink">
              What should we call you? <span className="font-normal text-ink-quiet">(optional)</span>
            </label>
            <TextInput id={`${id}-n`} value={name} maxLength={NAME_MAX} onChange={(e) => setName(e.target.value)} placeholder="Your first name" autoComplete="given-name" />
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Button type="submit" variant="primary" size="lg">
                Start with today
              </Button>
              <Button variant="secondary" size="lg" onClick={() => onStart(name.trim(), 'assess')}>
                Take the assessment
              </Button>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-ink-quiet">No account. Everything stays in this browser on this device.</p>
          </form>
        </div>
        <ul className="grid gap-2.5" aria-label="What you can do">
          {FEATURES.map((f, i) => (
            <li key={f.title} className="anim-rise card flex items-start gap-3.5 p-4" style={{ animationDelay: `${120 + i * 70}ms` }}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent" aria-hidden>
                <f.icon size={20} strokeWidth={2} />
              </span>
              <span className="min-w-0">
                <span className="block text-[15.5px] font-semibold text-ink">{f.title}</span>
                <span className="mt-0.5 block text-[14px] leading-snug text-ink-secondary">{f.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
