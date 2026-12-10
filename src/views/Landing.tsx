import { useId, useState, type ReactNode } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { LogoMark } from '@/components/LogoMark';
import { ScoreRing } from '@/components/charts';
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
              ['01', 'How it works', '#how-it-works'],
              ['02', 'Features', '#features'],
              ['03', 'Questions', '#faq'],
            ].map(([n, label, sel]) => (
              <button key={sel} type="button" onClick={() => scrollTo(sel)} className="flex min-h-[44px] items-center gap-2 text-[14px] font-semibold text-ink-secondary hover:text-ink">
                <span className="tabular text-[11px] text-accent">{n}</span>
                {label}
              </button>
            ))}
          </nav>
          {onboarded && (
            <button type="button" onClick={() => go('today')} className="min-h-[44px] rounded-[2px] bg-ink px-5 text-[14.5px] font-semibold text-white hover:bg-accent">
              Open the app
            </button>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------------ Hero */}
      <section className="relative isolate overflow-hidden border-b border-ink" aria-labelledby={`${id}-h`}>
        <img src={IMG.hero} alt={ALT.hero} className="absolute inset-0 -z-10 hidden h-full w-full object-cover object-[85%_center] md:block" fetchPriority="high" />
        <div aria-hidden className="absolute inset-0 -z-10 hidden bg-[linear-gradient(to_right,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.7)_42%,rgba(255,255,255,0)_62%)] md:block" />
        <div className={cn(WRAP, 'flex flex-col justify-between gap-10 py-10 md:min-h-[calc(100svh-61px)] md:py-14')}>
          <p className="anim-rise flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.14em]">
            <span aria-hidden className="h-3 w-3 bg-accent" /> A calm daily companion — free and private
          </p>
          <div className="max-w-[720px]">
            <h1 id={`${id}-h`} className="display anim-rise text-[58px] leading-[0.86] sm:text-[88px] lg:text-[120px]">
              Decide what matters.
              <br />
              <em>Without the overwhelm.</em>
            </h1>
            <p className="anim-rise mt-7 max-w-[44ch] text-[17px] leading-relaxed text-ink-secondary">
              Three quick questions sort every task. Log your day, reflect in the evening, and watch your record — and your skills — grow.
            </p>

            {onboarded ? (
              <div className="anim-rise mt-8 flex flex-wrap gap-3">
                <BigButton onClick={() => go('today')} solid>
                  Open today <ArrowRight size={18} aria-hidden />
                </BigButton>
                <BigButton onClick={() => go('assess')}>Retake the assessment</BigButton>
              </div>
            ) : (
              <form
                className="anim-rise mt-8 max-w-[560px]"
                onSubmit={(e) => {
                  e.preventDefault();
                  go('today');
                }}
              >
                <label htmlFor={`${id}-n`} className="text-[13px] font-semibold uppercase tracking-[0.1em]">
                  What should we call you? <span className="font-medium normal-case tracking-normal text-ink-quiet">(optional)</span>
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
        <img src={IMG.heroSm} alt={ALT.hero} className="block aspect-[16/9] w-full border-t border-ink object-cover object-right md:hidden" />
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
              <span className="tabular text-[12px] font-semibold text-accent">{String(i + 1).padStart(2, '0')}</span>
              <span className="mt-2 block text-[16px] font-semibold">{t}</span>
              <span className="mt-0.5 block text-[14px] leading-snug text-ink-secondary">{d}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------------ How it works */}
      <section id="how-it-works" aria-labelledby={`${id}-how`} className={cn(WRAP, 'scroll-mt-4 py-20 md:py-28')}>
        <SectionHead n="01" label="How it works" id={`${id}-how`}>
          A loop you can keep, <em>one day at a time.</em>
        </SectionHead>
        <ol className="mt-14">
          <Step
            n="01"
            image={IMG.midday}
            alt={ALT.midday}
            title="Decide in three questions"
            text="Is it urgent? Is it important to you? Will it take more than five minutes? Every task lands in one of six clear groups — do now, schedule it, keep a buffer, or let it wait."
            chips={['Do now', 'Attend to soon', 'Schedule it', 'Interruption buffer', 'After important work', 'Brief breaks']}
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
          <SectionHead n="02" label="Features" id={`${id}-feat`}>
            Built to help you <em>follow through.</em>
          </SectionHead>
          <div className="mt-12 grid gap-px border border-ink bg-ink md:grid-cols-2">
            <Cell image={IMG.posts} alt={ALT.posts} n="A" title="Post your progress" text="A private feed for wins, thoughts, questions, photos and videos. Share any post to X or your phone’s share sheet — only when you choose." />
            <Cell image={IMG.stones} alt={ALT.stones} n="B" title="A mirror, not a scorecard" text="Tasks per day, day ratings, your urgent/important mix and a 15-week record of the days you logged." />
            <article className="flex flex-col justify-between gap-6 bg-surface p-6 sm:flex-row sm:items-center md:p-8">
              <div>
                <p className="tabular text-[12px] font-semibold text-accent">C</p>
                <h3 className="display mt-2 text-[30px] leading-[1]">Know your six skills</h3>
                <p className="mt-3 max-w-[36ch] text-[15px] leading-relaxed text-ink-secondary">Prioritising, investing in what matters, interruptions, small loops, reflection, rest.</p>
              </div>
              <ScoreRing value={72} size={112} label="Example score" />
            </article>
            <article className="bg-ink p-6 text-white md:p-8">
              <p className="tabular text-[12px] font-semibold text-[#ff6a63]">D</p>
              <h3 className="display mt-2 text-[30px] leading-[1]">{TIPS.length} techniques, picked for you.</h3>
              <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-white/80">Discipline and anti-procrastination techniques, each with one small thing to try today. The coach reads your own log and suggests what fits.</p>
              <figure className="mt-6 border-l-[3px] border-accent pl-4">
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-white/70">Anti-procrastination</p>
                <p className="mt-1 text-[18px] font-semibold">Start with just five minutes</p>
                <p className="mt-1 text-[14.5px] leading-relaxed text-white/80">Commit to five minutes on the task you’ve been avoiding, with permission to stop. Once you’re moving, you may well keep going.</p>
              </figure>
            </article>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Statement */}
      <section aria-label="Our promise" className="bg-accent text-white">
        <div className={cn(WRAP, 'grid gap-8 py-20 md:grid-cols-[1fr_3fr] md:py-28')}>
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em]">Our promise</p>
          <div>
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
          <p className="flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.14em]">
            <span className="tabular text-accent">03</span>
            <span aria-hidden className="h-px w-6 bg-ink" />
            Questions
          </p>
          <h2 id={`${id}-faq`} className="display mt-5 text-[44px] leading-[0.92] md:text-[60px]">
            Asked <em>&amp; answered.</em>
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
              Tomorrow starts <span className="text-[#ff6a63]">tonight.</span>
            </h2>
            <p className="mt-5 max-w-[40ch] text-[16px] leading-relaxed text-white/80">Add your first task in under a minute. Free, private, and yours.</p>
            <div className="mt-8">
              <button type="button" onClick={() => go('today')} className="inline-flex min-h-[54px] items-center gap-2 rounded-[2px] bg-white px-6 text-[16px] font-semibold text-ink hover:bg-accent hover:text-white">
                {onboarded ? 'Open today' : 'Start your first day'} <ArrowRight size={18} aria-hidden />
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

function SectionHead({ n, label, id, children }: { n: string; label: string; id: string; children: ReactNode }) {
  return (
    <div className="grid gap-5 border-t-[3px] border-ink pt-5 md:grid-cols-[1fr_3fr]">
      <p className="flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.14em]">
        <span className="tabular text-accent">{n}</span>
        <span aria-hidden className="h-px w-6 bg-ink" />
        {label}
      </p>
      <h2 id={id} className="display max-w-[16ch] text-[44px] leading-[0.92] md:text-[72px]">
        {children}
      </h2>
    </div>
  );
}

function Step({ n, image, alt, title, text, chips, position = 'center' }: { n: string; image: string; alt: string; title: string; text: string; chips: string[]; position?: string }) {
  return (
    <li className="grid gap-6 border-t border-ink py-10 md:grid-cols-[1fr_1.4fr_1.6fr] md:gap-10">
      <p className="display text-[72px] leading-[0.8] text-accent md:text-[112px]">{n}</p>
      <div>
        <h3 className="display text-[30px] leading-[1] md:text-[38px]">{title}</h3>
        <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-ink-secondary">{text}</p>
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <li key={c} className="border border-ink px-2.5 py-1 text-[12.5px] font-semibold uppercase tracking-[0.06em]">
              {c}
            </li>
          ))}
        </ul>
      </div>
      <img src={image} alt={alt} className="aspect-[3/2] w-full bg-surface-muted object-cover" style={{ objectPosition: position }} loading="lazy" />
    </li>
  );
}

function Cell({ image, alt, n, title, text }: { image: string; alt: string; n: string; title: string; text: string }) {
  return (
    <article className="flex flex-col bg-surface">
      <img src={image} alt={alt} className="aspect-[16/10] w-full object-cover" loading="lazy" />
      <div className="p-6 md:p-8">
        <p className="tabular text-[12px] font-semibold text-accent">{n}</p>
        <h3 className="display mt-2 text-[30px] leading-[1]">{title}</h3>
        <p className="mt-3 max-w-[44ch] text-[15px] leading-relaxed text-ink-secondary">{text}</p>
      </div>
    </article>
  );
}
