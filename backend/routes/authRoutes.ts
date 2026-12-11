import { Router } from 'express';
import {
  bootstrapAdmin,
  getCurrentAdmin,
  getSetupStatus,
  loginAdmin,
  logoutAdmin,
} from '../controllers/authController';
import { requireAdmin } from '../middleware/auth';
import { authRateLimiter } from '../middleware/rateLimit';

const router = Router();

router.get('/setup-status', getSetupStatus);
router.post('/bootstrap', authRateLimiter, bootstrapAdmin);
router.post('/login', authRateLimiter, loginAdmin);
router.post('/logout', logoutAdmin);
router.get('/me', requireAdmin, getCurrentAdmin);

export default router;
