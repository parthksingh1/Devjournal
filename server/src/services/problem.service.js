/**
 * services/problem.service.js — CRUD + list/search for problems.
 *
 * Every function is scoped to a userId — a user can only see and touch their
 * own problems. The `ownership check` happens by filtering on both `_id` AND
 * `user` in the query. If someone tries to GET /api/problems/<someone-else's-id>
 * they'll get a 404, not their data.
 */

const Problem = require('../models/Problem');
const { NotFoundError } = require('../utils/errors');

async function listForUser(userId, { q, tag, difficulty, page, limit, sort }) {
  const filter = { user: userId };
  if (tag) filter.tags = tag;
  if (difficulty) filter.difficulty = difficulty;
  if (q) {
    // Simple case-insensitive contains search on title. For real search at scale,
    // use MongoDB text indexes or Atlas Search.
    filter.title = { $regex: escapeRegex(q), $options: 'i' };
  }

  const [items, total] = await Promise.all([
    Problem.find(filter)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Problem.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

async function getOne(userId, id) {
  const problem = await Problem.findOne({ _id: id, user: userId });
  if (!problem) throw new NotFoundError('Problem not found');
  return problem;
}

async function create(userId, data) {
  return Problem.create({ ...data, user: userId });
}

async function update(userId, id, data) {
  const problem = await Problem.findOneAndUpdate({ _id: id, user: userId }, data, {
    new: true, // return the updated document, not the old one
    runValidators: true, // run schema validators on updates too
  });
  if (!problem) throw new NotFoundError('Problem not found');
  return problem;
}

async function remove(userId, id) {
  const result = await Problem.deleteOne({ _id: id, user: userId });
  if (result.deletedCount === 0) throw new NotFoundError('Problem not found');
}

// Utility — never trust user input inside a regex.
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { listForUser, getOne, create, update, remove };
