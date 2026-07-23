import { Router } from 'express';
import { updateOwnReview, deleteReview, listMyReviews, listAllReviews, approveReview, rejectReview } from '../controllers/review.controller.js';
import { updateReviewValidators } from '../validators/review.validators.js';
import { idParamValidator } from '../validators/common.validators.js';
import { handleValidation } from '../middleware/validate.middleware.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../config/constants.js';

const router = Router();

router.use(protect);

router.get('/me', listMyReviews);

router.get('/', authorize(ROLES.ADMIN), listAllReviews);
router.put('/:id/approve', authorize(ROLES.ADMIN), idParamValidator, handleValidation, approveReview);
router.put('/:id/reject', authorize(ROLES.ADMIN), idParamValidator, handleValidation, rejectReview);

router.put('/:id', idParamValidator, updateReviewValidators, handleValidation, updateOwnReview);
router.delete('/:id', idParamValidator, handleValidation, deleteReview);

export default router;
