import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, CalendarCheck, ClipboardCheck, LayoutDashboard, MessagesSquare, type LucideIcon } from 'lucide-react';
import { Notice } from '@/components/ui';
import { LogoMark } from '@/components/LogoMark';
import { cn } from '@/lib/cn';
import { greeting } from '@/lib/dates';
import { navigate, useRoute, type Route } from '@/router';
import { useData } from '@/state';
import { Splash } from '@/views/Intro';
import { Landing } from '@/views/Landing';
import { TodayView } from '@/views/Today';
import { DashboardView } from '@/views/Dashboard';
import { AssessView } from '@/views/Assess';
import { GuideView } from '@/views/Guide';
import { FeedView } from '@/views/Feed';

const NAV: Array<{ id: Route; label: string; icon: LucideIcon }> = [
  { id: 'today', label: 'Today', icon: CalendarCheck },
  { id: 'feed', label: 'Posts', icon: MessagesSquare },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'assess', label: 'Assess', icon: ClipboardCheck },
  { id: 'guide', label: 'Guide', icon: BookOpen },
];

const TITLES: Record<Route, string> = {
  home: 'Decide what matters',
  today: 'Today',
  feed: 'Posts',
  dashboard: 'Dashboard',
  assess: 'Self-assessment',
  guide: 'Guide',
};

export function App() {
  const { data, setProfile } = useData();
  const route = useRoute();
  const [booting, setBooting] = useState(true);
  const done = useCallback(() => setBooting(false), []);
  useEffect(() => {
    if (route === 'home' || !data.profile.onboarded) document.title = 'Triage — decide what matters, without the overwhelm';
  }, [route, data.profile.onboarded]);
  if (booting) return <Splash firstVisit={!data.profile.onboarded} onDone={done} />;
  if (!data.profile.onboarded || route === 'home') {
    return (
      <main className="view-enter">
        <Landing
          onboarded={data.profile.onboarded}
          name={data.profile.name}
          onStart={(name, next) => {
            setProfile({ name: name || data.profile.name, onboarded: true });
            if (route === next) window.dispatchEvent(new HashChangeEvent('hashchange'));
            navigate(next);
          }}
        />
      </main>
    );
  }
  return <Shell />;
}

function Shell() {
  const route = useRoute();
  const { data, storageOk } = useData();
  const mainRef = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => {
    document.title = `${TITLES[route]} · Triage`;
    // Move focus to the new view for keyboard and screen-reader users (not on first load).
    if (first.current) {
      first.current = false;
      return;
    }
    mainRef.current?.focus({ preventScroll: true });
  }, [route]);

  return (
    <div className="min-h-dvh pb-[calc(76px+env(safe-area-inset-bottom))] md:pb-0">
      <button type="button" onClick={() => mainRef.current?.focus()} className="sr-only-focusable fixed left-3 top-3 z-[90] rounded-lg bg-surface px-3 py-2 text-[14px] font-semibold text-accent shadow">
        Skip to content
      </button>
      <header className="sticky top-0 z-40 border-b border-ink bg-canvas/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1160px] items-center justify-between gap-4 px-5 pb-2.5 pt-[max(12px,env(safe-area-inset-top))] max-[359px]:px-4 lg:px-10">
          <a href="#/home" className="flex min-h-[44px] items-center gap-2.5 rounded-lg" aria-label="Triage home">
            <LogoMark size={28} />
            <span className="display text-[22px] uppercase leading-none tracking-[-0.02em] text-ink">Triage</span>
          </a>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-6">
              {NAV.map((n) => (
                <li key={n.id}>
                  <a
                    href={`#/${n.id}`}
                    aria-current={route === n.id ? 'page' : undefined}
                    className={cn(
                      'relative flex min-h-[44px] items-center gap-2 text-[14px] font-semibold transition-colors duration-150 after:absolute after:inset-x-0 after:bottom-[3px] after:h-[2px] after:transition-colors',
                      route === n.id ? 'text-ink after:bg-accent' : 'text-ink-secondary after:bg-transparent hover:text-ink',
                    )}
                  >
                    <span aria-hidden className={cn('tabular text-[11px]', route === n.id ? 'text-accent' : 'text-ink-quiet')}>
                      {String(NAV.indexOf(n) + 1).padStart(2, '0')}
                    </span>
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="hidden items-center gap-2 text-[13.5px] text-ink-secondary lg:flex">
            <span aria-hidden className="flex h-8 w-8 items-center justify-center bg-ink text-[13px] font-semibold text-white">
              {(data.profile.name.trim().charAt(0) || 'Y').toUpperCase()}
            </span>
            {greeting()}
            {data.profile.name ? `, ${data.profile.name}` : ''}
          </p>
        </div>
      </header>

      <main id="main" ref={mainRef} tabIndex={-1} className="mx-auto w-full max-w-[1160px] px-5 pb-16 pt-6 outline-none max-[359px]:px-4 lg:px-10 lg:pt-9">
        {!storageOk && (
          <div className="mb-5 max-w-[640px]">
            <Notice tone="warning">This browser isn’t letting the site save, so your log will be lost when you close the page (private browsing can do this).</Notice>
          </div>
        )}
        <div key={route} className="view-enter">
          {route === 'today' && <TodayView />}
          {route === 'feed' && <FeedView />}
          {route === 'dashboard' && <DashboardView />}
          {route === 'assess' && <AssessView />}
          {route === 'guide' && <GuideView />}
        </div>
      </main>

      <nav aria-label="Main tabs" className="fixed inset-x-0 bottom-0 z-40 border-t border-ink bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="mx-auto grid max-w-[560px] grid-cols-5">
          {NAV.map((n) => {
            const on = route === n.id;
            return (
              <li key={n.id}>
                <a
                  href={`#/${n.id}`}
                  aria-current={on ? 'page' : undefined}
                  className={cn('flex min-h-[60px] flex-col items-center justify-center gap-1 text-[11.5px] font-semibold transition-colors', on ? 'text-ink shadow-[inset_0_3px_0_var(--color-accent)]' : 'text-ink-quiet')}
                >
                  <span className="flex h-7 w-12 items-center justify-center">
                    <n.icon size={20} strokeWidth={on ? 2.3 : 1.9} aria-hidden />
                  </span>
                  {n.label}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
