/**
 * controllers/auth.controller.js — HTTP glue for auth.
 *
 * Controllers are DELIBERATELY THIN. They:
 *   1. Read what they need from req.
 *   2. Call the service.
 *   3. Send a response.
 *
 * They don't have business logic. They don't touch models directly. This
 * separation keeps controllers testable, swappable, and mostly boring —
 * which is a good thing.
 */

const authService = require('../services/auth.service');

async function register(req, res) {
  const { user, token } = await authService.register(req.body);
  res.status(201).json({ user, token });
}

async function login(req, res) {
  const { user, token } = await authService.login(req.body);
  res.json({ user, token });
}

async function me(req, res) {
  const user = await authService.getCurrentUser(req.userId);
  res.json({ user });
}

module.exports = { register, login, me };
