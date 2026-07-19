/**
 * utils/errors.js — custom error classes.
 *
 * WHY:
 *   By default `throw new Error('...')` gives a 500. We often want to throw
 *   a specific HTTP status (400 for bad input, 404 when a doc doesn't exist,
 *   401 when unauthenticated). Custom error classes carry the status code
 *   with them; the central errorHandler then reads that and sends the right
 *   response.
 *
 * USAGE:
 *   throw new NotFoundError('Problem not found');
 *   throw new UnauthorizedError();
 *   throw new BadRequestError('Difficulty must be easy, medium, or hard');
 */

class AppError extends Error {
  constructor(message, statusCode = 500, details) {
    super(message);
    this.statusCode = statusCode;
    this.name = this.constructor.name;
    // Optional field-level details (e.g. Zod validation errors).
    if (details) this.details = details;
    // Captures a cleaner stack trace on V8 (Node).
    Error.captureStackTrace?.(this, this.constructor);
  }
}

class BadRequestError extends AppError {
  constructor(message = 'Bad request', details) {
    super(message, 400, details);
  }
}

class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, 401);
  }
}

class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(message, 403);
  }
}

class NotFoundError extends AppError {
  constructor(message = 'Not found') {
    super(message, 404);
  }
}

class ConflictError extends AppError {
  constructor(message = 'Conflict') {
    super(message, 409);
  }
}

module.exports = {
  AppError,
  BadRequestError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError,
};
