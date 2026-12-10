import { useId, useState } from 'react';
import { ArrowRight, ChevronDown, CloudOff, Lock, Sparkles, UserX } from 'lucide-react';
import { LogoMark } from '@/components/LogoMark';
import { ScoreRing } from '@/components/charts';
import { IMG } from '@/assets/images';
import { NAME_MAX } from '@/lib/store';
import { TIPS } from '@/lib/tips';
import { cn } from '@/lib/cn';

type Next = 'today' | 'assess';

/**
 * The public front page. First-time visitors land here (it replaces the old welcome screen);
 * returning users reach it from the logo at #/home.
 */
export function Landing({ onboarded, name: savedName, onStart }: { onboarded: boolean; name: string; onStart: (name: string, next: Next) => void }) {
  const id = useId();
  const [name, setName] = useState(savedName);
  const go = (next: Next) => onStart(name.trim(), next);
  const scrollTo = (sel: string) => document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="bg-canvas text-ink">
      {/* ------------------------------------------------------------ Hero */}
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink text-white" aria-labelledby={`${id}-h`}>
        <picture>
          <source media="(max-width: 767px)" srcSet={IMG.heroSm} />
          <img src={IMG.hero} alt="Someone writing in a notebook at a sunlit table in the morning" className="absolute inset-0 -z-10 h-full w-full object-cover object-[72%_center] md:object-center" fetchPriority="high" />
        </picture>
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(24,18,12,0.92)_0%,rgba(24,18,12,0.55)_45%,rgba(24,18,12,0.25)_100%)] md:bg-[linear-gradient(to_right,rgba(24,18,12,0.88)_0%,rgba(24,18,12,0.55)_42%,rgba(24,18,12,0)_75%)]" />

        <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between gap-4 px-5 pt-[max(18px,env(safe-area-inset-top))] sm:px-8">
          <a href="#/home" className="flex min-h-[44px] items-center gap-2.5" aria-label="Triage home">
            <LogoMark size={30} />
            <span className="display text-[26px] leading-none text-white">Triage</span>
          </a>
          <nav aria-label="Page" className="hidden items-center gap-1 md:flex">
            {[
              ['How it works', '#how-it-works'],
              ['Features', '#features'],
              ['Questions', '#faq'],
            ].map(([label, sel]) => (
              <button key={sel} type="button" onClick={() => scrollTo(sel)} className="min-h-[44px] rounded-full px-4 text-[14.5px] font-medium text-white/85 hover:text-white">
                {label}
              </button>
            ))}
          </nav>
          {onboarded && (
            <button type="button" onClick={() => go('today')} className="min-h-[44px] rounded-full bg-[#fffdf9] px-5 text-[14.5px] font-semibold text-ink hover:bg-white">
              Open the app
            </button>
          )}
        </div>

        <div className="mx-auto flex w-full max-w-[1240px] flex-1 items-end px-5 pb-12 pt-24 sm:px-8 md:items-center md:pb-20">
          <div className="max-w-[620px]">
            <p className="anim-rise inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[13px] font-medium text-white/90 backdrop-blur-md">
              <Sparkles size={14} aria-hidden /> A calm daily companion — free and private
            </p>
            <h1 id={`${id}-h`} className="display anim-rise mt-5 text-[54px] leading-[0.95] text-white sm:text-[72px] lg:text-[88px]">
              Decide what matters.
              <br />
              <em className="text-[#f3c9ad]">Without the overwhelm.</em>
            </h1>
            <p className="anim-rise mt-5 max-w-[46ch] text-[17px] leading-relaxed text-white/90">
              Three quick questions sort every task. Log your day, reflect in the evening, and watch your record — and your skills — grow.
            </p>

            {onboarded ? (
              <div className="anim-rise mt-8 flex flex-wrap gap-3">
                <HeroButton onClick={() => go('today')} solid>
                  Open today <ArrowRight size={18} aria-hidden />
                </HeroButton>
                <HeroButton onClick={() => go('assess')}>Retake the assessment</HeroButton>
              </div>
            ) : (
              <form
                className="anim-rise mt-8 max-w-[520px]"
                onSubmit={(e) => {
                  e.preventDefault();
                  go('today');
                }}
              >
                <label htmlFor={`${id}-n`} className="text-[14px] font-medium text-white/90">
                  What should we call you? <span className="text-white/70">(optional)</span>
                </label>
                <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id={`${id}-n`}
                    value={name}
                    maxLength={NAME_MAX}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your first name"
                    autoComplete="given-name"
                    className="min-h-[52px] w-full rounded-full border border-white/30 bg-white/12 px-5 text-[16px] text-white placeholder:text-white/65 backdrop-blur-md focus:border-white focus:outline-none sm:flex-1"
                  />
                  <HeroButton type="submit" solid>
                    Start with today
                  </HeroButton>
                </div>
                <button type="button" onClick={() => go('assess')} className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-[15px] font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">
                  Or take the 3-minute assessment <ArrowRight size={16} aria-hidden />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Trust strip */}
      <section aria-label="Why it feels safe" className="border-b border-line bg-surface">
        <ul className="mx-auto grid max-w-[1240px] grid-cols-2 gap-x-6 gap-y-5 px-5 py-7 sm:px-8 md:grid-cols-4">
          {[
            [Lock, 'Private by design', 'Nothing leaves this browser.'],
            [UserX, 'No account', 'No sign-up, no email, no password.'],
            [CloudOff, 'Works offline', 'Even as a single downloaded file.'],
            [Sparkles, 'Grounded in a course', 'The eight-case rule, not guesswork.'],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof Lock;
            return (
              <li key={t as string} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-strong">
                  <I size={17} aria-hidden />
                </span>
                <span>
                  <span className="block text-[15px] font-semibold">{t as string}</span>
                  <span className="block text-[13.5px] leading-snug text-ink-secondary">{d as string}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ------------------------------------------------------------ How it works */}
      <section id="how-it-works" aria-labelledby={`${id}-how`} className="mx-auto max-w-[1240px] scroll-mt-6 px-5 py-20 sm:px-8 md:py-28">
        <p className="eyebrow text-accent-strong">How it works</p>
        <h2 id={`${id}-how`} className="display mt-3 max-w-[16ch] text-[44px] leading-[1] md:text-[64px]">
          A loop you can keep, <em>one day at a time.</em>
        </h2>
        <ol className="mt-14 flex flex-col gap-16 md:gap-24">
          <Step
            n="01"
            image={IMG.midday}
            alt="Sticky notes sorted into four colour groups on a desk"
            title="Decide in three questions"
            text="Is it urgent? Is it important to you? Will it take more than five minutes? Every task lands in one of six clear groups — do now, schedule it, keep a buffer, or let it wait."
            chips={['Do now', 'Attend to soon', 'Schedule it', 'Interruption buffer', 'After important work', 'Brief breaks']}
          />
          <Step
            n="02"
            image={IMG.evening}
            alt="A journal and a cup of tea under a warm lamp in the evening"
            title="Log the day, then reflect"
            text="Tick things off and rate how each went. In the evening, one honest question: did you feel happy with how the day went? Add what went well and tomorrow’s one important thing."
            chips={['Ratings', 'Evening check-in', 'Tomorrow’s one thing']}
            flip
          />
          <Step
            n="03"
            image={IMG.trail}
            alt="A walker on a winding trail through hills at sunrise"
            title="See your record, then improve"
            text="Your dashboard shows where your time really went and which days felt good. An 18-question assessment maps six time skills and gives you a two-step plan. Retake it and compare."
            chips={['Dashboard', 'Six skills', 'Growth plan']}
            tall
          />
        </ol>
      </section>

      {/* ------------------------------------------------------------ Features bento */}
      <section id="features" aria-labelledby={`${id}-feat`} className="scroll-mt-6 bg-surface py-20 md:py-28">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <p className="eyebrow text-accent-strong">Everything in one calm place</p>
          <h2 id={`${id}-feat`} className="display mt-3 max-w-[18ch] text-[44px] leading-[1] md:text-[64px]">
            Built to help you <em>actually</em> follow through.
          </h2>
          <div className="mt-12 grid gap-4 md:grid-cols-6">
            <Bento className="md:col-span-3 md:row-span-2" image={IMG.posts} alt="Hands photographing a finished notebook page at a café" title="Post your progress" text="A private feed for wins, thoughts, questions, photos and videos. Share any post to X or your phone’s share sheet — only when you choose." tall />
            <Bento className="md:col-span-3" image={IMG.stones} alt="Balanced stones on a misty lake shore" title="A mirror, not a scorecard" text="Tasks per day, day ratings, your urgent/important mix and a 15-week record." />
            <article className="card flex flex-col justify-between gap-6 p-6 md:col-span-3 md:flex-row md:items-center">
              <div>
                <h3 className="display text-[30px] leading-tight">Know your six skills</h3>
                <p className="mt-2 max-w-[36ch] text-[15px] leading-relaxed text-ink-secondary">Prioritising, investing in what matters, interruptions, small loops, reflection, rest.</p>
              </div>
              <ScoreRing value={72} size={112} label="Example score" />
            </article>
            <article className="relative isolate overflow-hidden rounded-[var(--radius-card)] bg-ink p-6 text-white md:col-span-6 md:p-10">
              <img src={IMG.reading} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-35" loading="lazy" />
              <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(24,18,12,0.92),rgba(24,18,12,0.6))]" />
              <div className="grid gap-8 md:grid-cols-[1fr_1.1fr] md:items-center">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-white/80">Coach</p>
                  <h3 className="display mt-2 text-[38px] leading-[1] md:text-[52px]">{TIPS.length} techniques, picked for you.</h3>
                  <p className="mt-3 max-w-[44ch] text-[15.5px] leading-relaxed text-white/85">Discipline and anti-procrastination techniques, each with one small thing to try today. The coach reads your own log — tasks that keep waiting, days that felt heavy — and suggests what fits.</p>
                </div>
                <figure className="rounded-[20px] border border-white/20 bg-white/10 p-5 backdrop-blur-md">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#f3c9ad]">Anti-procrastination</p>
                  <p className="display mt-2 text-[28px] leading-tight">Start with just five minutes</p>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-white/85">Commit to five minutes on the task you’ve been avoiding, with permission to stop. Once you’re moving, you may well keep going.</p>
                </figure>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ Statement band */}
      <section aria-label="Our promise" className="relative isolate overflow-hidden">
        <img src={IMG.stones} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" loading="lazy" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[rgba(245,240,232,0.55)]" />
        <div className="mx-auto max-w-[1000px] px-5 py-24 text-center sm:px-8 md:py-36">
          <p className="display text-[40px] leading-[1.05] text-ink md:text-[64px]">
            The goal isn’t to do more. <em className="text-accent-strong">It’s to feel in control of your time.</em>
          </p>
          <p className="mx-auto mt-5 max-w-[52ch] text-[15.5px] leading-relaxed text-ink-secondary">No streak shaming, no notifications, no leaderboards. Measure first, then choose deliberately.</p>
        </div>
      </section>

      {/* ------------------------------------------------------------ FAQ */}
      <section id="faq" aria-labelledby={`${id}-faq`} className="mx-auto max-w-[880px] scroll-mt-6 px-5 py-20 sm:px-8 md:py-28">
        <h2 id={`${id}-faq`} className="display text-[44px] leading-[1] md:text-[56px]">
          Questions, <em>answered.</em>
        </h2>
        <div className="mt-10 divide-y divide-line border-y border-line">
          {[
            ['Where is my data stored?', 'Only in this browser on this device — text in local storage, photos and videos in the browser’s own database. There is no server and nothing is sent anywhere. You can download a backup from the Guide.'],
            ['Do I need an account?', 'No. Open the site and start. Because there’s no account, other devices won’t see your log unless you restore a backup there.'],
            ['Where does the decision rule come from?', 'From the course “Take Charge of Your Time”: three questions — urgent, important to you, more than five minutes — give eight cases, grouped into six clear actions.'],
            ['Where do the coach techniques come from?', 'They are adapted in our own words from study notes on discipline, habits and procrastination. Each one ends with something small you can try today.'],
            ['Can I share my progress?', 'Yes. Posts stay private until you tap Share on one — then you can send it to X, your phone’s share sheet, or copy the text.'],
          ].map(([q, a]) => (
            <details key={q} className="group py-1">
              <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-4 text-[18px] font-semibold [&::-webkit-details-marker]:hidden">
                {q}
                <ChevronDown size={20} className="shrink-0 text-ink-quiet transition-transform duration-200 group-open:rotate-180" aria-hidden />
              </summary>
              <p className="pb-6 pr-8 text-[15.5px] leading-relaxed text-ink-secondary">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------ Final CTA + footer */}
      <section aria-labelledby={`${id}-cta`} className="px-5 pb-6 sm:px-8">
        <div className="relative isolate mx-auto max-w-[1240px] overflow-hidden rounded-[32px] bg-ink px-6 py-16 text-center text-white md:py-24">
          <img src={IMG.morning} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-40" loading="lazy" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(24,18,12,0.55),rgba(24,18,12,0.88))]" />
          <h2 id={`${id}-cta`} className="display text-[44px] leading-[1] md:text-[68px]">
            Tomorrow starts <em className="text-[#f3c9ad]">tonight.</em>
          </h2>
          <p className="mx-auto mt-4 max-w-[44ch] text-[16px] leading-relaxed text-white/85">Add your first task in under a minute. Free, private, and yours.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <HeroButton onClick={() => go('today')} solid>
              {onboarded ? 'Open today' : 'Start your first day'} <ArrowRight size={18} aria-hidden />
            </HeroButton>
          </div>
        </div>
        <footer className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 py-8 text-[13.5px] text-ink-secondary">
          <span className="flex items-center gap-2">
            <LogoMark size={22} />
            <span className="display text-[20px] text-ink">Triage</span>
          </span>
          <span>No accounts · No tracking · Your data stays on this device</span>
        </footer>
      </section>
    </div>
  );
}

function HeroButton({ children, solid, onClick, type = 'button' }: { children: React.ReactNode; solid?: boolean; onClick?: () => void; type?: 'button' | 'submit' }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-full px-6 text-[16px] font-semibold transition-colors',
        solid ? 'bg-[#fffdf9] text-ink hover:bg-white' : 'border border-white/35 bg-white/10 text-white backdrop-blur-md hover:bg-white/20',
      )}
    >
      {children}
    </button>
  );
}

function Step({ n, image, alt, title, text, chips, flip, tall }: { n: string; image: string; alt: string; title: string; text: string; chips: string[]; flip?: boolean; tall?: boolean }) {
  return (
    <li className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
      <div className={cn('overflow-hidden rounded-[28px] bg-surface-muted shadow-[0_24px_60px_-30px_rgba(60,35,15,0.45)]', flip && 'md:order-2')}>
        <img src={image} alt={alt} className={cn('w-full object-cover', tall ? 'aspect-[4/5] max-h-[560px]' : 'aspect-[3/2]')} loading="lazy" />
      </div>
      <div className={cn(flip && 'md:order-1')}>
        <p className="display text-[64px] leading-none text-accent md:text-[88px]">{n}</p>
        <h3 className="display mt-3 text-[34px] leading-[1.05] md:text-[44px]">{title}</h3>
        <p className="mt-4 max-w-[48ch] text-[16.5px] leading-relaxed text-ink-secondary">{text}</p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {chips.map((c) => (
            <li key={c} className="rounded-full border border-line-strong bg-surface px-3.5 py-1.5 text-[13.5px] font-medium text-ink">
              {c}
            </li>
          ))}
        </ul>
      </div>
    </li>
  );
}

function Bento({ image, alt, title, text, className, tall }: { image: string; alt: string; title: string; text: string; className?: string; tall?: boolean }) {
  return (
    <article className={cn('relative isolate flex flex-col justify-end overflow-hidden rounded-[var(--radius-card)] bg-ink p-6 text-white', tall ? 'min-h-[420px] md:min-h-[560px]' : 'min-h-[260px]', className)}>
      <img src={image} alt={alt} className="absolute inset-0 -z-10 h-full w-full object-cover" loading="lazy" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgba(24,18,12,0.88)_0%,rgba(24,18,12,0.35)_55%,rgba(24,18,12,0)_100%)]" />
      <h3 className="display text-[34px] leading-[1.02]">{title}</h3>
      <p className="mt-2 max-w-[40ch] text-[15px] leading-relaxed text-white/88">{text}</p>
    </article>
  );
}
