const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAuth } = require('../middleware/auth');
const controller = require('../controllers/stats.controller');

const router = express.Router();

router.use(requireAuth);

router.get('/', asyncHandler(controller.summary));

module.exports = router;
