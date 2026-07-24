import { Router } from 'express';
import {
  getMe,
  updateMe,
  changePassword,
  deactivateMe,
  listUsers,
  getUserById,
  updateUser,
  resetUserPassword,
  deleteUser,
} from '../controllers/user.controller.js';
import {
  updateMeValidators,
  changePasswordValidators,
  adminUpdateUserValidators,
  adminResetPasswordValidators,
} from '../validators/user.validators.js';
import { handleValidation } from '../middleware/validate.middleware.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../config/constants.js';

const router = Router();

router.use(protect);

router.get('/me', getMe);
router.put('/me', updateMeValidators, handleValidation, updateMe);
router.put('/me/password', changePasswordValidators, handleValidation, changePassword);
router.delete('/me', deactivateMe);

router.get('/', authorize(ROLES.ADMIN), listUsers);
router.get('/:id', authorize(ROLES.ADMIN), getUserById);
router.put('/:id', authorize(ROLES.ADMIN), adminUpdateUserValidators, handleValidation, updateUser);
router.put('/:id/password', authorize(ROLES.ADMIN), adminResetPasswordValidators, handleValidation, resetUserPassword);
router.delete('/:id', authorize(ROLES.ADMIN), deleteUser);

export default router;
