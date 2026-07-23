import { Router } from 'express';
import { getOverview, getToolAnalytics, getUserGrowth } from '../controllers/analytics.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { ROLES } from '../config/constants.js';

const router = Router();

router.use(protect, authorize(ROLES.ADMIN));
router.get('/overview', getOverview);
router.get('/tools', getToolAnalytics);
router.get('/users', getUserGrowth);

export default router;
