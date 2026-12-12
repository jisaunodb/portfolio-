import type { Request, Response } from 'express';
import { deleteCloudinaryAsset } from '../config/cloudinary.js';
import {
  isValidEmail,
  sanitizeDigitsPhone,
  sanitizeHttpUrl,
  sanitizeMediaAsset,
  sanitizeString,
} from '../middleware/validate.js';
import { Profile, type PortfolioStatItem } from '../models/Profile.js';
import { DEFAULT_PORTFOLIO_STATS, DEFAULT_PUBLIC_PROFILE } from '../scripts/defaults.js';

function sanitizePortfolioStats(raw: unknown): PortfolioStatItem[] | null {
  if (!Array.isArray(raw)) return null;
  const cleaned: PortfolioStatItem[] = [];
  for (let i = 0; i < Math.min(raw.length, 8); i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const label = sanitizeString(obj.label, 80);
    const value = sanitizeString(obj.value, 20);
    if (!label || !value) continue;
    cleaned.push({
      id: sanitizeString(obj.id, 60) || `stat-${i + 1}`,
      label,
      value,
      unit: sanitizeString(obj.unit, 12),
      note: sanitizeString(obj.note, 200),
    });
  }
  return cleaned;
}

export async function adminGetProfile(_req: Request, res: Response) {
  let profile = await Profile.findOne({ singletonKey: 'primary' }).lean();
  if (!profile) {
    profile = await Profile.create({ singletonKey: 'primary', ...DEFAULT_PUBLIC_PROFILE });
  }
  const normalizedProfile = {
    ...profile,
    portfolioStats:
      Array.isArray(profile.portfolioStats) && profile.portfolioStats.length > 0
        ? profile.portfolioStats
        : DEFAULT_PORTFOLIO_STATS,
  };
  return res.json({ profile: normalizedProfile });
}

export async function adminUpdateProfile(req: Request, res: Response) {
  let profile = await Profile.findOne({ singletonKey: 'primary' });
  if (!profile) {
    profile = new Profile({ singletonKey: 'primary', ...DEFAULT_PUBLIC_PROFILE });
  }

  if (typeof req.body?.fullName === 'string') {
    const fullName = sanitizeString(req.body.fullName, 100);
    if (!fullName) return res.status(400).json({ error: 'Full name is required.' });
    profile.fullName = fullName;
  }
  if (typeof req.body?.professionalTitle === 'string') {
    profile.professionalTitle = sanitizeString(req.body.professionalTitle, 140);
  }
  if (req.body?.profilePicture !== undefined) {
    const nextPic = sanitizeMediaAsset(req.body.profilePicture);
    if (profile.profilePicture?.publicId && profile.profilePicture.publicId !== nextPic.publicId) {
      await deleteCloudinaryAsset(profile.profilePicture.publicId);
    }
    profile.profilePicture = nextPic;
  }
  if (typeof req.body?.shortIntroduction === 'string') {
    profile.shortIntroduction = sanitizeString(req.body.shortIntroduction, 500);
  }
  if (typeof req.body?.aboutDescription === 'string') {
    profile.aboutDescription = sanitizeString(req.body.aboutDescription, 3000);
  }
  if (typeof req.body?.email === 'string') {
    const email = sanitizeString(req.body.email, 160).toLowerCase();
    if (email && !isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid email format.' });
    }
    profile.email = email;
  }
  if (typeof req.body?.location === 'string') {
    profile.location = sanitizeString(req.body.location, 120);
  }
  if (req.body?.githubUrl !== undefined) {
    profile.githubUrl = sanitizeHttpUrl(req.body.githubUrl);
  }
  if (req.body?.linkedinUrl !== undefined) {
    profile.linkedinUrl = sanitizeHttpUrl(req.body.linkedinUrl);
  }
  if (req.body?.facebookUrl !== undefined) {
    profile.facebookUrl = sanitizeHttpUrl(req.body.facebookUrl);
  }
  if (req.body?.whatsappNumber !== undefined) {
    profile.whatsappNumber = sanitizeDigitsPhone(req.body.whatsappNumber);
  }
  if (req.body?.resumePdfUrl !== undefined) {
    profile.resumePdfUrl = sanitizeHttpUrl(req.body.resumePdfUrl);
  }
  if (typeof req.body?.availabilityStatus === 'string') {
    profile.availabilityStatus = sanitizeString(req.body.availabilityStatus, 80);
  }
  if (req.body?.portfolioStats !== undefined) {
    const stats = sanitizePortfolioStats(req.body.portfolioStats);
    if (!stats || stats.length === 0) {
      return res
        .status(400)
        .json({ error: 'Include at least one portfolio statistic with a value and label.' });
    }
    profile.portfolioStats = stats;
  }

  await profile.save();
  return res.json({ profile });
}
