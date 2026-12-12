import type { Request, Response } from 'express';
import { isCloudinaryConfigured } from '../config/cloudinary.js';
import { sanitizeDigitsPhone, sanitizeString } from '../middleware/validate.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { Experience } from '../models/Experience.js';
import { Project } from '../models/Project.js';
import { Service } from '../models/Service.js';
import { Settings } from '../models/Settings.js';
import { Skill } from '../models/Skill.js';
import { DEFAULT_PUBLIC_SETTINGS } from '../scripts/defaults.js';

export async function adminGetSettings(_req: Request, res: Response) {
  let settings = await Settings.findOne({ singletonKey: 'primary' })
    .select('whatsappNumber whatsappEnabled whatsappDefaultMessage')
    .lean();
  if (!settings) {
    const created = await Settings.create({ singletonKey: 'primary', ...DEFAULT_PUBLIC_SETTINGS });
    settings = {
      _id: created._id,
      whatsappNumber: created.whatsappNumber,
      whatsappEnabled: created.whatsappEnabled,
      whatsappDefaultMessage: created.whatsappDefaultMessage,
    };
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
  return res.json({
    settings: {
      _id: settings._id,
      whatsappNumber: settings.whatsappNumber,
      whatsappEnabled: settings.whatsappEnabled,
      whatsappDefaultMessage: settings.whatsappDefaultMessage,
    },
  });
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
