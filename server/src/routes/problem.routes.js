const express = require('express');
const asyncHandler = require('../middleware/asyncHandler');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const {
  createProblemSchema,
  updateProblemSchema,
  idParamSchema,
  listProblemsSchema,
} = require('../validators/problem.schema');
const controller = require('../controllers/problem.controller');

const router = express.Router();

// EVERY route in this router requires auth.
router.use(requireAuth);

router.get('/', validate(listProblemsSchema), asyncHandler(controller.list));
router.get('/:id', validate(idParamSchema), asyncHandler(controller.getOne));
router.post('/', validate(createProblemSchema), asyncHandler(controller.create));
router.patch('/:id', validate(updateProblemSchema), asyncHandler(controller.update));
router.delete('/:id', validate(idParamSchema), asyncHandler(controller.remove));

module.exports = router;
