import { Router } from 'express';
import {
  adminCreateExperience,
  adminDeleteExperience,
  adminListExperiences,
  adminUpdateExperience,
} from '../controllers/experienceController';
import {
  adminDeleteMessage,
  adminGetMessage,
  adminListMessages,
  adminUpdateMessageStatus,
} from '../controllers/messageController';
import { adminGetProfile, adminUpdateProfile } from '../controllers/profileController';
import {
  adminCreateProject,
  adminDeleteProject,
  adminListProjects,
  adminUpdateProject,
} from '../controllers/projectController';
import {
  adminCreateService,
  adminDeleteService,
  adminListServices,
  adminUpdateService,
} from '../controllers/serviceController';
import {
  adminGetOverview,
  adminGetSettings,
  adminUpdateSettings,
} from '../controllers/settingsController';
import {
  adminCreateSkill,
  adminDeleteSkill,
  adminListSkills,
  adminUpdateSkill,
} from '../controllers/skillController';
import { adminUploadImage } from '../controllers/uploadController';
import { requireAdmin } from '../middleware/auth';
import { uploadImageMiddleware } from '../middleware/upload';

const router = Router();

// Enforce single-admin JWT + CSRF verification on every admin route
router.use(requireAdmin);

// Overview
router.get('/overview', adminGetOverview);

// Projects
router.get('/projects', adminListProjects);
router.post('/projects', adminCreateProject);
router.put('/projects/:id', adminUpdateProject);
router.delete('/projects/:id', adminDeleteProject);

// Services
router.get('/services', adminListServices);
router.post('/services', adminCreateService);
router.put('/services/:id', adminUpdateService);
router.delete('/services/:id', adminDeleteService);

// Skills
router.get('/skills', adminListSkills);
router.post('/skills', adminCreateSkill);
router.put('/skills/:id', adminUpdateSkill);
router.delete('/skills/:id', adminDeleteSkill);

// Messages
router.get('/messages', adminListMessages);
router.get('/messages/:id', adminGetMessage);
router.patch('/messages/:id', adminUpdateMessageStatus);
router.delete('/messages/:id', adminDeleteMessage);

// Profile
router.get('/profile', adminGetProfile);
router.put('/profile', adminUpdateProfile);

// Settings
router.get('/settings', adminGetSettings);
router.put('/settings', adminUpdateSettings);

// Experiences
router.get('/experiences', adminListExperiences);
router.post('/experiences', adminCreateExperience);
router.put('/experiences/:id', adminUpdateExperience);
router.delete('/experiences/:id', adminDeleteExperience);

// Cloudinary Media Upload
router.post('/upload', uploadImageMiddleware.single('image'), adminUploadImage);

export default router;
