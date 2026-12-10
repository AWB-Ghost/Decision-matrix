# Instructions for Claude Code — Triage (daily decision, log & improvement website)

Read this file, `README.md` and `references/unit-02-and-03-lecture-notes.md` before changing anything.

## What this is
A browser-only website with five tabs (hash routes, so it works on any static host and from `file://`):
- **Today** (`#/today`) — the original decision tool: type a task, answer **urgent? important to you? more than 5 minutes?** (+ "does it happen regularly?" for urgent + not important + long) and it lands in one of six groups. Tasks belong to a day; done tasks get a 1–5 rating; open tasks from earlier days can be carried over. An evening **reflection** (happy Yes/No, day rating, energy, three short notes) autosaves.
- **Posts** (`#/feed`) — a private, Twitter-like journal: progress / thought / question / win posts with up to 4 photos or videos, replies, pin, filters, and Share (Web Share API, X intent link, copy, media download).
- **Dashboard** (`#/dashboard`) — 7/30/90-day record: KPIs, tasks per day, day-rating line, quadrant mix, happy-days comparison, 15-week heatmap, latest assessment, recent reflections.
- **Assess** (`#/assess`) — 18 multiple-choice questions → six skill scores, radar vs. last time, a two-area growth plan, history.
- **Guide** (`#/guide`) — the eight-case table, the improvement loop diagram, the techniques library, backup/restore/erase.
A short splash + one-time welcome screen precede the app. A **coach** panel (Today, Dashboard, assessment results) suggests techniques from the person's own data.

Source of the rule: course *Take Charge of Your Time*, Module 1, Unit 2. Techniques in `src/lib/tips-data.ts` are adapted **in our own words** from the owner's Notion study notes (Module 4, Distraction & Procrastination, Personal Discipline OS, Atomic Habits, The Psychology of Procrastination) — no quotes, nothing attributed to an author.

## Decisions already made by the owner (don't re-ask)
- It is a **website**, not an installable app/PWA. No service worker.
- **No accounts, no backend, no sync, no runtime calls to Notion or anything else.** Data lives in `localStorage` key `triage.data.v2`; photos/videos in IndexedDB `triage-media` (stored as bytes + type — some WebKit builds refuse Blob values). The legacy `triage.tasks.v1` key is read once for migration and never written or deleted.
- Posts are **private to the browser**; sharing out is always an explicit user action.
- Charts, ratings, assessment scores and "runs" of logged days are allowed (owner request, Dec 2026). Still **no guilt language, no notifications, no leaderboards**; copy frames numbers as a mirror, not a scorecard. Coach reasons must read kindly and must not count today's unfinished tasks against the user.
- Exactly 5 minutes counts as short (≤ 5). Urgent/important are the user's own definitions; never auto-classify tasks.
- Swiss editorial look (redesign v2, 10 Dec 2026, replacing a warm look the owner felt was too close to their fitness app): white paper, black ink, one signal red `#D42A24` (AA on white and paper), cobalt/ochre/grey for the other quadrants, sharp 2–4px corners, ruled sections with numbered labels (01–05 match the tabs). Headings are Archivo (heavy, slightly condensed) and body text is Inter. Only the Latin subsets are bundled, in `src/assets/fonts` (OFL licence there), and declared in `src/fonts.css`, so there are no network font requests. Tokens are in `src/index.css`. Emphasis in headlines is red, never italic. Reduced motion is respected.
- Photography: 8 black-and-white images generated with Higgsfield; only the hero (red pencil) and midday (one red note) keep colour. They are WebP in `src/assets/img`, about 195 kB, with alt text in `src/assets/images.ts`. Photos appear on the landing page only. App tabs open with `ViewHeader` (`src/components/ViewHeader.tsx`): a title, one line of context and the tab's controls, with no photo, eyebrow or section number. `#/home` is the landing page; first-time visitors land there and the logo links back to it. There is no splash screen. The standalone build inlines images and fonts (`STANDALONE=1` → `assetsInlineLimit`).
- Design rules (from an Impeccable critique, 10 Dec 2026): red means "urgent and important" or the one primary focus, nothing else. Tasks carry a small square in their quadrant colour; charts, scores and selected states are ink. Sections are separated by rules rather than cards; corners are 2px at most. No labels above headings, no decorative numbering (the landing's 01–03 steps are a real sequence), no icon-and-number KPI tiles, no gold stars (ratings are filled squares), no Sparkles icons. Targets are at least 44px; placeholder text uses `ink-quiet` for 4.5:1 contrast. The evening check-in stays collapsed until 17:00, once a task is done, or for past days.

## Rules for working here
- Keep `src/lib/` pure and tested; state in `src/state.tsx`; screens in `src/views/`; shared UI in `src/components/`.
- Before saying something works, run: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build:standalone`, `npm run test:e2e` (first time: `npx playwright install chromium webkit`).
- Check layouts at 320, 390, 768 and 1440 px — no sideways scrolling, tap targets ≥ 44 px. axe runs on every tab.
- **Never deploy or publish without the owner's explicit approval.** Never put secrets in the repo (none are needed).

## Commands
| | |
|---|---|
| `npm install` | install |
| `npm run dev` | local dev server |
| `npm run build` | static build → `dist/` |
| `npm run build:standalone` | one self-contained file → `standalone/triage.html` (single JS chunk required) |
| `npm test` / `npm run test:e2e` / `npm run screenshots` | unit / browser tests / regenerate `qa/screenshots/` |

## Status (10 Dec 2026)
Typecheck + lint clean; 45 unit tests and 65 browser tests pass (mobile Chromium, mobile WebKit, desktop Chromium, screenshots; axe on all five tabs; file:// standalone). Live site (previous version): https://decision-matrix-kappa.vercel.app — Vercel's GitHub app can't see this repo, so pushes don't auto-deploy. Not yet tried on a physical phone.
