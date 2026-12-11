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
} from '../controllers/publicController';
import { contactRateLimiter } from '../middleware/rateLimit';

const router = Router();

router.get('/projects', getPublicProjects);
router.get('/projects/:slug', getPublicProjectBySlug);
router.get('/services', getPublicServices);
router.get('/skills', getPublicSkills);
router.get('/profile', getPublicProfile);
router.get('/experiences', getPublicExperiences);
router.get('/settings/public', getPublicSettings);
router.post('/contact', contactRateLimiter, submitContactMessage);

export default router;
