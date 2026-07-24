import { body, param } from 'express-validator';
import { ROLES } from '../config/constants.js';

export const updateMeValidators = [
  body('email').optional().trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
  body('bio').optional().trim().isLength({ max: 280 }).withMessage('Bio must be 280 characters or fewer'),
  body('avatarUrl').optional({ checkFalsy: true }).trim().isURL().withMessage('Avatar must be a valid URL'),
];

export const changePasswordValidators = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
];

export const adminUpdateUserValidators = [
  param('id').isMongoId().withMessage('Invalid user id'),
  body('role').optional().isIn(Object.values(ROLES)).withMessage('Invalid role'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  body('email').optional().trim().isEmail().withMessage('A valid email is required').normalizeEmail(),
];

export const adminResetPasswordValidators = [
  param('id').isMongoId().withMessage('Invalid user id'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
];

export default { updateMeValidators, changePasswordValidators, adminUpdateUserValidators, adminResetPasswordValidators };
