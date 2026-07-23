import { Router } from 'express';
import { listLogs, getLogById } from '../controllers/log.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../config/constants.js';

const router = Router();

router.use(protect, authorize(ROLES.ADMIN));
router.get('/', listLogs);
router.get('/:id', getLogById);

export default router;
