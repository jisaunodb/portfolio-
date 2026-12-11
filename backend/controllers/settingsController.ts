import type { Request, Response } from 'express';
import { isCloudinaryConfigured } from '../config/cloudinary';
import { sanitizeDigitsPhone, sanitizeString } from '../middleware/validate';
import { ContactMessage } from '../models/ContactMessage';
import { Experience } from '../models/Experience';
import { Project } from '../models/Project';
import { Service } from '../models/Service';
import { Settings } from '../models/Settings';
import { Skill } from '../models/Skill';
import { DEFAULT_PUBLIC_SETTINGS } from '../scripts/defaults';

export async function adminGetSettings(_req: Request, res: Response) {
  let settings = await Settings.findOne({ singletonKey: 'primary' }).lean();
  if (!settings) {
    settings = await Settings.create({ singletonKey: 'primary', ...DEFAULT_PUBLIC_SETTINGS });
  }
  return res.json({ settings });
}

export async function adminUpdateSettings(req: Request, res: Response) {
  let settings = await Settings.findOne({ singletonKey: 'primary' });
  if (!settings) {
    settings = new Settings({ singletonKey: 'primary', ...DEFAULT_PUBLIC_SETTINGS });
  }

  if (req.body?.whatsappNumber !== undefined) {
    settings.whatsappNumber = sanitizeDigitsPhone(req.body.whatsappNumber);
  }
  if (typeof req.body?.whatsappEnabled === 'boolean') {
    settings.whatsappEnabled = req.body.whatsappEnabled;
  }
  if (typeof req.body?.whatsappDefaultMessage === 'string') {
    settings.whatsappDefaultMessage = sanitizeString(req.body.whatsappDefaultMessage, 400);
  }

  await settings.save();
  return res.json({ settings });
}

export async function adminGetOverview(_req: Request, res: Response) {
  const [
    totalProjects,
    publishedProjects,
    totalServices,
    activeServices,
    totalSkills,
    activeSkills,
    totalMessages,
    unreadMessages,
    totalExperiences,
    recentMessages,
  ] = await Promise.all([
    Project.countDocuments(),
    Project.countDocuments({ status: 'published' }),
    Service.countDocuments(),
    Service.countDocuments({ isActive: true }),
    Skill.countDocuments(),
    Skill.countDocuments({ isActive: true }),
    ContactMessage.countDocuments(),
    ContactMessage.countDocuments({ status: 'unread' }),
    Experience.countDocuments(),
    ContactMessage.find().sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  return res.json({
    overview: {
      totalProjects,
      publishedProjects,
      totalServices,
      activeServices,
      totalSkills,
      activeSkills,
      totalMessages,
      unreadMessages,
      totalExperiences,
      cloudinaryConfigured: isCloudinaryConfigured(),
    },
    recentMessages,
  });
}
