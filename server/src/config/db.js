/**
 * config/db.js — MongoDB connection helper.
 *
 * Mongoose maintains a global connection pool, so we only need to call
 * `mongoose.connect()` once. This module wraps it with logging and event
 * listeners so we notice when the DB drops out.
 */

const mongoose = require('mongoose');

async function connectDB(uri) {
  mongoose.connection.on('connected', () => console.log('📦 MongoDB connected'));
  mongoose.connection.on('error', (err) => console.error('MongoDB error:', err));
  mongoose.connection.on('disconnected', () => console.warn('⚠️  MongoDB disconnected'));

  // Strict query is the default in Mongoose 7+, but being explicit is good.
  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    // Mongoose 8 defaults are sensible; extra options can go here if needed.
  });
}

async function disconnectDB() {
  await mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB };
