/**
 * middleware/rateLimit.js — throttle auth endpoints to prevent brute force.
 *
 * WHY:
 *   Login and register endpoints are the most attractive targets for
 *   attackers. Rate-limiting by IP means a single attacker can't try
 *   millions of passwords.
 *
 * Note: express-rate-limit uses in-memory storage by default. In production
 * with multiple server instances, back it with Redis (see docs).
 */

const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 requests per window per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many attempts. Try again later.' },
});

module.exports = { authLimiter };
