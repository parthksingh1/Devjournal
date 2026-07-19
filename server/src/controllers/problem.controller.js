/**
 * controllers/problem.controller.js
 *
 * Thin HTTP layer over the problem service. Notice how each function is
 * ~2 lines: read from req, call service, respond. Every one is small enough
 * to fit on a single screen.
 */

const problemService = require('../services/problem.service');

async function list(req, res) {
  const result = await problemService.listForUser(req.userId, req.query);
  res.json(result);
}

async function getOne(req, res) {
  const problem = await problemService.getOne(req.userId, req.params.id);
  res.json({ problem });
}

async function create(req, res) {
  const problem = await problemService.create(req.userId, req.body);
  res.status(201).json({ problem });
}

async function update(req, res) {
  const problem = await problemService.update(req.userId, req.params.id, req.body);
  res.json({ problem });
}

async function remove(req, res) {
  await problemService.remove(req.userId, req.params.id);
  res.status(204).end();
}

module.exports = { list, getOne, create, update, remove };
