/**
 * server.js — the entry point.
 *
 * Why is this separate from `src/app.js`?
 * Because we want app assembly (routes, middleware) separate from the "start the
 * HTTP server + connect to the database" side-effects. This makes the app easier
 * to test — a test file can import `app` without starting a real server.
 *
 * Boot order:
 *   1. Load env vars from .env (must happen before anything reads process.env).
 *   2. Connect to MongoDB.
 *   3. Start Express listening on PORT.
 *   4. Handle unexpected shutdown gracefully.
 */

require('dotenv').config();

const app = require('./src/app');
const { connectDB } = require('./src/config/db');
const env = require('./src/config/env');

async function start() {
  try {
    await connectDB(env.MONGO_URI);

    const server = app.listen(env.PORT, () => {
      console.log(`🚀 Server ready on http://localhost:${env.PORT}`);
      console.log(`   Environment: ${env.NODE_ENV}`);
    });

    // Graceful shutdown — close the HTTP server + DB connection cleanly on SIGTERM/SIGINT.
    // Without this, Docker/Kubernetes will kill the process mid-request.
    const shutdown = (signal) => {
      console.log(`\n${signal} received, shutting down gracefully...`);
      server.close(() => {
        console.log('HTTP server closed.');
        process.exit(0);
      });
    };
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
}

start();
