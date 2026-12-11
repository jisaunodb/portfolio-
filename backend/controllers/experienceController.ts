import type { Request, Response } from 'express';
import { isValidObjectId, sanitizeString } from '../middleware/validate.js';
import { Experience } from '../models/Experience.js';

export async function adminListExperiences(_req: Request, res: Response) {
  const experiences = await Experience.find().sort({ displayOrder: 1, createdAt: -1 }).lean();
  return res.json({ experiences });
}

export async function adminCreateExperience(req: Request, res: Response) {
  const title = sanitizeString(req.body?.title, 140);
  const organization = sanitizeString(req.body?.organization, 140);
  const startDate = sanitizeString(req.body?.startDate, 40);
  const endDate = sanitizeString(req.body?.endDate, 40);
  const description = sanitizeString(req.body?.description, 1500);
  const isCurrent = Boolean(req.body?.isCurrent);
  const displayOrder = Number.isFinite(Number(req.body?.displayOrder))
    ? Number(req.body.displayOrder)
    : 0;

  if (!title || !organization || !startDate || !description) {
    return res.status(400).json({
      error: 'Title, organization, start date, and description are required.',
    });
  }

  const experience = await Experience.create({
    title,
    organization,
    startDate,
    endDate: isCurrent ? 'Present' : endDate,
    description,
    isCurrent,
    displayOrder,
  });

  return res.status(201).json({ experience });
}

export async function adminUpdateExperience(req: Request, res: Response) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid experience ID.' });
  }

  const experience = await Experience.findById(id);
  if (!experience) {
    return res.status(404).json({ error: 'Experience entry not found.' });
  }

  if (typeof req.body?.title === 'string') {
    const title = sanitizeString(req.body.title, 140);
    if (!title) return res.status(400).json({ error: 'Position / Degree cannot be empty.' });
    experience.title = title;
  }
  if (typeof req.body?.organization === 'string') {
    experience.organization = sanitizeString(req.body.organization, 140);
  }
  if (typeof req.body?.startDate === 'string') {
    experience.startDate = sanitizeString(req.body.startDate, 40);
  }
  if (typeof req.body?.endDate === 'string') {
    experience.endDate = sanitizeString(req.body.endDate, 40);
  }
  if (typeof req.body?.description === 'string') {
    experience.description = sanitizeString(req.body.description, 1500);
  }
  if (typeof req.body?.isCurrent === 'boolean') {
    experience.isCurrent = req.body.isCurrent;
    if (req.body.isCurrent) {
      experience.endDate = 'Present';
    }
  }
  if (req.body?.displayOrder !== undefined && Number.isFinite(Number(req.body.displayOrder))) {
    experience.displayOrder = Number(req.body.displayOrder);
  }

  await experience.save();
  return res.json({ experience });
}

export async function adminDeleteExperience(req: Request, res: Response) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid experience ID.' });
  }

  const deleted = await Experience.findByIdAndDelete(id);
  if (!deleted) {
    return res.status(404).json({ error: 'Experience entry not found.' });
  }

  return res.json({ message: 'Experience entry deleted successfully.' });
}
