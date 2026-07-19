/**
 * controllers/public.controller.js — endpoints that don't require auth.
 *
 * The public profile shows a subset of a user's data (only if isPublic=true).
 * Anyone with the URL can read it — that's the whole point.
 */

const User = require('../models/User');
const Problem = require('../models/Problem');
const statsService = require('../services/stats.service');
const { NotFoundError } = require('../utils/errors');

async function profile(req, res) {
  const user = await User.findOne({ username: req.params.username, isPublic: true }).select(
    'username displayName bio createdAt',
  );
  if (!user) throw new NotFoundError('Profile not found or private');

  const [recent, stats] = await Promise.all([
    Problem.find({ user: user._id }).sort('-solvedAt').limit(10).select('title difficulty tags solvedAt'),
    statsService.forUser(user._id),
  ]);

  res.json({ user, recent, stats });
}

module.exports = { profile };
