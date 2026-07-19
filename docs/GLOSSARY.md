# Glossary

> Every technical term used in this project, defined in plain language. Bookmark it.

## Backend

**API (Application Programming Interface)** — a contract for how one program talks to another. Our backend exposes a REST API over HTTP + JSON.

**Aggregation pipeline** — MongoDB's way of running multi-step transformations on data (filter, group, project, sort). See `stats.service.js`. Faster than pulling everything into Node.

**bcrypt** — a password-hashing algorithm. Slow on purpose (so attackers can't try billions of guesses per second). We use it in the User model's `pre('save')` hook.

**Body parser** — middleware that turns the raw request body (bytes) into `req.body` (a parsed JavaScript object). We use `express.json()`.

**CORS (Cross-Origin Resource Sharing)** — browsers block requests from one origin to another by default. CORS is the mechanism where the server explicitly allows certain origins. Configured in `app.js` via the `cors` package.

**Controller** — the layer that reads from `req`, calls the service, and sends the response. Thin by design.

**Cookie** — a small piece of data the browser stores and sends automatically with every request to the same site. We don't use them for auth in this app (we use localStorage + Authorization header); httpOnly cookies would be a more secure alternative.

**cURL / Postman / Thunder Client** — tools for hand-sending HTTP requests. Great for testing the API without a UI.

**dotenv** — a library that reads `.env` files and puts the values on `process.env`. Called ONCE, at the top of `server.js`.

**Environment variables** — configuration values injected at runtime (not baked into code). Secrets live here. Read via `process.env.WHATEVER`. Always validated in `config/env.js`.

**Express** — the minimalist Node.js web framework we use. Layers of middleware + routing.

**HTTP status codes** — 3-digit numbers indicating what happened. Cheat sheet:
- `200` OK
- `201` Created (after a POST that created something)
- `204` No Content (after a DELETE)
- `400` Bad Request (validation failed, malformed input)
- `401` Unauthorized (missing/invalid credentials)
- `403` Forbidden (authenticated but not allowed)
- `404` Not Found
- `409` Conflict (e.g. duplicate email)
- `429` Too Many Requests (rate limited)
- `500` Internal Server Error

**Helmet** — a middleware that sets a bunch of security-related HTTP headers. Costs nothing, prevents a class of attacks.

**IDOR (Insecure Direct Object Reference)** — a bug where an endpoint lets you access someone else's data by tweaking an ID in the URL. We prevent it by filtering every DB query with `{ user: req.userId }`.

**JWT (JSON Web Token)** — a signed token that proves who you are on every request. See `AUTH_FLOW.md`.

**Middleware** — a function `(req, res, next) => {}` that runs before the route handler. Chains together — each calls `next()` to pass to the next. Error middleware takes 4 args (`err, req, res, next`).

**Model** — in Mongoose, a class you use to talk to a MongoDB collection. Backed by a schema.

**Mongoose** — an ODM (Object-Document Mapper) for MongoDB in Node. Adds schemas, validation, hooks, and a nicer API.

**MongoDB** — a document database. Stores JSON-like documents in "collections" (like tables) inside a "database".

**Morgan** — a middleware that logs one line per HTTP request. Great in dev.

**Nodemon** — a dev tool that restarts the server whenever a file changes.

**ObjectId** — MongoDB's default id type. A 24-character hex string. Every document gets one at creation.

**REST** — a style of API that uses HTTP methods (GET, POST, PATCH, DELETE) against resource URLs (`/api/problems`, `/api/problems/:id`).

**Route** — a URL pattern + HTTP method wired to a handler.

**Salt** — a random string added to a password before hashing so two users with the same password get different hashes. bcrypt handles this for us.

**Schema** — the *shape* definition for a Mongoose document: which fields, their types, validation rules, defaults.

**Service** — the business-logic layer. Doesn't know about HTTP; takes arguments, returns values, throws typed errors.

**Session** — historically, the server stored user state and gave the client a session id in a cookie. We use stateless JWTs instead.

**XSS (Cross-Site Scripting)** — a bug where an attacker injects JS into your page. Can steal localStorage tokens. React protects you by default (it escapes text), but be careful with `dangerouslySetInnerHTML` or unsanitized markdown.

**Zod** — a TypeScript-first validation library. We use it for env vars and request body validation.

---

## Frontend

**Axios** — an HTTP client library. Nicer API than the built-in `fetch`. Supports interceptors.

**Component** — a React function that returns JSX. The unit of the UI.

**Context (React)** — a way to pass data through the component tree without prop-drilling. We use it for auth state.

**Controlled input** — an input whose `value` is stored in React state, updated via `onChange`. Almost always what you want.

**Custom hook** — a function starting with `use` that composes other hooks. Reusable stateful logic. Ours: `useAuth`, `useDebounce`, `useProblems`.

**Debounce** — waiting for N ms of "nothing happening" before firing an action. Used on search inputs so we don't call the API on every keystroke.

**ESLint** — a linter that catches bugs and style problems in JS.

**Effect (`useEffect`)** — a hook that runs code AFTER render. Used for anything with side effects: fetching, subscriptions, timers. Its dependency array is not optional — listen to `exhaustive-deps`.

**Hook** — any of React's `use*` functions (`useState`, `useEffect`, `useContext`, etc.) or a custom hook you write on top.

**JSX** — the HTML-like syntax React uses. Compiled to `React.createElement(...)` calls by Vite.

**Immutable update** — creating a NEW object/array instead of modifying the existing one. React uses object identity to detect changes.

```jsx
// ❌ mutation — React won't re-render
items.push(newItem);

// ✅ new array
setItems([...items, newItem]);
```

**Interceptor (axios)** — a function that runs on every request (before it's sent) or every response (after it arrives). We use one to attach the auth token; one to handle 401s.

**Key (list)** — a unique, stable string React needs to identify items in a list. Use the id from your data. NEVER use the array index unless the list is static.

**Portal** — rendering into a DOM node outside the parent (e.g. modals). We don't use them yet.

**Prettier** — an opinionated code formatter. Runs on save.

**Props** — the arguments passed to a component. Read-only inside the component.

**React Query / TanStack Query** — a library that manages "server state" (data fetched from an API). Handles caching, refetching, invalidation. Way better than raw `useEffect` + `useState`.

**Ref (`useRef`)** — a mutable box you can attach to a DOM node or use as a persistent value that doesn't trigger re-renders when it changes.

**Re-render** — React re-running your component function to figure out what changed in the DOM. Triggered by state or prop changes.

**Router (React Router)** — the library that maps URLs to components. We use v6, which uses `<Route>`, `<Outlet>`, and hooks like `useNavigate`.

**shadcn/ui** — a style of building UI components: not a library you install, but code you copy into your project. Our `components/ui/` follows this pattern.

**State (`useState`)** — a value that persists across re-renders and, when changed, triggers a re-render.

**Tailwind CSS** — a utility-class-based CSS framework. Instead of writing CSS, you compose class names (`className="flex items-center gap-2"`).

**Vite** — a build tool + dev server for modern frontend projects. Fast, uses ESM natively.

---

## Git & GitHub

**Branch** — a named line of development.

**Checkout** — switch to a branch or restore files.

**Cherry-pick** — copy a single commit from one branch to another.

**Clone** — make a local copy of a repo. `git clone <url>`.

**Commit** — a saved change (or set of changes) with a message.

**Conventional Commits** — a commit message format: `type(scope): description`. Types: `feat`, `fix`, `docs`, `refactor`, `chore`, `test`, `style`.

**Diff** — the difference between two versions of code.

**Fetch** — download the latest from a remote without merging.

**Fork** — your own GitHub copy of someone else's repo.

**Merge** — combine two branches. Creates a merge commit.

**Merge conflict** — Git can't merge automatically because both branches changed the same lines. You resolve by editing the file and committing.

**Origin** — the default remote name for the repo you cloned from.

**Pull** — `fetch` + `merge`. Get remote changes into your current branch.

**Pull Request (PR)** — a request on GitHub to merge one branch into another. Where reviews and CI happen.

**Push** — send local commits to a remote.

**Rebase** — replay your commits on top of a different base. Rewrites history — never do it to a branch someone else is using.

**Remote** — a named URL pointing to a GitHub repo (e.g. `origin`, `upstream`).

**Stash** — temporarily save uncommitted changes so you can switch branches. `git stash pop` restores them.

**Tag** — a named pointer to a specific commit. Used for releases (e.g. `v1.0.0`).

**Upstream** — conventional name for the "original" repo you forked from.

---

## Misc

**CI (Continuous Integration)** — automated checks that run on every PR (lint, tests, build). We use GitHub Actions.

**CD (Continuous Deployment)** — automated deployment on merge to `main`. Not set up in this project.

**Docker** — a way to package an app + its dependencies into an image that runs the same everywhere. Not used in this project.

**Environment (dev / staging / prod)** — different instances of the app with different data and settings.

**IDE** — Integrated Development Environment. VS Code is one.

**LTS (Long Term Support)** — a version of Node.js (or any project) that receives fixes for a long window. Use LTS in production.

**Linter** — a tool that checks code for style/bug patterns. ESLint for JS.

**Monorepo** — one repo containing multiple projects (e.g. our `client/` + `server/`).

**Package manager (npm/yarn/pnpm)** — tool that installs and updates dependencies. We use npm.

**REPL** — Read-Eval-Print Loop. `node` in your terminal is one.

**Semver (Semantic Versioning)** — `MAJOR.MINOR.PATCH`. Breaking change bumps MAJOR; new feature bumps MINOR; bug fix bumps PATCH.

**Terminal / Shell / Console** — where you type commands. `bash`, `zsh`, `powershell` are shells.

---

Missing a term? Open an issue: `docs: add "____" to glossary`.
