import { useEffect, useState } from 'react';
import { LogoMark } from '@/components/LogoMark';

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
      <p className="splash-word display mt-5 text-[44px] leading-none text-ink">Triage</p>
      <p className="splash-tag mt-1 text-[15px] text-ink-secondary">Take charge of your time</p>
      <div className="splash-track mt-8 h-1 w-40 overflow-hidden rounded-full bg-line" aria-hidden>
        <div className="splash-bar h-full rounded-full bg-accent" />
      </div>
      <p className="absolute bottom-[calc(24px+env(safe-area-inset-bottom))] text-[12.5px] text-ink-quiet">Tap to skip</p>
    </div>
  );
}
