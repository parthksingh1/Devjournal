# Frontend Guide

> A walk through every folder and file in `client/`. Read alongside the code.

## The 60-second summary

- **`index.html`** — the one HTML file Vite serves.
- **`src/main.jsx`** — mounts React, sets up providers.
- **`src/App.jsx`** — delegates to the router.
- **`src/routes/`** — routing table and the protected-route wrapper.
- **`src/pages/`** — route-level components (one per URL).
- **`src/components/ui/`** — reusable, dumb primitives (Button, Input, Card…).
- **`src/components/layout/`** — Navbar and the shared shell.
- **`src/features/<domain>/`** — domain-specific components + hooks (`problems`, `stats`).
- **`src/api/`** — axios instance + endpoint functions. Nothing else calls the backend.
- **`src/context/`** — global state via React Context (`AuthContext`).
- **`src/hooks/`** — reusable custom hooks (`useDebounce`).
- **`src/lib/`** — non-React utilities (`cn`, formatters).

---

## `main.jsx` — provider stack

The order of providers matters — outer ones are available to inner ones:

```
BrowserRouter          ← react-router-dom
  QueryClientProvider  ← @tanstack/react-query
    AuthProvider       ← our AuthContext
      <App />
    Toaster            ← sonner (toast notifications)
```

`AuthProvider` uses React Query internally (to call `/auth/me` on mount) — that's why it's inside `QueryClientProvider`. Swap the order and things break.

---

## `App.jsx` and `routes/`

`App.jsx` is one line: `<AppRoutes />`. All routing decisions live in `routes/AppRoutes.jsx`. Add a page = add a `<Route>` there.

### `ProtectedRoute.jsx`
Wraps children with an auth check. Three states:

- **Loading** (auth context is checking the token) → spinner.
- **Not logged in** → redirect to `/login`, remember where we came from.
- **Logged in** → render the children.

The "remember where we came from" bit uses React Router's `location.state.from`. After login, `LoginPage` reads it and navigates back.

### `AppRoutes.jsx`
Two groups:

1. **Public routes** — Login, Register, Public Profile. Anyone can hit these.
2. **Protected routes** — everything else. Wrapped in `<ProtectedRoute>` AND `<Layout>` (so they all share the Navbar). React Router's `<Outlet />` renders the matched child inside `Layout`.

---

## `pages/`

One component per URL. Pages compose UI primitives + feature hooks. They contain page-level state (search text, current page, form open/closed) and orchestrate mutations.

Read one to see the pattern: **`ProblemsPage.jsx`** is the best example — it has search, filters, pagination, empty state, error state, loading state, and a link to add. Every page follows this shape:

```jsx
export default function XPage() {
  // 1. Local UI state (search, filters, dialog open, etc.)
  const [state, setState] = useState(...);

  // 2. Server state via feature hooks
  const { data, isPending, isError } = useX(params);

  // 3. Mutations
  const create = useCreateX();

  // 4. Render — loading → error → empty → real
  if (isPending) return <Skeleton />;
  if (isError) return <ErrorBox />;
  if (data.length === 0) return <Empty />;
  return <Real data={data} />;
}
```

Every page in this app follows that pattern. Learn it once.

### Loading / error / empty states — always all three

Beginners ship "happy path only". Real apps handle three states:

- **Loading** — skeletons, not a blank screen or a spinner in the corner.
- **Error** — a message the user can act on.
- **Empty** — an invitation ("Log your first problem"), not silence.

Every page you build should handle all three from day one.

---

## `components/ui/`

The design system primitives. Every one:

- Accepts a `className` prop and merges it with `cn(...)`.
- Uses `forwardRef` so refs work through it (react-hook-form needs this).
- Uses CSS variables from `index.css` (never hardcoded colors).

If you find yourself pasting the same three Tailwind classes onto buttons across three files → make a new variant here.

**Rule of thumb**: primitives are "dumb" — they don't know about the domain. `<Button>` doesn't know what "problem" means. `<ProblemCard>` does.

---

## `components/layout/`

Not primitives, but not domain-specific either — the app chrome. Navbar and the outer Layout.

`Layout.jsx` uses React Router's `<Outlet />` to render the matched child page inside the chrome. If you want a completely different chrome for some pages (e.g. an admin area), you'd make `AdminLayout.jsx` and use it in `AppRoutes.jsx`.

---

## `features/<domain>/`

This is where the app gets specific. Each domain (`problems`, `stats`, `auth` if we grew it out) is a folder with:

- **`hooks.js`** — React Query hooks: `useProblems`, `useCreateProblem`, etc.
- **Feature components** — `ProblemCard`, `ProblemForm`, chart components.

**Why `features/` and not `components/`?** Because as the app grows, a flat `components/` becomes a garbage drawer. `features/problems/ProblemForm.jsx` immediately tells you what the component belongs to and where to look for related files.

### Feature hooks — the crucial pattern

Every read is a `useQuery`. Every write is a `useMutation` that invalidates the affected caches on success:

```js
export function useCreateProblem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: problemsApi.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['problems'] });  // list refetches
      qc.invalidateQueries({ queryKey: ['stats'] });     // dashboard updates
      toast.success('Problem added');
    },
    onError: (err) => toast.error(err.message),
  });
}
```

Invalidating the right cache keys keeps the UI honest. If you forget, the list won't update after you add a problem. If you invalidate too aggressively, you make unnecessary requests. Middle ground: invalidate only the keys that could have changed.

---

## `api/`

The seam between "React code" and "network code". Everything above this line is React; everything below is HTTP.

### `client.js` — the axios instance

- `baseURL` from `VITE_API_URL` (dev: `http://localhost:5000/api`, prod: whatever you configure).
- **Request interceptor**: attaches the JWT to every request.
- **Response interceptor**: 
  - Unwraps `response.data` so you get the parsed body, not the whole axios response.
  - On 401, clears the token (so the next protected route bounces to /login).
  - Reshapes errors into `{ message, details, status }` for the UI.

`getToken`/`setToken` live here too because localStorage is one implementation detail we might swap (for cookies or memory) later — one place to change.

### `auth.js`, `problems.js`, `stats.js`
One file per resource, each just a bag of functions. **These are the ONLY files that import the apiClient.** Components import from these.

---

## `context/AuthContext.jsx`

Global state that many components need: `user`, `loading`, `login`, `register`, `logout`.

**Why Context here and not React Query?** Auth state has behavior beyond fetching — login is a mutation that updates a value everyone reads. Context is the right tool. React Query holds the *cache* for `/auth/me`, but the *durable* "who's logged in" lives here.

The `useAuth()` hook throws if used outside the provider — a common bug and a friendly error message saves an hour of debugging.

---

## `hooks/`

Reusable hooks not tied to a specific feature.

**`useDebounce.js`** — returns a value that only updates after N ms of no changes. Used on the search input so we don't hammer the API on every keystroke.

---

## `lib/`

Non-React utility code. Pure functions. Testable.

**`utils.js`**:
- `cn(...classes)` — merges Tailwind classes, later wins over earlier.
- `formatDate`, `formatRelative` — date formatting.
- `DIFFICULTY_COLORS` — a lookup used across problem displays.

---

## The rules that keep this app maintainable

1. **Components never import `axios` directly.** Always go through `src/api/*`.
2. **Feature hooks are the only React-Query surface.** Pages call `useProblems()`, not `useQuery` directly.
3. **Primitives don't know the domain.** No `<ProblemButton>`. Just `<Button>` used inside a `ProblemForm`.
4. **Every list has an empty state.** If you can render "0 items", you must have designed what that looks like.
5. **Never mutate state.** `setItems([...items, x])`, not `items.push(x)`.
6. **List keys must be stable IDs.** `key={p.id}`, never `key={index}`.
7. **`useEffect` deps are not optional.** If ESLint's `exhaustive-deps` warns, fix it.

Break rule 1 once and 40 files develop their own auth-error handling. Follow it and everything scales.

---

Next up: **[AUTH_FLOW.md](AUTH_FLOW.md)** — how login/JWT actually works, with diagrams.
