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
/**
 * Retrieves a paginated list of problems for a specific user, with optional filtering and sorting. *
 * @param {string} userId - ID of the authenticated user.
 * @param {Object} param1 - Filtering and sorting options.
 * @param {string} param1.q - Search query.
 * @param {string} param1.tag - Tag to filter by.
 * @param {string} param1.difficulty - Difficulty level to filter by.
 * @param {number} param1.page - Page number for pagination.
 * @param {number} param1.limit - Number of items per page.
 * @param {Object} param1.sort - Sorting options.
 * @returns {Promise<Object>} - Paginated list of problems.
 * @throws {Error} - If database operation fails.
 */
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
/**
 * Retrieves a single problem belonging to a specific user. *
 * @param {string} userId -  ID of the authenticated user.
 * @param {string} id - Problem ID.
 * @returns {Promise<Object>} - The requested problem.
 * @throws {NotFoundError} - If the problem does not exist.
 */
async function getOne(userId, id) {
  const problem = await Problem.findOne({ _id: id, user: userId });
  if (!problem) throw new NotFoundError('Problem not found');
  return problem;
}

/**
 * Creates a new problem for the authenticated user. *
 * @param {string} userId - ID of the authenticated user.
 * @param {Object} data - Problem details.
 * @returns {Promise<Object>} - Newly created problem.
 * @throws {Error} - If validation or database operation fails.
 */
async function create(userId, data) {
  return Problem.create({ ...data, user: userId });
}
/**
  * Updates an existing problem owned by the authenticated user. *
 * @param {string} userId - ID of the authenticated user.
 * @param {string} id - Problem ID.
 * @param {Object} data - Updated problem details.
 * @returns {Promise<Object>} - The updated problem.
 * @throws {NotFoundError} - If the problem does not exist.
 */
async function update(userId, id, data) {
  const problem = await Problem.findOneAndUpdate({ _id: id, user: userId }, data, {
    new: true, // return the updated document, not the old one
    runValidators: true, // run schema validators on updates too
  });
  if (!problem) throw new NotFoundError('Problem not found');
  return problem;
}
/**
 * Deletes a problem owned by the authenticated user. *
 * @param {string} userId - ID of the authenticated user.
 * @param {string} id - Problem ID.
 * @returns {Promise<void>} - Resolves if deletion is successful.
 * @throws {NotFoundError} - If the problem does not exist.
 */

async function remove(userId, id) {
  const result = await Problem.deleteOne({ _id: id, user: userId });
  if (result.deletedCount === 0) throw new NotFoundError('Problem not found');
}

// Utility — never trust user input inside a regex.
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { listForUser, getOne, create, update, remove };
