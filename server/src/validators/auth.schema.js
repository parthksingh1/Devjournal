/**
 * validators/auth.schema.js — Zod schemas for auth requests.
 *
 * These describe EXACTLY what a valid request body looks like. The `validate`
 * middleware uses them to reject bad input before it reaches the controller.
 */

const { z } = require('zod');

const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email'),
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .max(30)
      .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, _ and -'),
    password: z.string().min(8, 'Password must be at least 8 characters').max(100),
    displayName: z.string().max(60).optional(),
  }),
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email'),
    password: z.string().min(1, 'Password is required'),
  }),
});

module.exports = { registerSchema, loginSchema };
