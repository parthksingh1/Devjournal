const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const controller = require('../controllers/public.controller');

const router = express.Router();

router.get('/profile/:username', asyncHandler(controller.profile));

module.exports = router;
