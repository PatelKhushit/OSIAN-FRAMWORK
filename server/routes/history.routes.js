import { Router } from 'express';
import { getHistory, clearHistory } from '../controllers/history.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect);
router.get('/', getHistory);
router.delete('/', clearHistory);

export default router;
