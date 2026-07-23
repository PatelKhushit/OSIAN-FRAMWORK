import { Router } from 'express';
import {
  listCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/category.controller.js';
import { createCategoryValidators, updateCategoryValidators } from '../validators/category.validators.js';
import { idParamValidator } from '../validators/common.validators.js';
import { handleValidation } from '../middleware/validate.middleware.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../config/constants.js';

const router = Router();

router.get('/', listCategories);
router.get('/:slug', getCategoryBySlug);

router.post('/', protect, authorize(ROLES.ADMIN), createCategoryValidators, handleValidation, createCategory);
router.put('/:id', protect, authorize(ROLES.ADMIN), idParamValidator, updateCategoryValidators, handleValidation, updateCategory);
router.delete('/:id', protect, authorize(ROLES.ADMIN), idParamValidator, handleValidation, deleteCategory);

export default router;
