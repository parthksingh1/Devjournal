const statsService = require('../services/stats.service');

async function summary(req, res) {
  const data = await statsService.forUser(req.userId);
  res.json(data);
}

module.exports = { summary };
