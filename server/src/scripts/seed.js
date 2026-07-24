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
  { title: 'Two Sum', difficulty: 'easy', tags: ['array', 'hash-map'], language: 'JavaScript', url: 'https://leetcode.com/problems/two-sum/' },
  { title: 'Valid Parentheses', difficulty: 'easy', tags: ['stack', 'string'], language: 'Python', },
  { title: 'Reverse Linked List', difficulty: 'easy', tags: ['linked-list'], language: 'C++', },
  { title: 'Best Time to Buy and Sell Stock', difficulty: 'easy', tags: ['array', 'dp'], language: 'JavaScript', },
  { title: 'Merge Two Sorted Lists', difficulty: 'easy', tags: ['linked-list'], language: 'Python', },
  { title: 'Maximum Subarray', difficulty: 'medium', tags: ['array', 'dp'], language: 'C++', },
  { title: 'Add Two Numbers', difficulty: 'medium', tags: ['linked-list', 'math'], language: 'JavaScript', },
  { title: 'Longest Substring Without Repeating Characters', difficulty: 'medium', tags: ['string', 'sliding-window'], language: 'Python', },
  { title: 'Container With Most Water', difficulty: 'medium', tags: ['array', 'two-pointers'], language: 'C++', },
  { title: '3Sum', difficulty: 'medium', tags: ['array', 'two-pointers'], language: 'JavaScript', },
  { title: 'Group Anagrams', difficulty: 'medium', tags: ['hash-map', 'string'], language: 'Python', },
  { title: 'Rotate Image', difficulty: 'medium', tags: ['array', 'math'], language: 'C++', },
  { title: 'Word Break', difficulty: 'medium', tags: ['dp', 'string'], language: 'JavaScript', },
  { title: 'Course Schedule', difficulty: 'medium', tags: ['graph', 'topological-sort'], language: 'Python', },
  { title: 'LRU Cache', difficulty: 'medium', tags: ['design', 'hash-map', 'linked-list'], language: 'C++', },
  { title: 'Number of Islands', difficulty: 'medium', tags: ['graph', 'dfs', 'bfs'], language: 'JavaScript', },
  { title: 'Kth Largest Element in an Array', difficulty: 'medium', tags: ['heap', 'sorting'], language: 'Python', },
  { title: 'Coin Change', difficulty: 'medium', tags: ['dp'], language: 'C++', },
  { title: 'Product of Array Except Self', difficulty: 'medium', tags: ['array'], language: 'JavaScript', },
  { title: 'Trapping Rain Water', difficulty: 'hard', tags: ['array', 'two-pointers', 'dp'], language: 'Python', },
  { title: 'Median of Two Sorted Arrays', difficulty: 'hard', tags: ['array', 'binary-search'], language: 'C++', },
  { title: 'Regular Expression Matching', difficulty: 'hard', tags: ['dp', 'recursion'], language: 'JavaScript', },
  { title: 'Merge k Sorted Lists', difficulty: 'hard', tags: ['heap', 'linked-list'], language: 'Python', },
  { title: 'Word Ladder', difficulty: 'hard', tags: ['bfs', 'graph'], language: 'C++', },
  { title: 'Longest Valid Parentheses', difficulty: 'hard', tags: ['stack', 'dp'], language: 'JavaScript', },
  { title: 'Serialize and Deserialize Binary Tree', difficulty: 'hard', tags: ['tree', 'design'], language: 'Python', },
  { title: 'Sliding Window Maximum', difficulty: 'hard', tags: ['sliding-window', 'deque'], language: 'C++', },
  { title: 'Edit Distance', difficulty: 'hard', tags: ['dp', 'string'], language: 'JavaScript', },
  { title: 'Word Search II', difficulty: 'hard', tags: ['trie', 'backtracking'], language: 'Python', },
  { title: 'N-Queens', difficulty: 'hard', tags: ['backtracking'], language: 'C++', },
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
