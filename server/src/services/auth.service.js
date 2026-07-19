/**
 * services/auth.service.js — the "how" of registration and login.
 *
 * Services hold BUSINESS LOGIC. They don't know about Express (no req/res).
 * They talk to the models. This means we could later expose the same logic
 * over a CLI, a GraphQL layer, or a background job with zero changes.
 *
 * Rule of thumb:
 *   Controller = translate HTTP <-> service arguments.
 *   Service    = do the actual work.
 *   Model      = persist and query data.
 */

const User = require('../models/User');
const { signToken } = require('../utils/jwt');
const { ConflictError, UnauthorizedError } = require('../utils/errors');

async function register({ email, username, password, displayName }) {
  const existing = await User.findOne({ $or: [{ email }, { username }] });
  if (existing) {
    throw new ConflictError(
      existing.email === email ? 'Email already in use' : 'Username already taken',
    );
  }

  const user = await User.create({
    email,
    username,
    password, // gets hashed by the pre('save') hook
    displayName: displayName || username,
  });

  const token = signToken({ sub: user.id });
  return { user, token };
}

async function login({ email, password }) {
  // We MUST `.select('+password')` because the schema hides password by default.
  const user = await User.findOne({ email }).select('+password');
  if (!user) throw new UnauthorizedError('Invalid credentials');

  const ok = await user.comparePassword(password);
  if (!ok) throw new UnauthorizedError('Invalid credentials');

  const token = signToken({ sub: user.id });
  // Re-fetch without the password so the returned object is clean.
  const clean = await User.findById(user.id);
  return { user: clean, token };
}

async function getCurrentUser(userId) {
  const user = await User.findById(userId);
  if (!user) throw new UnauthorizedError('User not found');
  return user;
}

module.exports = { register, login, getCurrentUser };
