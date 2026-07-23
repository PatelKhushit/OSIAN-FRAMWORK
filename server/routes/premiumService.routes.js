import { Router } from 'express';
import {
  listActivePremiumServices,
  createPremiumService,
  updatePremiumService,
  deletePremiumService,
} from '../controllers/premiumService.controller.js';
import { createPremiumServiceValidators, updatePremiumServiceValidators } from '../validators/premiumService.validators.js';
import { idParamValidator } from '../validators/common.validators.js';
import { handleValidation } from '../middleware/validate.middleware.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../config/constants.js';

const router = Router();

router.get('/', listActivePremiumServices);
router.post('/', protect, authorize(ROLES.ADMIN), createPremiumServiceValidators, handleValidation, createPremiumService);
router.put('/:id', protect, authorize(ROLES.ADMIN), idParamValidator, updatePremiumServiceValidators, handleValidation, updatePremiumService);
router.delete('/:id', protect, authorize(ROLES.ADMIN), idParamValidator, handleValidation, deletePremiumService);

export default router;
