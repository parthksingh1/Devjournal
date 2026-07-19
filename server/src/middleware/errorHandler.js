/**
 * middleware/errorHandler.js — the last stop for every error.
 *
 * Express identifies this as an error-handling middleware because it takes
 * FOUR arguments (err, req, res, next). Don't remove `next` even if unused.
 *
 * We map known error shapes to the right HTTP status:
 *   - Our own AppError subclasses carry statusCode → use it.
 *   - Mongoose validation errors → 400.
 *   - Mongoose duplicate-key errors (E11000) → 409.
 *   - Mongoose CastError (e.g. bad ObjectId in URL) → 400.
 *   - Anything else → 500.
 *
 * In development we include the stack trace. In production we don't leak it.
 */

const { AppError } = require('../utils/errors');
const env = require('../config/env');

// eslint-disable-next-line no-unused-vars
module.exports = function errorHandler(err, req, res, _next) {
  let statusCode = 500;
  let message = 'Internal server error';
  let details;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    if (err.details) details = err.details;
  } else if (err.name === 'ValidationError') {
    // Mongoose validation error
    statusCode = 400;
    message = 'Validation failed';
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.code === 11000) {
    // Mongo duplicate-key error
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0];
    message = `A record with that ${field || 'field'} already exists`;
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}`;
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Invalid or expired token';
  } else if (err.message) {
    message = err.message;
  }

  // Log the full error server-side (never send stack traces to the client
  // in production — they can leak file paths and code structure).
  if (statusCode >= 500) {
    console.error('[ERROR]', err);
  } else if (env.NODE_ENV === 'development') {
    console.warn('[WARN]', statusCode, message);
  }

  const payload = { error: message };
  if (details) payload.details = details;
  if (env.NODE_ENV === 'development' && statusCode >= 500) payload.stack = err.stack;

  res.status(statusCode).json(payload);
};
