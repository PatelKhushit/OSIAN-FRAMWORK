import { body } from 'express-validator';
import { PREMIUM_PLANS } from '../config/constants.js';

export const createPremiumServiceValidators = [
  body('tool').isMongoId().withMessage('A valid tool is required'),
  body('planName').isIn(PREMIUM_PLANS).withMessage('Invalid plan name'),
  body('priority').optional().isInt().withMessage('Priority must be an integer'),
  body('endDate').optional({ checkFalsy: true }).isISO8601().withMessage('endDate must be a valid date'),
  body('notes').optional({ checkFalsy: true }).trim().isLength({ max: 500 }),
];

export const updatePremiumServiceValidators = [
  body('planName').optional().isIn(PREMIUM_PLANS),
  body('isActive').optional().isBoolean(),
  body('priority').optional().isInt(),
  body('endDate').optional({ checkFalsy: true }).isISO8601(),
  body('notes').optional({ checkFalsy: true }).trim().isLength({ max: 500 }),
];

export default { createPremiumServiceValidators, updatePremiumServiceValidators };
