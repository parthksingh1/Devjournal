/**
 * scripts/seed.js — populate the DB with a demo user and sample problems.
 *
 * Run with: `npm run seed`
 * SAFE TO RE-RUN: it deletes the demo user's data first.
 *
 * This is the fastest way for a new contributor to get a "real-feeling" app
 * without adding 30 problems by hand.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');
const env = require('../config/env');
const User = require('../models/User');
const Problem = require('../models/Problem');

const DEMO_EMAIL = 'demo@devjournal.dev';

const SAMPLE_PROBLEMS = [
  { title: 'Two Sum', difficulty: 'easy', tags: ['array', 'hash-map'], url: 'https://leetcode.com/problems/two-sum/' },
  { title: 'Valid Parentheses', difficulty: 'easy', tags: ['stack', 'string'] },
  { title: 'Reverse Linked List', difficulty: 'easy', tags: ['linked-list'] },
  { title: 'Best Time to Buy and Sell Stock', difficulty: 'easy', tags: ['array', 'dp'] },
  { title: 'Merge Two Sorted Lists', difficulty: 'easy', tags: ['linked-list'] },
  { title: 'Maximum Subarray', difficulty: 'medium', tags: ['array', 'dp'] },
  { title: 'Add Two Numbers', difficulty: 'medium', tags: ['linked-list', 'math'] },
  { title: 'Longest Substring Without Repeating Characters', difficulty: 'medium', tags: ['string', 'sliding-window'] },
  { title: 'Container With Most Water', difficulty: 'medium', tags: ['array', 'two-pointers'] },
  { title: '3Sum', difficulty: 'medium', tags: ['array', 'two-pointers'] },
  { title: 'Group Anagrams', difficulty: 'medium', tags: ['hash-map', 'string'] },
  { title: 'Rotate Image', difficulty: 'medium', tags: ['array', 'math'] },
  { title: 'Word Break', difficulty: 'medium', tags: ['dp', 'string'] },
  { title: 'Course Schedule', difficulty: 'medium', tags: ['graph', 'topological-sort'] },
  { title: 'LRU Cache', difficulty: 'medium', tags: ['design', 'hash-map', 'linked-list'] },
  { title: 'Number of Islands', difficulty: 'medium', tags: ['graph', 'dfs', 'bfs'] },
  { title: 'Kth Largest Element in an Array', difficulty: 'medium', tags: ['heap', 'sorting'] },
  { title: 'Coin Change', difficulty: 'medium', tags: ['dp'] },
  { title: 'Product of Array Except Self', difficulty: 'medium', tags: ['array'] },
  { title: 'Trapping Rain Water', difficulty: 'hard', tags: ['array', 'two-pointers', 'dp'] },
  { title: 'Median of Two Sorted Arrays', difficulty: 'hard', tags: ['array', 'binary-search'] },
  { title: 'Regular Expression Matching', difficulty: 'hard', tags: ['dp', 'recursion'] },
  { title: 'Merge k Sorted Lists', difficulty: 'hard', tags: ['heap', 'linked-list'] },
  { title: 'Word Ladder', difficulty: 'hard', tags: ['bfs', 'graph'] },
  { title: 'Longest Valid Parentheses', difficulty: 'hard', tags: ['stack', 'dp'] },
  { title: 'Serialize and Deserialize Binary Tree', difficulty: 'hard', tags: ['tree', 'design'] },
  { title: 'Sliding Window Maximum', difficulty: 'hard', tags: ['sliding-window', 'deque'] },
  { title: 'Edit Distance', difficulty: 'hard', tags: ['dp', 'string'] },
  { title: 'Word Search II', difficulty: 'hard', tags: ['trie', 'backtracking'] },
  { title: 'N-Queens', difficulty: 'hard', tags: ['backtracking'] },
];

async function seed() {
  await connectDB(env.MONGO_URI);

  console.log('🧹 Cleaning old demo data...');
  const existing = await User.findOne({ email: DEMO_EMAIL });
  if (existing) {
    await Problem.deleteMany({ user: existing._id });
    await User.deleteOne({ _id: existing._id });
  }

  console.log('👤 Creating demo user...');
  const user = await User.create({
    email: DEMO_EMAIL,
    username: 'demo',
    password: 'demo1234',
    displayName: 'Demo User',
    bio: 'Learning MERN one problem at a time.',
    isPublic: true,
  });

  console.log(`📝 Inserting ${SAMPLE_PROBLEMS.length} sample problems...`);
  const now = Date.now();
  const docs = SAMPLE_PROBLEMS.map((p, i) => ({
    ...p,
    user: user._id,
    // Spread over the last 45 days so the streak/activity chart looks real.
    solvedAt: new Date(now - i * 36 * 60 * 60 * 1000),
    notes: '',
  }));
  await Problem.insertMany(docs);

  console.log(`✅ Seeded! Login with ${DEMO_EMAIL} / demo1234`);
  await disconnectDB();
}

seed().catch(async (err) => {
  console.error('❌ Seed failed:', err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
