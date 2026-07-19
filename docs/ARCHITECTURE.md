# Architecture

> Read this first. Everything else in `docs/` is a zoom-in on part of this doc.

DevJournal is a **MERN monorepo** with two apps: a React frontend (`client/`) and an Express backend (`server/`). They talk to each other over HTTP + JSON. MongoDB Atlas stores the data.

```
┌─────────────────┐        HTTP + JSON        ┌─────────────────┐        Mongoose       ┌─────────────────┐
│  React (client) │  ──────────────────────▶  │  Express (server) │  ──────────────────▶ │  MongoDB Atlas  │
│   Vite · 5173   │  ◀──────────────────────  │      Node · 5000  │  ◀────────────────── │      (cloud)    │
└─────────────────┘         JWT auth          └─────────────────┘                       └─────────────────┘
```

## The three responsibilities

1. **Frontend** — render UI, capture input, call the API, cache the response, deal with routing.
2. **Backend** — validate input, enforce auth, apply business rules, read/write the DB, return JSON.
3. **Database** — persist users and problems, provide fast queries via indexes.

The clearer you can keep these boundaries, the easier the app is to change.

---

## Backend layering

Every request flows through these layers, in this order:

```
        ┌──────────────────┐
        │   HTTP request   │
        └────────┬─────────┘
                 ▼
        ┌──────────────────┐  ← security headers, logging, JSON parsing
        │    middleware    │  ← rate limit (on /auth), auth (protected routes)
        └────────┬─────────┘  ← Zod validation of req.body/params/query
                 ▼
        ┌──────────────────┐
        │      route       │  ← "POST /api/problems → controller.create"
        └────────┬─────────┘
                 ▼
        ┌──────────────────┐  ← reads what it needs from req
        │    controller    │  ← calls the service, sends the response
        └────────┬─────────┘  ← DOES NOT contain business logic
                 ▼
        ┌──────────────────┐  ← the actual "what happens"
        │     service      │  ← knows nothing about HTTP
        └────────┬─────────┘  ← testable in isolation
                 ▼
        ┌──────────────────┐  ← Mongoose model
        │      model       │  ← shape, validation, hooks
        └────────┬─────────┘
                 ▼
        ┌──────────────────┐
        │     MongoDB      │
        └──────────────────┘
```

If any layer fails, an error bubbles up. **`asyncHandler`** catches rejected promises from controllers and forwards them to **`errorHandler`**, which is the last middleware in the stack. It maps the error to an HTTP status and shape.

### Why this layering?

- **Testable** — services are pure(ish) JS. You can unit-test them without spinning up Express.
- **Replaceable** — if you swap MongoDB for Postgres, only models change. If you swap Express for Fastify, only routes/middleware change.
- **Findable** — need to know how login works? `services/auth.service.js`. Every time.

---

## Frontend layering

```
        ┌──────────────────┐
        │    User event    │  (click, type, navigate)
        └────────┬─────────┘
                 ▼
        ┌──────────────────┐  ← LoginPage, ProblemsPage, etc.
        │       page       │  ← composes features + primitives
        └────────┬─────────┘
                 ▼
        ┌──────────────────┐  ← useProblems, useCreateProblem
        │  feature hook    │  ← wraps TanStack Query around the API
        └────────┬─────────┘
                 ▼
        ┌──────────────────┐  ← problemsApi.list(), .create(), …
        │    api layer     │  ← the ONLY place that talks to the server
        └────────┬─────────┘
                 ▼
        ┌──────────────────┐  ← attaches Authorization header
        │    apiClient     │  ← normalizes errors, handles 401
        │     (axios)      │
        └────────┬─────────┘
                 ▼
        ┌──────────────────┐
        │  Express server  │
        └──────────────────┘
```

**The rule**: components never import axios. They call feature hooks (`useProblems`) or, if they need to mutate, they get a mutation function back. All network I/O is in `src/api/`.

### Server state vs UI state

- **Server state** (list of problems, current user) → **TanStack Query**. It caches, deduplicates, refetches.
- **UI state** (search text, "is the delete dialog open?") → **`useState`** / **`useReducer`**.
- **Global auth state** (who's logged in) → **React Context** (`AuthContext`).

Mixing these is the #1 reason React apps rot. Keep the boundary clean.

---

## The request lifecycle, end-to-end

Concrete example: user clicks "+ New" and creates a problem.

1. **React**: `ProblemFormPage` renders `<ProblemForm />`.
2. **User** fills in the form and clicks Save.
3. **`react-hook-form`** validates the input using its Zod schema. If invalid, we show errors and stop.
4. **`useCreateProblem().mutate(data)`** is called.
5. **`problemsApi.create(data)`** posts to `/api/problems` via the axios instance.
6. **Axios interceptor** attaches the `Authorization: Bearer <token>` header.
7. **Express** receives the request. Middleware runs top to bottom:
   - `helmet`, `cors`, `morgan`, `express.json`
   - route matches `POST /api/problems`
   - `requireAuth` verifies the JWT, sets `req.userId`
   - `validate(createProblemSchema)` parses `req.body` against Zod
8. **`problemController.create`** calls `problemService.create(req.userId, req.body)`.
9. **`problemService.create`** calls `Problem.create({...data, user: userId})`.
10. **Mongoose** validates the doc, inserts it, returns the created object.
11. Response goes back up the stack: `res.status(201).json({ problem })`.
12. **TanStack Query** stores the response and *invalidates* the `['problems']` cache — the list page will refetch when next viewed.
13. **`sonner`** shows a "Problem added" toast.
14. **React Router** navigates to `/problems/:id`.

Every arrow above is a place a bug can hide. Knowing the sequence is 80% of debugging.

---

## Where new features live

Adding a feature almost always follows the same recipe:

| Change | File(s) to touch |
|---|---|
| New DB field | `server/src/models/*.js`, `validators/*.schema.js`, `seed.js` |
| New endpoint | `server/src/routes/*.routes.js`, `controllers/*.controller.js`, `services/*.service.js` |
| New page | `client/src/pages/*.jsx`, `client/src/routes/AppRoutes.jsx` |
| New API call | `client/src/api/*.js`, `client/src/features/*/hooks.js` |
| New UI primitive | `client/src/components/ui/*.jsx` |
| Domain-specific component | `client/src/features/<domain>/*.jsx` |

If a change touches more than 3 layers, break it into smaller PRs.

---

## What we deliberately DON'T have (yet)

These are seeded as issues so you can add them:

- Refresh tokens (currently one long-lived JWT)
- Real-time updates (websockets)
- Server-side pagination cursors (we use offset pagination)
- Full-text search (we use regex; MongoDB Atlas Search would be the upgrade)
- Dark mode toggle in the UI (CSS is ready, toggle is the issue)
- Tests (see the `test` folder — Jest + Supertest are set up as a future issue)

Next up: **[BACKEND_GUIDE.md](BACKEND_GUIDE.md)**.
