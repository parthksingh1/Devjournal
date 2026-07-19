/**
 * services/stats.service.js — aggregations for the dashboard.
 *
 * This is where MongoDB's aggregation pipeline shines. Instead of pulling
 * every document into Node and looping, we push the work to the database.
 * Learning aggregations is a big level-up.
 */

const Problem = require('../models/Problem');
const { calculateStreaks, toDayKey } = require('../utils/streak');

async function forUser(userId) {
  const [total, byDifficulty, byTag, activity, solvedDates] = await Promise.all([
    Problem.countDocuments({ user: userId }),
    aggregateByDifficulty(userId),
    aggregateTopTags(userId),
    aggregateDailyActivity(userId),
    Problem.find({ user: userId }).select('solvedAt').lean(),
  ]);

  const streaks = calculateStreaks(solvedDates.map((d) => d.solvedAt));

  return {
    total,
    byDifficulty,
    topTags: byTag,
    activity,
    streaks,
  };
}

async function aggregateByDifficulty(userId) {
  const rows = await Problem.aggregate([
    { $match: { user: toObjectId(userId) } },
    { $group: { _id: '$difficulty', count: { $sum: 1 } } },
  ]);
  const out = { easy: 0, medium: 0, hard: 0 };
  rows.forEach((r) => {
    out[r._id] = r.count;
  });
  return out;
}

async function aggregateTopTags(userId, top = 10) {
  return Problem.aggregate([
    { $match: { user: toObjectId(userId) } },
    { $unwind: '$tags' },
    { $group: { _id: '$tags', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: top },
    { $project: { _id: 0, tag: '$_id', count: 1 } },
  ]);
}

async function aggregateDailyActivity(userId, days = 90) {
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - days);
  const rows = await Problem.find({ user: userId, solvedAt: { $gte: since } })
    .select('solvedAt')
    .lean();

  const map = new Map();
  rows.forEach((r) => {
    const key = toDayKey(r.solvedAt);
    map.set(key, (map.get(key) || 0) + 1);
  });

  return [...map.entries()].map(([date, count]) => ({ date, count }));
}

function toObjectId(id) {
  // Lazy require to avoid a hard dep at the top of the file.
  const { Types } = require('mongoose');
  return new Types.ObjectId(id);
}

module.exports = { forUser };
