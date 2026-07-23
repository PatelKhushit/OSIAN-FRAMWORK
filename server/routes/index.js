import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import categoryRoutes from './category.routes.js';
import toolRoutes from './tool.routes.js';
import favoriteRoutes from './favorite.routes.js';
import reviewRoutes from './review.routes.js';
import premiumServiceRoutes from './premiumService.routes.js';
import searchRoutes from './search.routes.js';
import historyRoutes from './history.routes.js';
import analyticsRoutes from './analytics.routes.js';
import logRoutes from './log.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/categories', categoryRoutes);
router.use('/tools', toolRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/reviews', reviewRoutes);
router.use('/premium-services', premiumServiceRoutes);
router.use('/search', searchRoutes);
router.use('/history', historyRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/logs', logRoutes);

export default router;
