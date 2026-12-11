import type { Request, Response } from 'express';
import { deleteCloudinaryAsset } from '../config/cloudinary.js';
import { isValidObjectId, sanitizeMediaAsset, sanitizeString } from '../middleware/validate.js';
import { SKILL_CATEGORIES, Skill, type SkillCategory } from '../models/Skill.js';

export async function adminListSkills(_req: Request, res: Response) {
  const skills = await Skill.find().sort({ displayOrder: 1, createdAt: 1 }).lean();
  return res.json({ skills });
}

export async function adminCreateSkill(req: Request, res: Response) {
  const name = sanitizeString(req.body?.name, 80);
  const icon = sanitizeString(req.body?.icon, 40) || 'code';
  const iconImage = sanitizeMediaAsset(req.body?.iconImage);
  const category = sanitizeString(req.body?.category, 60) as SkillCategory;
  const shortDescription = sanitizeString(req.body?.shortDescription, 220);
  const displayOrder = Number.isFinite(Number(req.body?.displayOrder))
    ? Number(req.body.displayOrder)
    : 0;
  const isActive = req.body?.isActive !== false;

  if (!name) {
    return res.status(400).json({ error: 'Skill name is required.' });
  }
  if (!SKILL_CATEGORIES.includes(category)) {
    return res.status(400).json({ error: 'Invalid skill category.' });
  }

  const skill = await Skill.create({
    name,
    icon,
    iconImage,
    category,
    shortDescription,
    displayOrder,
    isActive,
  });

  return res.status(201).json({ skill });
}

export async function adminUpdateSkill(req: Request, res: Response) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid skill ID.' });
  }

  const skill = await Skill.findById(id);
  if (!skill) {
    return res.status(404).json({ error: 'Skill not found.' });
  }

  if (typeof req.body?.name === 'string') {
    const name = sanitizeString(req.body.name, 80);
    if (!name) return res.status(400).json({ error: 'Skill name cannot be empty.' });
    skill.name = name;
  }
  if (typeof req.body?.icon === 'string') {
    skill.icon = sanitizeString(req.body.icon, 40) || 'code';
  }
  if (req.body?.iconImage !== undefined) {
    const nextImg = sanitizeMediaAsset(req.body.iconImage);
    if (skill.iconImage?.publicId && skill.iconImage.publicId !== nextImg.publicId) {
      await deleteCloudinaryAsset(skill.iconImage.publicId);
    }
    skill.iconImage = nextImg;
  }
  if (typeof req.body?.category === 'string') {
    const category = sanitizeString(req.body.category, 60) as SkillCategory;
    if (!SKILL_CATEGORIES.includes(category)) {
      return res.status(400).json({ error: 'Invalid skill category.' });
    }
    skill.category = category;
  }
  if (typeof req.body?.shortDescription === 'string') {
    skill.shortDescription = sanitizeString(req.body.shortDescription, 220);
  }
  if (req.body?.displayOrder !== undefined && Number.isFinite(Number(req.body.displayOrder))) {
    skill.displayOrder = Number(req.body.displayOrder);
  }
  if (typeof req.body?.isActive === 'boolean') {
    skill.isActive = req.body.isActive;
  }

  await skill.save();
  return res.json({ skill });
}

export async function adminDeleteSkill(req: Request, res: Response) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid skill ID.' });
  }

  const skill = await Skill.findByIdAndDelete(id);
  if (!skill) {
    return res.status(404).json({ error: 'Skill not found.' });
  }

  if (skill.iconImage?.publicId) {
    await deleteCloudinaryAsset(skill.iconImage.publicId);
  }

  return res.json({ message: 'Skill deleted successfully.' });
}
