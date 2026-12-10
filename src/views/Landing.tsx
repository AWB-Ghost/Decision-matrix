import { useId, useState, type ReactNode } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { LogoMark } from '@/components/LogoMark';
import { getTriageRecommendation } from '@/lib/triage';
import { DIMENSIONS } from '@/lib/assessment';
import { ALT, IMG } from '@/assets/images';
import { NAME_MAX } from '@/lib/store';
import { TIPS } from '@/lib/tips';
import { cn } from '@/lib/cn';

type Next = 'today' | 'assess';

const WRAP = 'mx-auto w-full max-w-[1280px] px-5 sm:px-8';

/**
 * The public front page, Swiss editorial style: strict grid, ruled sections, numbered labels,
 * black-and-white photography and one signal red. First-time visitors land here; returning
 * users reach it from the logo at #/home.
 */
export function Landing({ onboarded, name: savedName, onStart }: { onboarded: boolean; name: string; onStart: (name: string, next: Next) => void }) {
  const id = useId();
  const [name, setName] = useState(savedName);
  const go = (next: Next) => onStart(name.trim(), next);
  const scrollTo = (sel: string) => document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="bg-surface text-ink">
      {/* ------------------------------------------------------------ Top bar */}
      <div className="border-b border-ink">
        <div className={cn(WRAP, 'flex items-center justify-between gap-4 pt-[env(safe-area-inset-top)]')}>
          <a href="#/home" className="flex min-h-[60px] items-center gap-2.5" aria-label="Triage home">
            <LogoMark size={28} />
            <span className="display text-[22px] uppercase leading-none tracking-[-0.02em]">Triage</span>
          </a>
          <nav aria-label="Page" className="hidden items-center gap-7 md:flex">
            {[
              ['How it works', '#how-it-works'],
              ['What’s inside', '#features'],
              ['Questions', '#faq'],
            ].map(([label, sel]) => (
              <button key={sel} type="button" onClick={() => scrollTo(sel)} className="flex min-h-[44px] items-center text-[14px] font-semibold text-ink-secondary hover:text-ink">
                {label}
              </button>
            ))}
          </nav>
          {onboarded && (
            <button type="button" onClick={() => go('today')} className="min-h-[44px] rounded-[2px] bg-ink px-5 text-[14.5px] font-semibold text-white hover:bg-accent">
              Open today
            </button>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------ Hero */}
      <section className="relative isolate overflow-hidden border-b border-ink" aria-labelledby={`${id}-h`}>
        <img src={IMG.hero} alt={ALT.hero} className="absolute inset-0 -z-10 hidden h-full w-full object-cover object-[85%_center] lg:block" fetchPriority="high" />
        <div aria-hidden className="absolute inset-0 -z-10 hidden bg-[linear-gradient(to_right,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.7)_42%,rgba(255,255,255,0)_62%)] lg:block" />
        <div className={cn(WRAP, 'flex flex-col justify-center py-12 md:py-16 lg:min-h-[calc(100svh-61px)]')}>
          <div className="max-w-[720px]">
            <h1 id={`${id}-h`} className="display anim-rise text-[56px] leading-[0.88] sm:text-[80px] lg:text-[96px]">
              Decide what matters.
              <br />
              <em>Without the overwhelm.</em>
            </h1>
            <p className="mt-7 max-w-[44ch] text-[17px] leading-relaxed text-ink-secondary">
              Three quick questions sort every task. Log your day, reflect in the evening, and watch your record — and your skills — grow.
            </p>

            {onboarded ? (
              <div className="mt-8 flex flex-wrap gap-3">
                <BigButton onClick={() => go('today')} solid>
                  Open today <ArrowRight size={18} aria-hidden />
                </BigButton>
                <BigButton onClick={() => go('assess')}>Retake the assessment</BigButton>
              </div>
            ) : (
              <form
                className="mt-8 max-w-[560px]"
                onSubmit={(e) => {
                  e.preventDefault();
                  go('today');
                }}
              >
                <label htmlFor={`${id}-n`} className="text-[15px] font-semibold">
                  What should we call you? <span className="font-medium text-ink-secondary">(optional)</span>
                </label>
                <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id={`${id}-n`}
                    value={name}
                    maxLength={NAME_MAX}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your first name"
                    autoComplete="given-name"
                    className="min-h-[54px] w-full rounded-[2px] border border-ink bg-white px-4 text-[16px] text-ink placeholder:text-ink-quiet focus:border-accent focus:outline-none sm:flex-1"
                  />
                  <BigButton type="submit" solid>
                    Start with today
                  </BigButton>
                </div>
                <button type="button" onClick={() => go('assess')} className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold underline decoration-accent decoration-2 underline-offset-4 hover:text-accent">
                  Or take the 3-minute assessment <ArrowRight size={16} aria-hidden />
                </button>
              </form>
            )}
          </div>
        </div>
        <img src={IMG.heroSm} srcSet={`${IMG.heroSm} 1000w, ${IMG.hero} 2000w`} sizes="100vw" alt={ALT.hero} className="block aspect-[16/9] w-full border-t border-ink object-cover object-right lg:hidden" />
      </section>

      {/* ------------------------------------------------------------ Facts strip */}
      <section aria-label="Why it feels safe" className="border-b border-ink">
        <ul className={cn(WRAP, 'grid grid-cols-2 md:grid-cols-4')}>
          {[
            ['Private by design', 'Nothing leaves this browser.'],
            ['No account', 'No sign-up, no email, no password.'],
            ['Works offline', 'Even as a single downloaded file.'],
            ['Grounded in a course', 'The eight-case rule, not guesswork.'],
          ].map(([t, d], i) => (
            <li key={t} className={cn('py-6 pr-4', i % 2 === 1 && 'border-l border-line pl-4 md:pl-6', i >= 2 && 'border-t border-line md:border-t-0', i === 2 && 'md:border-l md:pl-6')}>
              <span className="block text-[16px] font-bold">{t}</span>
              <span className="mt-0.5 block text-[14px] leading-snug text-ink-secondary">{d}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------------ How it works */}
      <section id="how-it-works" aria-labelledby={`${id}-how`} className={cn(WRAP, 'scroll-mt-4 py-20 md:py-28')}>
        <SectionHead id={`${id}-how`}>
          A loop you can keep, <em>one day at a time.</em>
        </SectionHead>
        <ol className="mt-14">
          <Step
            n="01"
            figure={<CaseGrid />}
            title="Decide in three questions"
            text="Is it urgent? Is it important to you? Will it take more than five minutes? Every task lands in one of six clear groups — do now, schedule it, keep a buffer, or let it wait."
          />
          <Step
            n="02"
            image={IMG.evening}
            alt={ALT.evening}
            title="Log the day, then reflect"
            text="Tick things off and rate how each went. In the evening, one honest question: did you feel happy with how the day went? Add what went well and tomorrow’s one important thing."
            chips={['Ratings', 'Evening check-in', 'Tomorrow’s one thing']}
          />
          <Step
            n="03"
            image={IMG.trail}
            alt={ALT.trail}
            title="See your record, then improve"
            text="Your dashboard shows where your time really went and which days felt good. An 18-question assessment maps six time skills and gives you a two-step plan. Retake it and compare."
            chips={['Dashboard', 'Six skills', 'Growth plan']}
            position="center 35%"
          />
        </ol>
      </section>

      {/* ------------------------------------------------------------ Features grid */}
      <section id="features" aria-labelledby={`${id}-feat`} className="scroll-mt-4 border-t border-ink bg-canvas py-20 md:py-28">
        <div className={WRAP}>
          <SectionHead id={`${id}-feat`}>
            Beyond the list, <em>kept quiet.</em>
          </SectionHead>
          <div className="mt-12 grid gap-px border border-ink bg-ink md:grid-cols-2">
            <Cell image={IMG.posts} alt={ALT.posts} title="Post your progress" text="A private feed for wins, thoughts, questions, photos and videos. Share any post to X or your phone’s share sheet — only when you choose." />
            <Cell image={IMG.stones} alt={ALT.stones} title="A mirror, not a scorecard" text="Tasks per day, day ratings, your urgent/important mix and a 15-week record of the days you logged." />
            <article className="bg-surface p-6 md:p-8">
              <h3 className="display text-[30px] leading-[1]">Know your six skills</h3>
              <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-ink-secondary">An 18-question self-assessment maps them and points to the two worth working on first.</p>
              <ol className="mt-5 grid grid-cols-1 border-t border-ink sm:grid-cols-2 sm:gap-x-6">
                {DIMENSIONS.map((d) => (
                  <li key={d.id} className="border-b border-line py-2 text-[15px] font-semibold">
                    {d.title}
                  </li>
                ))}
              </ol>
            </article>
            <article className="bg-ink p-6 text-white md:p-8">
              <h3 className="display text-[30px] leading-[1]">{TIPS.length} techniques, picked for you.</h3>
              <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-white/80">Discipline and anti-procrastination techniques, each with one small thing to try today. The coach reads your own log and suggests what fits.</p>
              <figure className="mt-6 border-t border-white/30 pt-4">
                <p className="text-[18px] font-semibold">Start with just five minutes</p>
                <p className="mt-1 text-[14.5px] leading-relaxed text-white/80">Commit to five minutes on the task you’ve been avoiding, with permission to stop. Once you’re moving, you may well keep going.</p>
              </figure>
            </article>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Statement */}
      <section aria-label="Our promise" className="bg-accent text-white">
        <div className={cn(WRAP, 'py-20 md:py-28')}>
          <div className="max-w-[1000px]">
            <p className="display text-[44px] leading-[0.92] md:text-[80px]">
              The goal isn’t to do more. <span className="text-ink">It’s to feel in control of your time.</span>
            </p>
            <p className="mt-6 max-w-[52ch] text-[16px] leading-relaxed text-white">No streak shaming, no notifications, no leaderboards. Measure first, then choose deliberately.</p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ FAQ */}
      <section id="faq" aria-labelledby={`${id}-faq`} className={cn(WRAP, 'grid scroll-mt-4 gap-10 py-20 md:grid-cols-[1fr_1.6fr] md:py-28')}>
        <div>
          <h2 id={`${id}-faq`} className="display text-[44px] leading-[0.92] md:text-[60px]">
            Questions people ask
          </h2>
        </div>
        <div className="border-t-[3px] border-ink">
          {[
            ['Where is my data stored?', 'Only in this browser on this device — text in local storage, photos and videos in the browser’s own database. There is no server and nothing is sent anywhere. You can download a backup from the Guide.'],
            ['Do I need an account?', 'No. Open the site and start. Because there’s no account, other devices won’t see your log unless you restore a backup there.'],
            ['Where does the decision rule come from?', 'From the course “Take Charge of Your Time”: three questions — urgent, important to you, more than five minutes — give eight cases, grouped into six clear actions.'],
            ['Where do the coach techniques come from?', 'They are adapted in our own words from study notes on discipline, habits and procrastination. Each one ends with something small you can try today.'],
            ['Can I share my progress?', 'Yes. Posts stay private until you tap Share on one — then you can send it to X, your phone’s share sheet, or copy the text.'],
          ].map(([q, a]) => (
            <details key={q} className="group border-b border-ink">
              <summary className="flex min-h-[68px] cursor-pointer list-none items-center justify-between gap-4 text-[18px] font-semibold [&::-webkit-details-marker]:hidden">
                {q}
                <Plus size={22} className="shrink-0 text-accent transition-transform duration-200 group-open:rotate-45" aria-hidden />
              </summary>
              <p className="pb-6 pr-10 text-[15.5px] leading-relaxed text-ink-secondary">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------ Final CTA + footer */}
      <section aria-labelledby={`${id}-cta`} className="bg-ink text-white">
        <div className="grid md:grid-cols-2">
          <div className="flex flex-col justify-center px-5 py-16 sm:px-8 md:py-24 lg:pl-[max(2rem,calc((100vw-1280px)/2+2rem))]">
            <h2 id={`${id}-cta`} className="display text-[52px] leading-[0.88] md:text-[84px]">
              Start with <span className="text-[#ff6a63]">today.</span>
            </h2>
            <p className="mt-5 max-w-[40ch] text-[16px] leading-relaxed text-white/80">Add your first task in under a minute. Free, private, and yours.</p>
            <div className="mt-8">
              <button type="button" onClick={() => go('today')} className="inline-flex min-h-[54px] items-center gap-2 rounded-[2px] bg-white px-6 text-[16px] font-semibold text-ink hover:bg-accent hover:text-white">
                {onboarded ? 'Open today' : 'Get started'} <ArrowRight size={18} aria-hidden />
              </button>
            </div>
          </div>
          <img src={IMG.morning} alt="" className="h-full min-h-[280px] w-full object-cover" loading="lazy" />
        </div>
        <footer className={cn(WRAP, 'flex flex-wrap items-center justify-between gap-4 border-t border-white/20 py-8 text-[13.5px] text-white/70')}>
          <span className="display text-[18px] uppercase tracking-[-0.02em] text-white">Triage</span>
          <span>No accounts · No tracking · Your data stays on this device</span>
        </footer>
      </section>
    </div>
  );
}

function BigButton({ children, solid, onClick, type = 'button' }: { children: ReactNode; solid?: boolean; onClick?: () => void; type?: 'button' | 'submit' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-[54px] shrink-0 items-center justify-center gap-2 rounded-[2px] px-6 text-[16px] font-semibold transition-colors',
        solid ? 'bg-ink text-white hover:bg-accent' : 'border border-ink bg-white/70 text-ink hover:bg-ink hover:text-white',
      )}
    >
      {children}
    </button>
  );
}

function SectionHead({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div className="border-t-[3px] border-ink pt-5">
      <h2 id={id} className="display max-w-[18ch] text-[44px] leading-[0.92] md:text-[72px]">
        {children}
      </h2>
    </div>
  );
}

function Step({ n, image, alt, figure, title, text, chips, position = 'center' }: { n: string; image?: string; alt?: string; figure?: ReactNode; title: string; text: string; chips?: string[]; position?: string }) {
  return (
    <li className="grid gap-6 border-t border-ink py-10 md:grid-cols-[1fr_1.4fr_1.6fr] md:gap-10">
      <p className="display text-[72px] leading-[0.8] text-accent md:text-[112px]">{n}</p>
      <div>
        <h3 className="display text-[30px] leading-[1] md:text-[38px]">{title}</h3>
        <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-ink-secondary">{text}</p>
        {chips && <ul className="mt-5 flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <li key={c} className="border border-ink px-2.5 py-1 text-[13px] font-semibold">
              {c}
            </li>
          ))}
        </ul>}
      </div>
      {figure ?? <img src={image} alt={alt} className="aspect-[3/2] w-full bg-surface-muted object-cover" style={{ objectPosition: position }} loading="lazy" />}
    </li>
  );
}

function Cell({ image, alt, title, text }: { image: string; alt: string; title: string; text: string }) {
  return (
    <article className="flex flex-col bg-surface">
      <img src={image} alt={alt} className="aspect-[16/10] w-full object-cover" loading="lazy" />
      <div className="p-6 md:p-8">
        <h3 className="display text-[30px] leading-[1]">{title}</h3>
        <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-ink-secondary">{text}</p>
      </div>
    </article>
  );
}

/** The product's own rule as a figure: urgent × important, each split by "more than five minutes". */
function CaseGrid() {
  const cell = (urgent: boolean, important: boolean, moreThanFive: boolean) => {
    const r = getTriageRecommendation({ urgent, important, moreThanFive });
    const hot = urgent && important;
    return (
      <div className={cn('flex min-h-[78px] flex-col justify-between p-2.5', hot ? 'bg-accent text-white' : 'bg-surface text-ink')}>
        <span className={cn('text-[12px] font-semibold', hot ? 'text-white' : 'text-ink-secondary')}>{moreThanFive ? 'Over 5 min' : '5 min or less'}</span>
        <span className="text-[14px] font-bold leading-tight">{r.action.replace(' — or reserve a buffer if it recurs', ' (or a buffer)')}</span>
      </div>
    );
  };
  const quad = (urgent: boolean, important: boolean) => (
    <div className="grid grid-cols-2 gap-px bg-ink">
      {cell(urgent, important, false)}
      {cell(urgent, important, true)}
    </div>
  );
  return (
    <figure aria-label="The eight cases: urgent or not, important or not, five minutes or more">
      <div className="grid grid-cols-[auto_1fr_1fr] text-[13px] font-semibold">
        <span />
        <span className="pb-1.5">Urgent</span>
        <span className="pb-1.5 pl-2">Not urgent</span>
        <span className="pr-2 pt-1 [writing-mode:vertical-rl] rotate-180 text-right">Important</span>
        <div className="border border-ink">{quad(true, true)}</div>
        <div className="border border-l-0 border-ink">{quad(false, true)}</div>
        <span className="pr-2 pt-1 [writing-mode:vertical-rl] rotate-180 text-right">Not important</span>
        <div className="border border-t-0 border-ink">{quad(true, false)}</div>
        <div className="border border-l-0 border-t-0 border-ink">{quad(false, false)}</div>
      </div>
      <figcaption className="mt-2 text-[13px] text-ink-secondary">Every task lands in one of these eight cases. Red is the only one that can’t wait.</figcaption>
    </figure>
  );
}
