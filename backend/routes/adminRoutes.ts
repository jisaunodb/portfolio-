import { Router } from 'express';
import {
  adminCreateExperience,
  adminDeleteExperience,
  adminListExperiences,
  adminUpdateExperience,
} from '../controllers/experienceController.js';
import {
  adminDeleteMessage,
  adminGetMessage,
  adminListMessages,
  adminUpdateMessageStatus,
} from '../controllers/messageController.js';
import { adminGetProfile, adminUpdateProfile } from '../controllers/profileController.js';
import {
  adminCreateProject,
  adminDeleteProject,
  adminListProjects,
  adminUpdateProject,
} from '../controllers/projectController.js';
import {
  adminCreateService,
  adminDeleteService,
  adminListServices,
  adminUpdateService,
} from '../controllers/serviceController.js';
import {
  adminGetOverview,
  adminGetSettings,
  adminUpdateSettings,
} from '../controllers/settingsController.js';
import {
  adminCreateSkill,
  adminDeleteSkill,
  adminListSkills,
  adminUpdateSkill,
} from '../controllers/skillController.js';
import { adminUploadImage } from '../controllers/uploadController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadImageMiddleware } from '../middleware/upload.js';

const router = Router();

// Enforce single-admin JWT + CSRF verification on every admin route
router.use(requireAdmin);

// Overview
router.get('/overview', asyncHandler(adminGetOverview));

// Projects
router.get('/projects', asyncHandler(adminListProjects));
router.post('/projects', asyncHandler(adminCreateProject));
router.put('/projects/:id', asyncHandler(adminUpdateProject));
router.delete('/projects/:id', asyncHandler(adminDeleteProject));

// Services
router.get('/services', asyncHandler(adminListServices));
router.post('/services', asyncHandler(adminCreateService));
router.put('/services/:id', asyncHandler(adminUpdateService));
router.delete('/services/:id', asyncHandler(adminDeleteService));

// Skills
router.get('/skills', asyncHandler(adminListSkills));
router.post('/skills', asyncHandler(adminCreateSkill));
router.put('/skills/:id', asyncHandler(adminUpdateSkill));
router.delete('/skills/:id', asyncHandler(adminDeleteSkill));

// Messages
router.get('/messages', asyncHandler(adminListMessages));
router.get('/messages/:id', asyncHandler(adminGetMessage));
router.patch('/messages/:id', asyncHandler(adminUpdateMessageStatus));
router.delete('/messages/:id', asyncHandler(adminDeleteMessage));

// Profile
router.get('/profile', asyncHandler(adminGetProfile));
router.put('/profile', asyncHandler(adminUpdateProfile));

// Settings
router.get('/settings', asyncHandler(adminGetSettings));
router.put('/settings', asyncHandler(adminUpdateSettings));

// Experiences
router.get('/experiences', asyncHandler(adminListExperiences));
router.post('/experiences', asyncHandler(adminCreateExperience));
router.put('/experiences/:id', asyncHandler(adminUpdateExperience));
router.delete('/experiences/:id', asyncHandler(adminDeleteExperience));

// Cloudinary Media Upload
router.post('/upload', uploadImageMiddleware.single('image'), asyncHandler(adminUploadImage));

export default router;
