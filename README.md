# Triage — decide, log, reflect, improve

A calm, private, browser-only website for running your day:

- **Today** — type a task, answer three Yes/No questions (*urgent? important to you? more than 5 minutes?*) and it lands in the right group. Rate tasks as you finish them, carry over what's still open, and close the day with a short reflection.
- **Posts** — a private journal feed for progress, thoughts, questions and wins, with photos and videos. Share any post out (share sheet, X, copy) when you choose.
- **Dashboard** — your record over 7, 30 or 90 days: tasks per day, day ratings, where your tasks fell on the urgent/important matrix, happy days vs. the rest, a 15-week heatmap.
- **Assess** — 18 questions map six time skills (prioritising, investing in what matters, handling interruptions, closing small loops, measuring & reflecting, rest & control) and give you a two-area growth plan. Retake to see progress.
- **Coach** — 43 discipline and anti-procrastination techniques, each with something to try today, suggested from your own log and assessment.

| Group | Cases |
|---|---|
| Do now | important & short · urgent & short · urgent + important & short |
| Attend to soon | urgent + important, more than 5 min |
| Schedule it | important, not urgent, more than 5 min |
| Interruption buffer | urgent, not important, more than 5 min, **recurring** |
| After important work | urgent, not important, more than 5 min, occasional · neither, more than 5 min |
| Brief breaks | neither urgent nor important, 5 min or less |

The rule comes from the course *Take Charge of Your Time*, Module 1. Techniques are adapted in original wording from the owner's study notes on discipline, habits and procrastination.

**Privacy:** no accounts, no server, no tracking. Text data is stored in `localStorage`, photos and videos in IndexedDB, both only in this browser. Guide › Your data has backup (JSON, text only), restore and erase.

## Run locally

```bash
npm install
npm run dev
```

| Script | What it does |
|---|---|
| `npm run build` | Typecheck + static build to `dist/` |
| `npm run preview` | Serve the build locally |
| `npm run typecheck` / `npm run lint` | TypeScript / ESLint |
| `npm test` | Vitest: triage rule, groups, migration, dates, storage, stats, assessment scoring, coach (45 tests) |
| `npm run test:e2e` | Playwright on mobile Chromium, mobile WebKit, desktop Chromium: welcome flow, all 8 cases, ratings, reflection, assessment, posts with media, coach, every tab, layout 320–1440 px, axe (65 tests) |
| `npm run screenshots` | Regenerates `qa/screenshots/` |
| `npm run build:standalone` | One self-contained `standalone/triage.html` you can open by double-click |

First Playwright run: `npx playwright install chromium webkit`.

## Hosting

Plain static site, no environment variables. Vercel uses `vercel.json` (build `npm run build`, output `dist`, security headers). Any static host works.

## Files

```
src/App.tsx              shell: splash, welcome, header, tabs
src/state.tsx            data provider (localStorage + IndexedDB media)
src/router.ts            hash routes
src/views/               Intro, Today, Feed, Dashboard, Assess, Guide
src/components/          charts, Coach, Rating, ui, Toast, LogoMark
src/lib/triage.ts        the eight-case rule
src/lib/tasks.ts         groups, quadrants, v1 migration
src/lib/store.ts         AppData v2 parse/serialize/load/save
src/lib/assessment.ts    18 questions, scoring, growth plan
src/lib/stats.ts         dashboard numbers
src/lib/posts.ts, media.ts   feed model and media storage
src/lib/tips.ts, tips-data.ts  coach logic and the 43 techniques
tests/unit, tests/e2e    Vitest and Playwright
```
