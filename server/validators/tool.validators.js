import { body } from 'express-validator';
import { PRICING_TYPES, SOURCE_TYPES } from '../config/constants.js';

export const createToolValidators = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Name must be 2-120 characters'),
  body('description').trim().isLength({ min: 10, max: 2000 }).withMessage('Description must be 10-2000 characters'),
  body('shortDescription').optional({ checkFalsy: true }).trim().isLength({ max: 160 }),
  body('link').trim().isURL({ require_protocol: true }).withMessage('Link must be a valid URL'),
  body('logoUrl').optional({ checkFalsy: true }).trim().isURL().withMessage('Logo must be a valid URL'),
  body('category').isMongoId().withMessage('A valid category is required'),
  body('tags').optional().isArray().withMessage('Tags must be an array of strings'),
  body('pricingType').isIn(PRICING_TYPES).withMessage('Invalid pricing type'),
  body('sourceType').optional().isIn(SOURCE_TYPES).withMessage('Invalid source type'),
];

export const updateToolValidators = [
  body('name').optional().trim().isLength({ min: 2, max: 120 }),
  body('description').optional().trim().isLength({ min: 10, max: 2000 }),
  body('shortDescription').optional({ checkFalsy: true }).trim().isLength({ max: 160 }),
  body('link').optional().trim().isURL({ require_protocol: true }),
  body('logoUrl').optional({ checkFalsy: true }).trim().isURL(),
  body('category').optional().isMongoId(),
  body('tags').optional().isArray(),
  body('pricingType').optional().isIn(PRICING_TYPES),
  body('sourceType').optional().isIn(SOURCE_TYPES),
  body('isFeatured').optional().isBoolean(),
];

export default { createToolValidators, updateToolValidators };
