import { Router } from 'express';
import { register, login, refresh, logout, logoutAll } from '../controllers/auth.controller.js';
import { registerValidators, loginValidators } from '../validators/auth.validators.js';
import { handleValidation } from '../middleware/validate.middleware.js';
import { protect } from '../middleware/auth.middleware.js';
import { authLimiter } from '../middleware/rateLimiters.js';

const router = Router();

router.post('/register', authLimiter, registerValidators, handleValidation, register);
router.post('/login', authLimiter, loginValidators, handleValidation, login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.post('/logout-all', protect, logoutAll);

export default router;
