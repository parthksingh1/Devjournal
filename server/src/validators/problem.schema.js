/**
 * validators/problem.schema.js — Zod schemas for problem endpoints.
 */

const { z } = require('zod');

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');

const problemBody = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  url: z.string().url('URL must be a valid URL').optional().or(z.literal('')),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.array(z.string().min(1).max(30)).max(10).optional().default([]),
  notes: z.string().max(5000).optional().default(''),
  language: z.string().max(30).optional(),
  solvedAt: z.coerce.date().optional(),
});

const createProblemSchema = z.object({
  body: problemBody,
});

const updateProblemSchema = z.object({
  params: z.object({ id: objectId }),
  body: problemBody.partial(),
});

const idParamSchema = z.object({
  params: z.object({ id: objectId }),
});

const listProblemsSchema = z.object({
  query: z.object({
    q: z.string().optional(),
    tag: z.string().optional(),
    difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    sort: z.enum(['solvedAt', '-solvedAt', 'createdAt', '-createdAt']).default('-solvedAt'),
  }),
});

module.exports = {
  createProblemSchema,
  updateProblemSchema,
  idParamSchema,
  listProblemsSchema,
};
