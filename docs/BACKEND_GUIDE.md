# Backend Guide

> A walk through every folder and file in `server/`. Read alongside the actual code — open both side by side.

## The 60-second summary

- **`server.js`** boots the app.
- **`src/app.js`** assembles Express (middleware + routes).
- **`src/config/`** holds env validation and DB connection.
- **`src/models/`** = data shape.
- **`src/routes/`** = URL → controller wiring.
- **`src/controllers/`** = HTTP glue (thin).
- **`src/services/`** = business logic (thick).
- **`src/middleware/`** = auth, error handling, validation.
- **`src/validators/`** = Zod schemas per route.
- **`src/utils/`** = pure helpers (errors, JWT, streaks).
- **`src/scripts/`** = one-off scripts (seed).

---

## `server.js` — the entry point

This is the file `node` runs. It does three things:

1. Load `.env` (must be before anything reads `process.env`).
2. Connect to MongoDB.
3. Start listening on the port.

We deliberately keep `server.js` tiny and put the Express app assembly in `src/app.js`. That way we can `require('./src/app')` in tests without starting a real server.

Also handles **graceful shutdown** — on `SIGTERM`/`SIGINT` (Docker stop, Ctrl+C), it closes the HTTP server cleanly before exiting.

## `src/app.js` — Express assembly

The order of middleware matters. Ours:

1. **Security** (`helmet`, `cors`) — set safe headers, allow only our frontend origin.
2. **Logging** (`morgan`) — one line per request.
3. **Body parsing** (`express.json`) — turn request bodies into `req.body`.
4. **Compression** (`gzip`).
5. **Routes** — the actual endpoints. `authLimiter` is applied ONLY on `/api/auth` to prevent brute force.
6. **404 fallback** — any unmatched route → 404 JSON.
7. **Error handler** — MUST be last. Catches errors from every route above.

If you add middleware, add it in the right place. Adding CORS after the routes = broken CORS.

---

## `src/config/`

### `env.js`
Reads `process.env` and validates it with a Zod schema. If a required var is missing (or `JWT_SECRET` is too short), the app crashes **on boot** with a clear error. This is way better than a silent 500 three hours later.

Every other file imports env vars from here — not from `process.env` directly. One source of truth.

### `db.js`
`connectDB(uri)` calls `mongoose.connect()` and attaches event listeners so we notice when the DB drops out. `disconnectDB()` is used by the seed script and (later) tests to clean up.

---

## `src/models/`

Mongoose models describe a MongoDB collection: fields, types, validation, indexes, hooks.

### `User.js` — teaching heavy
Points worth reading:

- **`select: false` on `password`** — normal queries never return the hash. Login must explicitly do `.select('+password')`.
- **`pre('save')` hook** — hashes the password with bcrypt whenever it's modified. This means no route can accidentally store a plaintext password.
- **`comparePassword` instance method** — abstracts bcrypt's `compare`. Use `user.comparePassword(plain)`.
- **`toJSON` transform** — whenever this user is serialized (e.g. sent to the frontend), we strip `password` and `__v`, and rename `_id` to `id`. This is the SAFETY NET — even if a new endpoint forgets, this transform runs.

### `Problem.js`
Points worth reading:

- **`user: ObjectId`** — a one-to-many relationship. Every Problem belongs to one User. We index this field so "get all problems for user X" is fast.
- **`{ user: 1, solvedAt: -1 }` compound index** — the most common query is "problems for THIS user, ordered by newest first". Compound indexes match that shape.
- **Validation on `tags`** — max 10 tags per problem, enforced at the schema level.

---

## `src/routes/`

Routes are the "table of contents" of the API. They stay declarative — one line per endpoint, wiring middleware to controllers.

Example (`problem.routes.js`):

```js
router.use(requireAuth); // every route below is protected
router.get('/', validate(listProblemsSchema), asyncHandler(controller.list));
router.post('/', validate(createProblemSchema), asyncHandler(controller.create));
```

Read the shape: **method** → **path** → **[validators/middleware]** → **controller**. That's it. If a route file starts having `if`s and business logic in it, extract to a service.

### Route files in this project

- `auth.routes.js` — register, login, /me
- `problem.routes.js` — CRUD for problems
- `stats.routes.js` — dashboard aggregations
- `public.routes.js` — public profile (no auth)

---

## `src/controllers/`

Controllers are the HTTP glue. Read a request, call a service, send a response. That's the whole job.

```js
async function create(req, res) {
  const problem = await problemService.create(req.userId, req.body);
  res.status(201).json({ problem });
}
```

**Anti-pattern**: business logic inside controllers.

```js
// ❌ BAD — this belongs in the service
async function create(req, res) {
  if (req.body.difficulty === 'hard') {
    req.body.tags.push('hard-problem'); // business logic
  }
  const problem = await Problem.create({ ...req.body, user: req.userId });
  res.status(201).json({ problem });
}
```

If you have a rule ("hard problems get an auto-tag"), the rule goes in `problem.service.js`. Controllers stay thin so they never need tests of their own — testing the service is enough.

---

## `src/services/`

Services hold business logic. They don't know about `req` or `res` — they take arguments and return values (or throw).

### `auth.service.js`
`register`, `login`, `getCurrentUser`. Note how errors are typed: `ConflictError` if the email is taken, `UnauthorizedError` if the password is wrong. Never generic 500s for known cases.

### `problem.service.js`
CRUD scoped to a userId. Every query filters by `{ _id, user: userId }` — this is how we enforce "you can only see your own problems". Try skipping it and you've just built an IDOR vulnerability. (Insecure Direct Object Reference — look it up. Common bug.)

### `stats.service.js`
The most interesting file for learning MongoDB. It uses aggregation pipelines:

- `$match` → filter by user
- `$group` → count by difficulty
- `$unwind` → explode tags array so each tag counts separately
- `$sort` / `$limit` → top N

Once she understands aggregations, she's ahead of most junior devs.

---

## `src/middleware/`

### `asyncHandler.js`
Express 4 doesn't catch errors from async functions. This wrapper does:

```js
router.get('/', asyncHandler(async (req, res) => {
  const items = await service.list();
  res.json(items);
}));
```

Any rejected promise is forwarded to `next(err)` → the central error handler.

### `errorHandler.js`
Last middleware in the stack. Maps error shapes to HTTP responses:

- `AppError` → uses its `statusCode`
- Mongoose `ValidationError` → 400 + field details
- Mongoose duplicate key (E11000) → 409
- JWT errors → 401
- Anything else → 500

In production, we never leak stack traces to the client. In development, we do (helpful for debugging).

### `validate.js`
Takes a Zod schema for `{ body, params, query }` and rejects invalid requests with 400 + details. Controllers can trust the shape after this runs.

### `auth.js`
`requireAuth` reads the `Authorization: Bearer <token>` header, verifies the JWT, and puts `req.userId` on the request. If any step fails → 401.

### `rateLimit.js`
`authLimiter` — 20 requests per 15 min per IP on `/api/auth`. Prevents credential stuffing. In-memory by default; swap to Redis in production.

---

## `src/validators/`

Zod schemas describing the shape of `req.body`, `req.params`, `req.query` for each endpoint. Kept in a separate folder so the validation intent is easy to find.

Notable: **`validators/auth.schema.js`** and the backend's Mongoose validation are *both* the source of truth. Zod catches malformed input early with clean error messages; Mongoose is the safety net at the DB layer. Belt and suspenders.

---

## `src/utils/`

### `errors.js`
Custom error classes (`BadRequestError`, `UnauthorizedError`, `NotFoundError`, `ConflictError`) that carry an HTTP status. Throw one from a service, the error handler does the rest.

### `jwt.js`
`signToken(payload)` and `verifyToken(token)` — thin wrappers over `jsonwebtoken`. Change JWT library? Change one file.

### `streak.js`
Pure function: given an array of `Date`s, return `{ current, longest }`. No DB, no Express. Perfect example of testable business logic — a future test could import this and hit it with a hundred date combinations.

---

## `src/scripts/`

### `seed.js`
Creates a demo user (`demo@devjournal.dev` / `demo1234`) and 30 sample problems spread over 45 days. Safe to re-run: it wipes the demo user's data first.

Run with `npm run seed`.

---

## Common tasks — where to make the change

**"Add a new field to Problem (e.g. `timeSpentMinutes`)"**

1. `models/Problem.js` — add the field to the schema.
2. `validators/problem.schema.js` — add it to `problemBody`.
3. `scripts/seed.js` — set values on sample docs.
4. Frontend: form + display.

**"Add a new endpoint (e.g. delete all problems)"**

1. `services/problem.service.js` — add `removeAll(userId)`.
2. `controllers/problem.controller.js` — add `removeAll` that calls the service.
3. `routes/problem.routes.js` — wire `DELETE /` to it.
4. Consider: rate limit? Confirmation on the frontend?

**"Change how streaks work"**

Only `utils/streak.js` (the pure function) needs to change. The service imports it. The controller doesn't care.

---

Next up: **[FRONTEND_GUIDE.md](FRONTEND_GUIDE.md)** — the same treatment for the React app.
