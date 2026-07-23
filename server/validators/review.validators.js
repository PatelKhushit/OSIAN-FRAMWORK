import { body } from 'express-validator';

export const createReviewValidators = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional({ checkFalsy: true }).trim().isLength({ max: 1000 }).withMessage('Comment must be 1000 characters or fewer'),
];

export const updateReviewValidators = [
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional({ checkFalsy: true }).trim().isLength({ max: 1000 }),
];

export default { createReviewValidators, updateReviewValidators };
