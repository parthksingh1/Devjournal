# Learning Path

> The order to learn this codebase in, mapped to the issues you'll work through. Follow it top to bottom.

## Before you start

Make sure you have:

- Node.js 18+ installed (`node -v`)
- A GitHub account
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster (5 minutes to set up)
- VS Code with these extensions: ESLint, Prettier, Tailwind CSS IntelliSense

Then follow the [Quick start](../README.md#quick-start) in the README until you see the app running at http://localhost:5173 and can log in as `demo@devjournal.dev` / `demo1234`.

**Nothing below matters if you can't get to that point. Fix setup issues first.**

---

## Phase 0 — Orient (Day 1)

Goal: understand where things live before you touch anything.

- [ ] Read [ARCHITECTURE.md](ARCHITECTURE.md) start to finish. Draw the request lifecycle diagram on paper — actually draw it.
- [ ] Open the app in one window, the code in another. Click something (e.g. add a problem). Trace the click from React → API → Express → Mongoose → back.
- [ ] Skim [BACKEND_GUIDE.md](BACKEND_GUIDE.md) and [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md). Don't try to memorize — just know what's where.
- [ ] Read [GLOSSARY.md](GLOSSARY.md). Every unfamiliar term.

**Checkpoint**: you can point to any file and say what it does in one sentence.

---

## Phase 1 — Backend basics (Days 2–3)

Goal: understand the layers and pick up small backend PRs.

- [ ] Read [BACKEND_GUIDE.md](BACKEND_GUIDE.md) in full.
- [ ] Read the code for one full endpoint. Suggested: `POST /api/problems`. Trace from `problem.routes.js` → controller → service → model.
- [ ] Read [AUTH_FLOW.md](AUTH_FLOW.md).

Then pick up these issues, in order:

1. **`docs: add JSDoc to problem.service.js`** — get comfortable reading service code.
2. **`feat: add a "language" field to Problem model`** — touches model + validators + seed.
3. **`feat: add a search by tag exact-match endpoint`** — new route, new service function.
4. **`fix: prevent solving the same problem twice on the same day`** — business rule, lives in the service.

**Skills you'll pick up**: Mongoose schemas, Zod validation, service pattern, throwing custom errors.

---

## Phase 2 — React foundations (Days 4–5)

Goal: get comfortable with React before touching the app's UI code.

**Don't skip this if React is new.** Trying to learn React AND our codebase at the same time is the biggest source of frustration.

Do these on [react.dev](https://react.dev) — it's excellent:

- [ ] Read "Describing the UI" and "Adding Interactivity" (the whole "Learn" section, first two chapters).
- [ ] Build the tutorial (tic-tac-toe). Actually type it out — don't copy-paste.

Then build three tiny sandbox apps in a scratch folder (NOT in this repo):

1. **Counter** — buttons that increment/decrement a number. Teaches `useState`.
2. **Todo list** — controlled input + list rendering + stable keys + immutable updates.
3. **GitHub user card** — fetch from `https://api.github.com/users/torvalds`, show avatar and repo count. Teaches `useEffect`, loading/error states.

**Checkpoint**: you can add a `useState` and a `useEffect` from memory.

---

## Phase 3 — Frontend basics (Days 6–7)

Goal: understand the React app before extending it.

- [ ] Read [FRONTEND_GUIDE.md](FRONTEND_GUIDE.md) in full.
- [ ] Read `pages/ProblemsPage.jsx`. Understand every line: `useState`, `useDebounce`, `useProblems`, why loading/error/empty are all handled.
- [ ] Read `features/problems/hooks.js`. Understand what `invalidateQueries` does.
- [ ] Read `api/client.js`. Understand the two interceptors.

Then pick up these issues, in order:

5. **`feat: add dark mode toggle`** — CSS is ready, just the UI.
6. **`feat: show "N tags" on the problem card`** — small UI change.
7. **`feat: add sort options (oldest, newest, alphabetical) to problems page`** — controlled select + query param.
8. **`fix: focus the title input on mount in the new-problem page`** — React refs.

**Skills you'll pick up**: `useState`, `useEffect`, React Router, TanStack Query, controlled inputs, refs.

---

## Phase 4 — Full-stack features (Days 8–10)

Goal: touch both sides in a single feature.

9. **`feat: track "attempts" — how many tries a problem took`** — model field, validator, form input, display.
10. **`feat: add a favorite flag on problems + a favorites-only filter`** — model, endpoint, UI toggle.
11. **`feat: show streak on the public profile page`** — service already computes it, add to public endpoint + UI.
12. **`feat: allow editing the user profile (bio, displayName, isPublic)`** — new endpoint + service + settings page form.

**Skills you'll pick up**: designing an end-to-end feature, keeping frontend + backend in sync, thinking about API shape.

---

## Phase 5 — Real open source practice (Days 11–14)

Goal: contribute to *someone else's* open source project. This is where you graduate.

- [ ] Read [OPEN_SOURCE_GUIDE.md](OPEN_SOURCE_GUIDE.md).
- [ ] Pick a real repo with a friendly community. Great starting points:
  - [First Contributions](https://github.com/firstcontributions/first-contributions) — literally designed for your first PR.
  - Docs of any library you've used — find a typo or a missing example. Docs PRs are almost always welcome.
  - [Good First Issue](https://goodfirstissue.dev/) — a curated list.
- [ ] Fork it. Follow their `CONTRIBUTING.md`. Send a PR.
- [ ] Even if it's a docs fix, you've now shipped open source.

---

## Bonus phase — Deploy it (Day 15)

- [ ] Deploy the backend to [Render](https://render.com) or [Railway](https://railway.app). Set env vars.
- [ ] Deploy the frontend to [Vercel](https://vercel.com). Set `VITE_API_URL` to your deployed backend.
- [ ] Update `CLIENT_ORIGIN` on the backend to your Vercel URL.
- [ ] Send someone the public profile URL. Feel proud.

---

## How to work

- **One issue at a time.** No parallel PRs on the first ten.
- **Read the code you're about to change BEFORE typing.** Understand what's there.
- **Push often.** Small commits are cheap; giant commits are hard to review.
- **If you're stuck for more than 30 minutes, ask.** Getting stuck is fine; suffering silently isn't.
- **Read your own PR before requesting review.** You'll catch half the feedback yourself.

Next: **[OPEN_SOURCE_GUIDE.md](OPEN_SOURCE_GUIDE.md)**.
