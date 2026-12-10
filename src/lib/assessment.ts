/**
 * Self-assessment: six time-management skills drawn from the course "Take Charge of Your Time"
 * (Module 1, Units 2–3). Each question has four options scored 0–3; a skill's score is 0–100.
 * It is a mirror for reflection, not a diagnosis — the wording stays calm and practical.
 */

export type DimensionId = 'prioritise' | 'invest' | 'interrupt' | 'focus' | 'measure' | 'balance';

export interface Dimension {
  id: DimensionId;
  title: string;
  short: string;
  blurb: string;
  /** Concrete practices, each tied to something the course recommends. */
  practices: Array<{ title: string; detail: string; link?: 'today' | 'dashboard' | 'guide' }>;
}

export const DIMENSIONS: Dimension[] = [
  {
    id: 'prioritise',
    title: 'Prioritising',
    short: 'Prioritise',
    blurb: 'Telling what is urgent from what actually matters to you, before you act.',
    practices: [
      { title: 'Run every new task through the three questions', detail: 'Urgent? Important to you? More than five minutes? Add it on Today and let the case decide where it goes.', link: 'today' },
      { title: 'Use your own definition of important', detail: 'Something can matter to your company or family and still not be important to you. Be honest in your answers.' },
      { title: 'Pause when everything feels urgent', detail: 'Ask whether it only seems urgent. Don’t drop something more critical for it.' },
    ],
  },
  {
    id: 'invest',
    title: 'Investing in what matters',
    short: 'Invest',
    blurb: 'Making time for important, not-urgent things — health, learning, relationships — before they become crises.',
    practices: [
      { title: 'Give one important habit a fixed slot', detail: 'Exercise, reading, writing or meditation: put it in your calendar or routine, the same time each day.' },
      { title: 'Do short meaningful tasks now', detail: 'If it matters and takes five minutes or less — a call to your parents — do it now instead of waiting for a free moment.', link: 'today' },
      { title: 'Watch your important share', detail: 'Check how much of your logged work sits in “Important, not urgent” on the dashboard.', link: 'dashboard' },
    ],
  },
  {
    id: 'interrupt',
    title: 'Handling interruptions',
    short: 'Interruptions',
    blurb: 'Dealing with urgent-but-unimportant demands without letting them take over the day.',
    practices: [
      { title: 'Notice which interruptions recur', detail: 'When you log an urgent, not-important task over five minutes, answer whether it happens regularly.', link: 'today' },
      { title: 'Reserve a buffer sized from your own data', detail: 'For recurring interruptions, keep a repeatable block — 15, 30, 45 or 60 minutes, based on how long they really take you.' },
      { title: 'Handle one-offs after important work', detail: 'Occasional urgent-but-unimportant requests get done once the important things have had their time.' },
    ],
  },
  {
    id: 'focus',
    title: 'Closing small loops',
    short: 'Small loops',
    blurb: 'Clearing quick tasks so they stop pulling at your attention, and meeting real urgency calmly.',
    practices: [
      { title: 'Five minutes or less? Do it and be done', detail: 'Quick tasks that are urgent or important land in “Do now”. Clear that group first each day.', link: 'today' },
      { title: 'Attend to big urgent work soon — not blindly', detail: 'Urgent and important but long: give it time within the half-hour, hour or two its urgency really demands.' },
      { title: 'Carry open tasks forward deliberately', detail: 'Each morning, move yesterday’s open tasks to today or let them go — don’t let them linger unseen.', link: 'today' },
    ],
  },
  {
    id: 'measure',
    title: 'Measuring & reflecting',
    short: 'Reflect',
    blurb: 'Knowing where your time actually goes, and looking back to learn from it.',
    practices: [
      { title: 'Log your days for 10 days', detail: 'The course asks for a 10-day record before drawing conclusions; 30 days gives stronger clues.', link: 'today' },
      { title: 'Answer “How did the day go?” each evening', detail: 'A Yes/No on whether you felt happy, plus a line on why, is enough.', link: 'today' },
      { title: 'Compare happy days with the others', detail: 'Once you have a few of each, the dashboard shows how your mix differed. A clue, not a target.', link: 'dashboard' },
    ],
  },
  {
    id: 'balance',
    title: 'Rest & control',
    short: 'Balance',
    blurb: 'Resting without guilt, choosing leisure deliberately, and feeling in control of your time.',
    practices: [
      { title: 'Take brief breaks without guilt', detail: 'Short and harmless counts as a break, not a failure. Nobody is productive every minute.' },
      { title: 'Choose leisure after important work', detail: 'Series, scrolling, friends: not forbidden — picked consciously once the important things had their time.' },
      { title: 'Leave open space in your day', detail: 'Plan the activities under your control and keep room for the unpredictable demands of others.' },
    ],
  },
];

export interface Question {
  id: string;
  dimension: DimensionId;
  text: string;
  /** Four options in display order; `score` is 0–3. */
  options: Array<{ label: string; score: 0 | 1 | 2 | 3 }>;
}

export const QUESTIONS: Question[] = [
  // Prioritising
  {
    id: 'p1',
    dimension: 'prioritise',
    text: 'A new request lands while you’re in the middle of something. What do you usually do?',
    options: [
      { label: 'Switch to it straight away', score: 0 },
      { label: 'Do whichever feels more pressing', score: 1 },
      { label: 'Note it and decide later', score: 2 },
      { label: 'Ask: is it urgent, and does it matter to me?', score: 3 },
    ],
  },
  {
    id: 'p2',
    dimension: 'prioritise',
    text: 'On a typical morning, how clear are you about which tasks actually matter to you?',
    options: [
      { label: 'Rarely clear', score: 0 },
      { label: 'Sometimes', score: 1 },
      { label: 'Usually', score: 2 },
      { label: 'Almost always — I could name them', score: 3 },
    ],
  },
  {
    id: 'p3',
    dimension: 'prioritise',
    text: 'When everything feels urgent, how often do you stop to ask whether it’s really important?',
    options: [
      { label: 'Almost never', score: 0 },
      { label: 'Occasionally', score: 1 },
      { label: 'Often', score: 2 },
      { label: 'Almost always', score: 3 },
    ],
  },
  // Investing
  {
    id: 'i1',
    dimension: 'invest',
    text: 'In the last week, how often did you spend time on something important that nobody was pushing you to do — exercise, reading, learning, a hobby?',
    options: [
      { label: 'Not at all', score: 0 },
      { label: 'Once or twice', score: 1 },
      { label: 'Three or four days', score: 2 },
      { label: 'Most days', score: 3 },
    ],
  },
  {
    id: 'i2',
    dimension: 'invest',
    text: 'Do those important-but-not-urgent activities have a fixed place in your calendar or routine?',
    options: [
      { label: 'No — they happen if time is left', score: 0 },
      { label: 'One or two have a loose slot', score: 1 },
      { label: 'Most have a regular slot', score: 2 },
      { label: 'Yes, and I protect those slots', score: 3 },
    ],
  },
  {
    id: 'i3',
    dimension: 'invest',
    text: 'A quick, meaningful task comes to mind — like calling a parent. What usually happens?',
    options: [
      { label: 'I postpone it until I’m free, and often forget', score: 0 },
      { label: 'I add it to a list for later', score: 1 },
      { label: 'I get to it later the same day', score: 2 },
      { label: 'If it takes five minutes or less, I do it now', score: 3 },
    ],
  },
  // Interruptions
  {
    id: 'u1',
    dimension: 'interrupt',
    text: 'How predictable are the interruptions in your day — calls, pings, requests?',
    options: [
      { label: 'I’ve never really looked', score: 0 },
      { label: 'They feel random', score: 1 },
      { label: 'I know roughly when they come', score: 2 },
      { label: 'I know their rhythm and plan for it', score: 3 },
    ],
  },
  {
    id: 'u2',
    dimension: 'interrupt',
    text: 'An urgent but unimportant request will take about 30 minutes, and it’s a one-off. You usually…',
    options: [
      { label: 'Drop everything and do it now', score: 0 },
      { label: 'Keep pushing it back until it becomes a problem', score: 1 },
      { label: 'Squeeze it into the next gap', score: 2 },
      { label: 'Do it once the important work has had its time', score: 3 },
    ],
  },
  {
    id: 'u3',
    dimension: 'interrupt',
    text: 'Do you keep a buffer of time for urgent work that keeps coming back?',
    options: [
      { label: 'No', score: 0 },
      { label: 'I mean to, but it gets eaten', score: 1 },
      { label: 'Sometimes', score: 2 },
      { label: 'Yes, sized from how long it really takes', score: 3 },
    ],
  },
  // Small loops
  {
    id: 'f1',
    dimension: 'focus',
    text: 'Small tasks of five minutes or less — a reply, a booking, a form…',
    options: [
      { label: 'Pile up for days', score: 0 },
      { label: 'Get done in bursts when they’ve piled up', score: 1 },
      { label: 'Mostly get cleared the same day', score: 2 },
      { label: 'Get done right away, so they don’t nag me', score: 3 },
    ],
  },
  {
    id: 'f2',
    dimension: 'focus',
    text: 'While you work, how often do unfinished small things pull at your attention?',
    options: [
      { label: 'Constantly', score: 0 },
      { label: 'Often', score: 1 },
      { label: 'Sometimes', score: 2 },
      { label: 'Rarely', score: 3 },
    ],
  },
  {
    id: 'f3',
    dimension: 'focus',
    text: 'Something urgent and important, but big, lands on your desk. How do you respond?',
    options: [
      { label: 'Panic and drop everything, whatever it is', score: 0 },
      { label: 'Leave it until right before the deadline', score: 1 },
      { label: 'Start on it immediately, every time', score: 2 },
      { label: 'Give it time as soon as its real urgency demands', score: 3 },
    ],
  },
  // Measuring
  {
    id: 'm1',
    dimension: 'measure',
    text: 'Do you know where your time actually went yesterday?',
    options: [
      { label: 'No idea', score: 0 },
      { label: 'Roughly', score: 1 },
      { label: 'Fairly well', score: 2 },
      { label: 'Yes — I wrote it down', score: 3 },
    ],
  },
  {
    id: 'm2',
    dimension: 'measure',
    text: 'How often do you look back at the end of a day and ask how it went?',
    options: [
      { label: 'Never', score: 0 },
      { label: 'Rarely', score: 1 },
      { label: 'A few times a week', score: 2 },
      { label: 'Most days', score: 3 },
    ],
  },
  {
    id: 'm3',
    dimension: 'measure',
    text: 'Have you ever tracked your days for ten days or more and looked for patterns?',
    options: [
      { label: 'No', score: 0 },
      { label: 'I started, but stopped', score: 1 },
      { label: 'Once', score: 2 },
      { label: 'Yes, and I come back to it', score: 3 },
    ],
  },
  // Balance
  {
    id: 'b1',
    dimension: 'balance',
    text: 'How do you feel after a short, unproductive break?',
    options: [
      { label: 'Guilty', score: 0 },
      { label: 'A little uneasy', score: 1 },
      { label: 'Mostly fine', score: 2 },
      { label: 'Refreshed — breaks are part of the day', score: 3 },
    ],
  },
  {
    id: 'b2',
    dimension: 'balance',
    text: 'Longer leisure — a series, scrolling, seeing friends — usually happens…',
    options: [
      { label: 'Instead of the important work', score: 0 },
      { label: 'Mixed in, without really choosing', score: 1 },
      { label: 'Mostly after the important things', score: 2 },
      { label: 'Deliberately, once important work had its time', score: 3 },
    ],
  },
  {
    id: 'b3',
    dimension: 'balance',
    text: 'At the end of most days, how in control of your time do you feel?',
    options: [
      { label: 'Not at all', score: 0 },
      { label: 'A little', score: 1 },
      { label: 'Mostly', score: 2 },
      { label: 'Very much', score: 3 },
    ],
  },
];

export type Scores = Record<DimensionId, number>;

export interface AssessmentResult {
  id: string;
  takenAt: string;
  /** question id → chosen option index */
  answers: Record<string, number>;
  scores: Scores;
  overall: number;
}

/** Scores complete answers (question id → option index). Returns null if any question is unanswered. */
export function scoreAnswers(answers: Record<string, number>): { scores: Scores; overall: number } | null {
  const totals = {} as Record<DimensionId, { got: number; max: number }>;
  for (const d of DIMENSIONS) totals[d.id] = { got: 0, max: 0 };
  for (const q of QUESTIONS) {
    const idx = answers[q.id];
    const opt = typeof idx === 'number' ? q.options[idx] : undefined;
    if (!opt) return null;
    totals[q.dimension].got += opt.score;
    totals[q.dimension].max += 3;
  }
  const scores = {} as Scores;
  for (const d of DIMENSIONS) scores[d.id] = Math.round((totals[d.id].got / totals[d.id].max) * 100);
  const overall = Math.round(DIMENSIONS.reduce((s, d) => s + scores[d.id], 0) / DIMENSIONS.length);
  return { scores, overall };
}

export type Level = { id: 'start' | 'build' | 'strong'; label: string; note: string };

export function levelFor(score: number): Level {
  if (score >= 70) return { id: 'strong', label: 'Strong', note: 'A habit you can lean on.' };
  if (score >= 40) return { id: 'build', label: 'Building', note: 'Partly in place — worth strengthening.' };
  return { id: 'start', label: 'Starting out', note: 'The best place to grow next.' };
}

/** Lowest-scoring skills first (ties keep the DIMENSIONS order), for the growth plan. */
export function focusAreas(scores: Scores, count = 2): Dimension[] {
  return [...DIMENSIONS].sort((a, b) => scores[a.id] - scores[b.id]).slice(0, count);
}

export function strongest(scores: Scores): Dimension {
  return [...DIMENSIONS].sort((a, b) => scores[b.id] - scores[a.id])[0];
}

/** Per-skill change between two results (later − earlier). */
export function compare(prev: Scores, next: Scores): Record<DimensionId, number> {
  const out = {} as Record<DimensionId, number>;
  for (const d of DIMENSIONS) out[d.id] = next[d.id] - prev[d.id];
  return out;
}
