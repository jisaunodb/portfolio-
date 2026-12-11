import { Router } from 'express';
import {
  getPublicExperiences,
  getPublicProfile,
  getPublicProjectBySlug,
  getPublicProjects,
  getPublicServices,
  getPublicSettings,
  getPublicSkills,
  submitContactMessage,
} from '../controllers/publicController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { contactRateLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.get('/projects', asyncHandler(getPublicProjects));
router.get('/projects/:slug', asyncHandler(getPublicProjectBySlug));
router.get('/services', asyncHandler(getPublicServices));
router.get('/skills', asyncHandler(getPublicSkills));
router.get('/profile', asyncHandler(getPublicProfile));
router.get('/experiences', asyncHandler(getPublicExperiences));
router.get('/settings/public', asyncHandler(getPublicSettings));
router.post('/contact', contactRateLimiter, asyncHandler(submitContactMessage));

export default router;
