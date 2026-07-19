# Issues to Create

> Paste-ready GitHub issues for the sister to work through. Each has a title, body, and label. Open them on GitHub in order.

**Instructions for the maintainer** (you): copy each issue below into GitHub. Use the labels shown. Order isn't strictly enforced, but roughly aligns with the [LEARNING_PATH.md](LEARNING_PATH.md) phases.

---

## Phase 1 — Backend

### #1 — `docs: add JSDoc comments to problem.service.js` 🌱
**Labels**: `good first issue`, `docs`

The service file has minimal comments. Add JSDoc block comments to each exported function explaining:
- What it does
- What each parameter is
- What it returns
- Which errors it throws

**Files**: `server/src/services/problem.service.js`

**Acceptance criteria**
- [ ] Every exported function has a `/** */` JSDoc block
- [ ] Types include `@param`, `@returns`, `@throws`
- [ ] Lint passes

---

### #2 — `feat: add a "language" field to Problem model` 🌱
**Labels**: `good first issue`, `feature`

Track which programming language a problem was solved in (e.g. `python`, `cpp`, `js`).

**Steps**
1. Add `language` (String, optional, max 30 chars) to `server/src/models/Problem.js`.
2. Add it to the Zod schema in `server/src/validators/problem.schema.js`.
3. Add sample values in `server/src/scripts/seed.js` (spread across languages).
4. Add the field to `client/src/features/problems/ProblemForm.jsx` as a text input.
5. Display it on `ProblemDetailPage` and (optionally) on `ProblemCard`.

**Acceptance criteria**
- [ ] Can create a new problem with a language
- [ ] Existing problems (with no language) still display
- [ ] Filter by language is a follow-up issue (don't do it here)

---

### #3 — `feat: add exact-match tag search endpoint` 🌱
**Labels**: `good first issue`, `feature`

Add `GET /api/problems/tags/:tag` that returns problems for the current user matching that tag exactly.

**Steps**
1. New service function `problem.service.js`: `listByTag(userId, tag)`.
2. New controller function.
3. New route.
4. No frontend change needed for this issue.

**Acceptance criteria**
- [ ] Endpoint requires auth
- [ ] Returns 200 with `{ items }`
- [ ] Test with cURL or Postman

---

### #4 — `fix: prevent solving the same problem title twice on the same day`
**Labels**: `feature`, `backend`

Business rule: a user shouldn't accidentally log the same problem twice on the same day. Reject the second create with 409.

**Steps**
1. In `problem.service.js` create, check for an existing doc with the same `user`, `title`, and same day (compare `solvedAt`).
2. Throw `ConflictError` if found.
3. Show the error nicely on the frontend form.

**Acceptance criteria**
- [ ] Creating a duplicate returns 409
- [ ] Frontend shows the error under the form

---

## Phase 3 — Frontend basics

### #5 — `feat: add dark mode toggle` 🌱
**Labels**: `good first issue`, `feature`, `frontend`

CSS variables for dark mode are already in `client/src/index.css` under `.dark`. Add a button to toggle it.

**Steps**
1. Add a small icon button to `Navbar.jsx` (sun/moon).
2. On click, toggle the `dark` class on `document.documentElement`.
3. Persist the choice in localStorage.
4. On page load, apply the saved choice.

**Acceptance criteria**
- [ ] Clicking the toggle switches theme
- [ ] Preference persists on refresh
- [ ] Respects `prefers-color-scheme` on first visit

---

### #6 — `feat: show tag count on problem card` 🌱
**Labels**: `good first issue`, `frontend`

If a problem has more than 4 tags, we currently show 4 and drop the rest. Instead, show 4 + a `+N` badge.

**Files**: `client/src/features/problems/ProblemCard.jsx`

**Acceptance criteria**
- [ ] Problems with ≤4 tags render unchanged
- [ ] Problems with >4 tags show the extra count

---

### #7 — `feat: add sort options to problems page`
**Labels**: `feature`, `frontend`

Add a `<Select>` with options: Newest solved (default), Oldest, Recently added, Title A→Z. Wire to the `sort` query param.

**Files**: `client/src/pages/ProblemsPage.jsx`

Backend already accepts `sort` — see `listProblemsSchema`.

**Acceptance criteria**
- [ ] Selecting an option updates the list
- [ ] Default is `-solvedAt`
- [ ] Works alongside search and filters

---

### #8 — `fix: autofocus the title input on new problem page` 🌱
**Labels**: `good first issue`, `frontend`, `bug`

When you land on `/problems/new`, the title input should be focused so you can start typing immediately.

**Hint**: `useEffect` + `useRef` on the Input.

---

## Phase 4 — Full-stack features

### #9 — `feat: track attempts on problems`
**Labels**: `feature`, `backend`, `frontend`

Add an `attempts` integer field (min 1, default 1) to Problem. Show it in the form and detail.

Extend to backend, validator, seed, form, and detail page.

---

### #10 — `feat: add "favorite" flag + favorites-only filter`
**Labels**: `feature`, `backend`, `frontend`

Add a boolean `isFavorite`. Star icon on the problem card toggles it. Add a "Favorites only" checkbox to the filters.

New endpoint: `PATCH /api/problems/:id/favorite` (or reuse the update endpoint).

---

### #11 — `feat: show streak on public profile`
**Labels**: `feature`, `frontend`

The backend already computes streaks. The public profile page has streak numbers — add a visual streak bar (or emoji chain) showing the last 7 days of activity.

---

### #12 — `feat: edit profile (bio, displayName, isPublic)`
**Labels**: `feature`, `backend`, `frontend`

New endpoint `PATCH /api/auth/me` that lets users update their bio, displayName, and isPublic flag. Add a form on `SettingsPage.jsx`.

**Watch out for**:
- Don't let users change their email/username through this endpoint (make separate flows if needed).
- Validate everything with Zod.

---

## Bonus — polish

### #13 — `fix: clear auth state on 401 from any endpoint`
**Labels**: `bug`, `frontend`

Currently the response interceptor clears the token but leaves the `user` in AuthContext. The next protected page renders briefly before bouncing. Fix so a 401 also clears the user state.

**Files**: `client/src/api/client.js`, `client/src/context/AuthContext.jsx`

---

### #14 — `feat: activity heatmap on dashboard`
**Labels**: `feature`, `frontend`

The backend returns `activity: [{date, count}, ...]`. Render a GitHub-style contribution heatmap (last 12 weeks). You can build it with SVG or use a library like `react-calendar-heatmap`.

---

### #15 — `feat: keyboard shortcut to open the new-problem form`
**Labels**: `good first issue`, `frontend`

Pressing `n` anywhere (not while typing in an input) should navigate to `/problems/new`.

**Hint**: `useEffect` + `window.addEventListener('keydown', ...)`.

---

### #16 — `docs: add screenshots to the README`
**Labels**: `good first issue`, `docs`

Take screenshots of the login, dashboard, and problem detail pages. Add them to a `docs/screenshots/` folder and link from the README.

---

### #17 — `feat: pagination cursor instead of offset`
**Labels**: `feature`, `backend`, `refactor`

Refactor `GET /api/problems` to use cursor-based pagination (using `_id` or `solvedAt` as the cursor). More scalable than offset. This is a "level up" issue — read up on cursor pagination first.

---

### #18 — `test: add Jest + Supertest with example tests`
**Labels**: `test`, `backend`, `chore`

Set up Jest and Supertest for the server. Add one example test for each layer: a service unit test (streak calc), a model test, and an integration test hitting `/api/auth/register`.

---

### #19 — `feat: delete account with all data`
**Labels**: `feature`, `backend`, `frontend`

Add `DELETE /api/auth/me` that deletes the user AND all their problems. Confirm with a text-match prompt on the frontend ("type your username to confirm").

---

### #20 — `feat: import problems from CSV`
**Labels**: `feature`, `frontend`, `backend`

Add an "Import" button on the problems page that accepts a CSV. Parse client-side, POST batch to `/api/problems/bulk`.

**Watch out for**:
- Reject files over 1MB
- Show validation errors per-row without bailing on the whole batch
- Rate limit the bulk endpoint

---

### #21 — `refactor: split the errorHandler into per-error strategies`
**Labels**: `refactor`, `backend`

`errorHandler.js` is a big if/else chain. Refactor into a registry of `{ predicate, handler }` objects. Cleaner and easier to extend.

---

### #22 — `docs: add "how to deploy" guide`
**Labels**: `docs`

Write `docs/DEPLOYMENT.md` covering: Vercel for frontend, Render or Railway for backend, Atlas for DB, env vars needed, CORS origin, common gotchas.

---

### #23 — `feat: password reset flow`
**Labels**: `feature`, `backend`, `frontend`

Add "Forgot password?" on the login page. Backend: `POST /api/auth/forgot-password` (creates a signed reset token, "emails" it — for now just log to console), `POST /api/auth/reset-password` (verifies + updates).

**This is a level-up issue.** Requires designing token expiry, single-use enforcement, and thinking about email delivery.

---

### #24 — `chore: add pre-commit hook with lint-staged`
**Labels**: `chore`

Install Husky and lint-staged. On commit, run ESLint + Prettier on staged files. No more "forgot to lint" commits.

---

### #25 — `feat: search across notes, not just titles`
**Labels**: `feature`, `backend`

Extend the search to match notes too. Investigate MongoDB text indexes (`$text` search) as a proper solution.

---

## Ongoing

Once she finishes these, encourage her to file her own issues. Filing a good issue is a skill too. And when she's comfortable — the real graduation is a PR to a different open source project entirely.
