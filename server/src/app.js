/**
 * src/app.js — assembles the Express app.
 *
 * Order matters in Express: middleware runs top to bottom on every request.
 * The order below is the standard "security → parsing → routes → errors" flow.
 *
 * 1. Security middleware (helmet, cors) — set headers before doing anything else.
 * 2. Request logging (morgan) — log every request so we can debug.
 * 3. Body parsers (express.json) — turn JSON bodies into `req.body`.
 * 4. Compression — gzip responses.
 * 5. Rate limiting on auth routes — prevent brute-force login attempts.
 * 6. Routes — the actual business endpoints.
 * 7. 404 handler — catch anything that fell through.
 * 8. Error handler — MUST be last. Catches errors from every route above.
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');

const env = require('./config/env');
const authRoutes = require('./routes/auth.routes');
const problemRoutes = require('./routes/problem.routes');
const statsRoutes = require('./routes/stats.routes');
const publicRoutes = require('./routes/public.routes');
const errorHandler = require('./middleware/errorHandler');
const { authLimiter } = require('./middleware/rateLimit');

const app = express();

// ─── 1. Security ─────────────────────────────────────────────────────────
app.use(helmet()); // sets sensible security-related HTTP headers
app.use(
  cors({
    origin: env.CLIENT_ORIGIN,
    credentials: true,
  }),
);

// ─── 2. Logging ──────────────────────────────────────────────────────────
if (env.NODE_ENV !== 'test') {
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ─── 3. Body parsing ─────────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── 4. Compression ──────────────────────────────────────────────────────
app.use(compression());

// ─── 5. Health check ─────────────────────────────────────────────────────
// Useful for uptime monitors and Docker healthchecks. Keep it dead simple.
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// ─── 6. Routes ───────────────────────────────────────────────────────────
// Note: `authLimiter` is applied ONLY to /api/auth — we don't want to
// rate-limit reads of problem lists.
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/public', publicRoutes);

// ─── 7. 404 fallback ─────────────────────────────────────────────────────
// Anything that didn't match a route above lands here.
app.use((req, res) => {
  res.status(404).json({ error: 'Not found', path: req.originalUrl });
});

// ─── 8. Error handler — MUST be last ─────────────────────────────────────
app.use(errorHandler);

module.exports = app;
