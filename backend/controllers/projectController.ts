import type { Request, Response } from 'express';
import { deleteCloudinaryAsset } from '../config/cloudinary.js';
import {
  isValidObjectId,
  sanitizeHttpUrl,
  sanitizeMediaArray,
  sanitizeMediaAsset,
  sanitizeString,
  sanitizeStringArray,
  toSlug,
} from '../middleware/validate.js';
import { Project } from '../models/Project.js';

export async function adminListProjects(_req: Request, res: Response) {
  const projects = await Project.find().sort({ createdAt: -1 }).lean();
  return res.json({ projects });
}

export async function adminCreateProject(req: Request, res: Response) {
  const title = sanitizeString(req.body?.title, 140);
  const rawSlug = sanitizeString(req.body?.slug, 160);
  const derivedSlug = toSlug(rawSlug || title);
  const slug = derivedSlug || (title ? `project-${Date.now().toString(36)}` : '');
  const shortDescription = sanitizeString(req.body?.shortDescription, 360);
  const fullDescription = sanitizeString(req.body?.fullDescription, 8000);
  const category = sanitizeString(req.body?.category, 80);
  const technologies = sanitizeStringArray(req.body?.technologies, 25, 50);
  const thumbnail = sanitizeMediaAsset(req.body?.thumbnail);
  const screenshots = sanitizeMediaArray(req.body?.screenshots, 10);
  const liveDemoUrl = sanitizeHttpUrl(req.body?.liveDemoUrl);
  const githubUrl = sanitizeHttpUrl(req.body?.githubUrl);
  const featured = Boolean(req.body?.featured);
  const status = req.body?.status === 'published' ? 'published' : 'draft';
  const completionDateRaw = sanitizeString(req.body?.completionDate, 40);
  const completionDate = completionDateRaw ? new Date(completionDateRaw) : undefined;

  if (!title || !slug || !shortDescription || !fullDescription || !category) {
    return res.status(400).json({
      error: 'Title, slug, short description, full description, and category are required.',
    });
  }

  if (completionDate && Number.isNaN(completionDate.getTime())) {
    return res.status(400).json({ error: 'Invalid completion date.' });
  }

  const existing = await Project.findOne({ slug }).lean();
  if (existing) {
    return res.status(409).json({ error: 'A project with this slug already exists.' });
  }

  const project = await Project.create({
    title,
    slug,
    shortDescription,
    fullDescription,
    thumbnail,
    screenshots,
    technologies,
    category,
    liveDemoUrl,
    githubUrl,
    featured,
    status,
    completionDate,
  });

  return res.status(201).json({ project });
}

export async function adminUpdateProject(req: Request, res: Response) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid project ID.' });
  }

  const project = await Project.findById(id);
  if (!project) {
    return res.status(404).json({ error: 'Project not found.' });
  }

  if (typeof req.body?.title === 'string') {
    const title = sanitizeString(req.body.title, 140);
    if (!title) return res.status(400).json({ error: 'Project title cannot be empty.' });
    project.title = title;
  }

  if (typeof req.body?.slug === 'string') {
    const nextSlug = toSlug(req.body.slug);
    if (!nextSlug) return res.status(400).json({ error: 'Invalid slug.' });
    if (nextSlug !== project.slug) {
      const collision = await Project.findOne({ slug: nextSlug, _id: { $ne: id } }).lean();
      if (collision) {
        return res.status(409).json({ error: 'Another project already uses this slug.' });
      }
      project.slug = nextSlug;
    }
  }

  if (typeof req.body?.shortDescription === 'string') {
    const shortDescription = sanitizeString(req.body.shortDescription, 360);
    if (!shortDescription) {
      return res.status(400).json({ error: 'Short description cannot be empty.' });
    }
    project.shortDescription = shortDescription;
  }
  if (typeof req.body?.fullDescription === 'string') {
    const fullDescription = sanitizeString(req.body.fullDescription, 8000);
    if (!fullDescription) {
      return res.status(400).json({ error: 'Full description cannot be empty.' });
    }
    project.fullDescription = fullDescription;
  }
  if (typeof req.body?.category === 'string') {
    const category = sanitizeString(req.body.category, 80);
    if (!category) {
      return res.status(400).json({ error: 'Category cannot be empty.' });
    }
    project.category = category;
  }
  if (req.body?.technologies !== undefined) {
    project.technologies = sanitizeStringArray(req.body.technologies, 25, 50);
  }
  if (req.body?.thumbnail !== undefined) {
    const nextThumb = sanitizeMediaAsset(req.body.thumbnail);
    if (project.thumbnail?.publicId && project.thumbnail.publicId !== nextThumb.publicId) {
      await deleteCloudinaryAsset(project.thumbnail.publicId);
    }
    project.thumbnail = nextThumb;
  }
  if (req.body?.screenshots !== undefined) {
    project.screenshots = sanitizeMediaArray(req.body.screenshots, 10);
  }
  if (req.body?.liveDemoUrl !== undefined) {
    project.liveDemoUrl = sanitizeHttpUrl(req.body.liveDemoUrl);
  }
  if (req.body?.githubUrl !== undefined) {
    project.githubUrl = sanitizeHttpUrl(req.body.githubUrl);
  }
  if (typeof req.body?.featured === 'boolean') {
    project.featured = req.body.featured;
  }
  if (req.body?.status === 'published' || req.body?.status === 'draft') {
    project.status = req.body.status;
  }
  if (req.body?.completionDate !== undefined) {
    const raw = sanitizeString(req.body.completionDate, 40);
    if (!raw) {
      project.completionDate = undefined;
    } else {
      const parsed = new Date(raw);
      if (Number.isNaN(parsed.getTime())) {
        return res.status(400).json({ error: 'Invalid completion date.' });
      }
      project.completionDate = parsed;
    }
  }

  await project.save();
  return res.json({ project });
}

export async function adminDeleteProject(req: Request, res: Response) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid project ID.' });
  }

  const project = await Project.findByIdAndDelete(id);
  if (!project) {
    return res.status(404).json({ error: 'Project not found.' });
  }

  if (project.thumbnail?.publicId) {
    await deleteCloudinaryAsset(project.thumbnail.publicId);
  }
  for (const shot of project.screenshots || []) {
    if (shot.publicId) {
      await deleteCloudinaryAsset(shot.publicId);
    }
  }

  return res.json({ message: 'Project deleted successfully.' });
}
