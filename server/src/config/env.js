/**
 * config/env.js — validates and exports environment variables.
 *
 * Why a config module? Two reasons:
 *
 * 1. FAIL FAST. If a required env var is missing, the app should crash on boot,
 *    not silently fail on the first request 20 minutes later.
 *
 * 2. Single source of truth. Every other file imports from here instead of
 *    scattered `process.env.WHATEVER` reads. When you rename a var, you change
 *    one file.
 */

const { z } = require('zod');

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  MONGO_URI: z.string().min(1, 'MONGO_URI is required'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:');
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

module.exports = parsed.data;
