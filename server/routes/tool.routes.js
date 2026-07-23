import { Router } from 'express';
import { listTools, getToolBySlug, visitTool, createTool, updateTool, deleteTool } from '../controllers/tool.controller.js';
import { listReviewsForTool, createOrUpdateReview } from '../controllers/review.controller.js';
import { createToolValidators, updateToolValidators } from '../validators/tool.validators.js';
import { createReviewValidators } from '../validators/review.validators.js';
import { idParamValidator } from '../validators/common.validators.js';
import { handleValidation } from '../middleware/validate.middleware.js';
import { protect, authorize, attachUserIfPresent } from '../middleware/auth.middleware.js';
import { ROLES } from '../config/constants.js';

const router = Router();

router.get('/', listTools);
router.get('/:slug', getToolBySlug);

router.post('/:id/visit', idParamValidator, handleValidation, attachUserIfPresent, visitTool);

router.post('/', protect, authorize(ROLES.ADMIN), createToolValidators, handleValidation, createTool);
router.put('/:id', protect, authorize(ROLES.ADMIN), idParamValidator, updateToolValidators, handleValidation, updateTool);
router.delete('/:id', protect, authorize(ROLES.ADMIN), idParamValidator, handleValidation, deleteTool);

router.get('/:toolId/reviews', listReviewsForTool);
router.post('/:toolId/reviews', protect, createReviewValidators, handleValidation, createOrUpdateReview);

export default router;
