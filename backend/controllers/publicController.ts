import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import { getDatabaseDiagnostics, isDatabaseConnected } from '../config/db.js';
import { isValidEmail, sanitizeString } from '../middleware/validate.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { Experience } from '../models/Experience.js';
import { Profile } from '../models/Profile.js';
import { Project } from '../models/Project.js';
import { Service } from '../models/Service.js';
import { Settings } from '../models/Settings.js';
import { Skill } from '../models/Skill.js';
import {
  DEFAULT_EXPERIENCES_SEED,
  DEFAULT_PORTFOLIO_STATS,
  DEFAULT_PUBLIC_PROFILE,
  DEFAULT_PUBLIC_SETTINGS,
  DEFAULT_SERVICES_SEED,
  DEFAULT_SKILLS_SEED,
} from '../scripts/defaults.js';

export async function getPublicProjects(_req: Request, res: Response) {
  if (!isDatabaseConnected()) {
    return res.json({ projects: [], source: 'unconnected' });
  }

  const projects = await Project.find({ status: 'published' })
    .sort({ featured: -1, completionDate: -1, createdAt: -1 })
    .lean();

  return res.json({ projects, source: 'database' });
}

export async function getPublicProjectBySlug(req: Request, res: Response) {
  if (!isDatabaseConnected()) {
    return res.status(503).json({ error: 'Database is not connected.' });
  }

  const slug = sanitizeString(req.params.slug, 160).toLowerCase();
  if (!slug) {
    return res.status(400).json({ error: 'Invalid project slug.' });
  }

  const project = await Project.findOne({ slug, status: 'published' }).lean();
  if (!project) {
    return res.status(404).json({ error: 'Project not found.' });
  }

  return res.json({ project });
}

export async function getPublicServices(_req: Request, res: Response) {
  if (!isDatabaseConnected()) {
    return res.json({ services: DEFAULT_SERVICES_SEED, source: 'fallback' });
  }

  const services = await Service.find({ isActive: true })
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();

  return res.json({
    services: services.length > 0 ? services : DEFAULT_SERVICES_SEED,
    source: services.length > 0 ? 'database' : 'fallback',
  });
}

export async function getPublicSkills(_req: Request, res: Response) {
  if (!isDatabaseConnected()) {
    return res.json({ skills: DEFAULT_SKILLS_SEED, source: 'fallback' });
  }

  const skills = await Skill.find({ isActive: true })
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();

  return res.json({
    skills: skills.length > 0 ? skills : DEFAULT_SKILLS_SEED,
    source: skills.length > 0 ? 'database' : 'fallback',
  });
}

export async function getPublicProfile(_req: Request, res: Response) {
  if (!isDatabaseConnected()) {
    return res.json({ profile: DEFAULT_PUBLIC_PROFILE, source: 'fallback' });
  }

  const profile = await Profile.findOne({ singletonKey: 'primary' })
    .select('-_id -singletonKey -__v')
    .lean();

  const normalized = profile
    ? {
        ...profile,
        portfolioStats:
          Array.isArray(profile.portfolioStats) && profile.portfolioStats.length > 0
            ? profile.portfolioStats
            : DEFAULT_PORTFOLIO_STATS,
      }
    : DEFAULT_PUBLIC_PROFILE;

  return res.json({
    profile: normalized,
    source: profile ? 'database' : 'fallback',
  });
}

export async function getPublicExperiences(_req: Request, res: Response) {
  if (!isDatabaseConnected()) {
    return res.json({ experiences: DEFAULT_EXPERIENCES_SEED, source: 'fallback' });
  }

  const experiences = await Experience.find()
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();

  return res.json({
    experiences: experiences.length > 0 ? experiences : DEFAULT_EXPERIENCES_SEED,
    source: experiences.length > 0 ? 'database' : 'fallback',
  });
}

export async function getPublicSettings(_req: Request, res: Response) {
  if (!isDatabaseConnected()) {
    return res.json({ settings: DEFAULT_PUBLIC_SETTINGS, source: 'fallback' });
  }

  const settings = await Settings.findOne({ singletonKey: 'primary' })
    .select('-_id whatsappNumber whatsappEnabled whatsappDefaultMessage')
    .lean();

  return res.json({
    settings: settings ?? DEFAULT_PUBLIC_SETTINGS,
    source: settings ? 'database' : 'fallback',
  });
}

export async function submitContactMessage(req: Request, res: Response) {
  if (!isDatabaseConnected()) {
    const db = getDatabaseDiagnostics();
    const errorMsg = !db.configured
      ? 'MONGODB_URI is missing in this Vercel environment. Enable Production & Preview for MONGODB_URI in Vercel and redeploy.'
      : db.issue === 'auth_failed'
        ? 'MongoDB authentication failed. Verify your MONGODB_URI username/password (URL-encode special characters).'
        : 'Unable to reach MongoDB Atlas. Allow 0.0.0.0/0 in MongoDB Atlas Network Access and verify MONGODB_URI.';
    return res.status(503).json({
      error: errorMsg,
    });
  }

  // Honeypot spam trap
  const honeypot = sanitizeString(req.body?.website, 100);
  if (honeypot) {
    return res.status(201).json({ message: 'Thank you. Your message has been received.' });
  }

  const fullName = sanitizeString(req.body?.fullName, 120);
  const email = sanitizeString(req.body?.email, 160).toLowerCase();
  const subject = sanitizeString(req.body?.subject, 180);
  const projectType = sanitizeString(req.body?.projectType, 120);
  const budget = sanitizeString(req.body?.budget, 80);
  const message = sanitizeString(req.body?.message, 4000);

  if (fullName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  if (subject.length < 3) {
    return res.status(400).json({ error: 'Please enter a subject for your inquiry.' });
  }
  if (!projectType) {
    return res.status(400).json({ error: 'Please select a project type.' });
  }
  if (message.length < 10) {
    return res.status(400).json({ error: 'Please share at least 10 characters about your project.' });
  }

  const rawIp = req.ip || req.socket.remoteAddress || 'unknown';
  const ipHash = crypto.createHash('sha256').update(rawIp).digest('hex').slice(0, 16);

  await ContactMessage.create({
    fullName,
    email,
    subject,
    projectType,
    budget,
    message,
    status: 'unread',
    ipHash,
  });

  return res.status(201).json({
    message: 'Your inquiry has been received and saved. I will respond shortly.',
  });
}
