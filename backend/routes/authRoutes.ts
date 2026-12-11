import { Router } from 'express';
import {
  bootstrapAdmin,
  getCurrentAdmin,
  getSetupStatus,
  loginAdmin,
  logoutAdmin,
} from '../controllers/authController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAdmin } from '../middleware/auth.js';
import { authRateLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.get('/setup-status', asyncHandler(getSetupStatus));
router.post('/bootstrap', authRateLimiter, asyncHandler(bootstrapAdmin));
router.post('/login', authRateLimiter, asyncHandler(loginAdmin));
router.post('/logout', asyncHandler(logoutAdmin));
router.get('/me', requireAdmin, asyncHandler(getCurrentAdmin));

export default router;
