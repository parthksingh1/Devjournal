# Auth Flow

> How login and JWT authentication actually work in this app. If any of this feels magical, this doc unmagics it.

## What's a JWT, actually?

A **JSON Web Token** is a string that looks like:

```
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI2NmY..._X0.HGbOvT-...
        HEADER      .        PAYLOAD          . SIGNATURE
```

Three base64-encoded parts, separated by dots:

1. **Header** — algorithm used (e.g. `HS256`).
2. **Payload** — arbitrary JSON. We put the user's id here (`sub`) and an expiration (`exp`).
3. **Signature** — HMAC of header + payload, computed with our `JWT_SECRET`.

The magic: the payload is readable by anyone (paste your JWT into [jwt.io](https://jwt.io) and see), but the signature can't be recreated without the secret. So a client can't tamper — if they change the payload, the signature won't match, and `jwt.verify()` throws.

**Rule**: JWTs are NOT encrypted. Never put a password or anything sensitive in them.

---

## The login flow

```
┌─────────┐                            ┌──────────┐                     ┌──────────┐
│ Browser │                            │  Express │                     │  Mongo   │
└────┬────┘                            └────┬─────┘                     └────┬─────┘
     │                                      │                                │
     │ POST /api/auth/login                  │                                │
     │ { email, password }                   │                                │
     ├──────────────────────────────────────▶│                                │
     │                                      │                                │
     │                                      │ authService.login()            │
     │                                      │ User.findOne({email})           │
     │                                      │ .select('+password')            │
     │                                      ├───────────────────────────────▶│
     │                                      │                                │
     │                                      │ ◀───── user (with hash) ───────┤
     │                                      │                                │
     │                                      │ bcrypt.compare(input, hash)    │
     │                                      │                                │
     │                                      │ jwt.sign({sub: user.id})       │
     │                                      │                                │
     │ 200 { user, token }                   │                                │
     │◀──────────────────────────────────────┤                                │
     │                                      │                                │
     │ setToken(token) → localStorage        │                                │
     │ setUser(user) → React state           │                                │
     │                                      │                                │
```

Then, the user navigates to `/dashboard`. `AppRoutes` renders `<ProtectedRoute>`, which checks `useAuth().user`. It's set → render the page.

---

## The authenticated request flow

When the user is logged in and clicks something that calls the API:

```
┌─────────┐                            ┌──────────┐                     ┌──────────┐
│ React   │                            │  Express │                     │  Mongo   │
└────┬────┘                            └────┬─────┘                     └────┬─────┘
     │ apiClient.get('/problems')           │                                │
     │                                      │                                │
     │ [interceptor] attach                  │                                │
     │ Authorization: Bearer <token>         │                                │
     │                                      │                                │
     │ GET /api/problems                     │                                │
     ├──────────────────────────────────────▶│                                │
     │                                      │                                │
     │                                      │ helmet, cors, morgan            │
     │                                      │ express.json                    │
     │                                      │                                │
     │                                      │ [requireAuth] middleware        │
     │                                      │  - read Authorization header   │
     │                                      │  - jwt.verify(token, SECRET)   │
     │                                      │  - req.userId = payload.sub    │
     │                                      │                                │
     │                                      │ [validate] middleware           │
     │                                      │  - Zod-parse req.query         │
     │                                      │                                │
     │                                      │ controller.list                 │
     │                                      │  → service.listForUser(userId) │
     │                                      │  → Problem.find({user: id})     │
     │                                      ├───────────────────────────────▶│
     │                                      │◀───── problems ────────────────┤
     │ 200 { items, pagination }             │                                │
     │◀──────────────────────────────────────┤                                │
     │                                      │                                │
     │ TanStack Query caches                 │                                │
     │ React re-renders with data            │                                │
```

Every protected endpoint runs the same middleware chain: verify the token, then handle the request. The controller can trust `req.userId` is a valid, authenticated user.

---

## What happens when the token expires

We sign tokens with `expiresIn: '7d'`. After 7 days, `jwt.verify()` throws `TokenExpiredError`.

1. Frontend makes a request → interceptor attaches the (expired) token.
2. Backend's `requireAuth` catches the JWT error → 401.
3. Frontend's response interceptor sees 401 → clears the token from localStorage.
4. The next protected route render → `AuthContext.user` is still cached, BUT the token is gone. Any next API call fails again, so the user gets bounced to /login eventually.

**Bug worth knowing about**: after a 401, the local `user` state in `AuthContext` is stale — we haven't cleared it. A more robust setup would call `logout()` from the interceptor. That's a seeded issue: **`fix: clear auth state on 401 from any endpoint`**.

---

## Storing the token — localStorage vs cookies

We use `localStorage`. Trade-offs:

**Pros**:
- Simple; works cross-origin without CORS gymnastics.
- Easy to attach via an axios interceptor.

**Cons**:
- Readable by any JS on the page. Vulnerable to **XSS** — if an attacker injects a script (via a bad markdown renderer, a compromised npm dep, etc.), they can steal the token.

**Alternative: httpOnly cookies**
- The cookie can't be read by JS → safer against XSS.
- But you need CSRF protection, and CORS gets more complex.

For a learning project, localStorage is fine. For a real production app handling sensitive data, use httpOnly cookies with a proper CSRF strategy.

---

## Password hashing — bcrypt

We hash passwords in a Mongoose `pre('save')` hook so no route can ever accidentally save plaintext.

```js
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});
```

- **Salt** is a random string mixed in before hashing so two users with the same password get different hashes. Prevents rainbow-table attacks.
- **Cost factor (10)** is how many rounds of hashing bcrypt does. Higher = slower = more secure. 10 is a sensible default in 2026.
- **`bcrypt.compare(plain, hash)`** compares in constant time — it doesn't leak "which character was wrong" via timing.

We NEVER store or return the plaintext password. We NEVER log it. If we did, we'd have to reset every user's password and file an incident report.

---

## Why the payload is `{ sub: user.id }`, not the whole user

Two reasons:

1. **Size** — tokens travel on every request. A 500-byte token adds up.
2. **Freshness** — if we bake the user's email into the token, and the user changes their email, we'd have to invalidate the token. Storing only the id means we look up the current user on every request (from cache, ideally).

`sub` is a JWT standard claim meaning "subject" — the entity the token is about.

---

## Common mistakes

- **Storing `password` in the JWT** — no, it's not encrypted, everyone can read it.
- **Skipping JWT verification** — "just trust the header" = you have no auth.
- **Long-lived tokens without a refresh mechanism** — if a token is stolen, the attacker has 7 days. Refresh tokens shorten that window.
- **Same JWT_SECRET across environments** — don't. Dev, staging, prod each get their own.
- **Comparing password strings with `===`** — timing attack. Always use bcrypt's compare.
- **Returning the password field from any query** — that's why we set `select: false` and add the `toJSON` transform.

---

## What would make this production-ready

- **Refresh tokens** — short-lived access token (15 min) + long-lived refresh token (30 days). Refresh silently in the background.
- **Rate limiting on login** — already done (`authLimiter`).
- **Password reset flow** — email a signed reset link. Not in scope for this project (seeded issue).
- **2FA** — TOTP via authenticator app.
- **Session revocation** — a `tokens_revoked` DB table you check on every request. Trades some latency for the ability to force-logout.

All seeded as issues so you can build them.

---

Next up: **[LEARNING_PATH.md](LEARNING_PATH.md)** — the ordered curriculum.
