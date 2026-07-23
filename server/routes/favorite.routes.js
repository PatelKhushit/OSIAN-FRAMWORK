import { Router } from 'express';
import { listFavorites, addFavorite, removeFavorite } from '../controllers/favorite.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();

router.use(protect);
router.get('/', listFavorites);
router.post('/:toolId', addFavorite);
router.delete('/:toolId', removeFavorite);

export default router;
