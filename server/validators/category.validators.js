import { body } from 'express-validator';

export const createCategoryValidators = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters'),
  body('description').optional().trim().isLength({ max: 300 }).withMessage('Description must be 300 characters or fewer'),
  body('icon').optional().trim(),
  body('order').optional().isInt().withMessage('Order must be an integer'),
];

export const updateCategoryValidators = [
  body('name').optional().trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters'),
  body('description').optional().trim().isLength({ max: 300 }),
  body('icon').optional().trim(),
  body('order').optional().isInt(),
  body('isActive').optional().isBoolean(),
];

export default { createCategoryValidators, updateCategoryValidators };
