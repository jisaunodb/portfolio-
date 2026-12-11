import type { Request, Response } from 'express';
import { deleteCloudinaryAsset } from '../config/cloudinary.js';
import {
  isValidObjectId,
  sanitizeMediaAsset,
  sanitizeString,
  sanitizeStringArray,
} from '../middleware/validate.js';
import { Service } from '../models/Service.js';

export async function adminListServices(_req: Request, res: Response) {
  const services = await Service.find().sort({ displayOrder: 1, createdAt: 1 }).lean();
  return res.json({ services });
}

export async function adminCreateService(req: Request, res: Response) {
  const name = sanitizeString(req.body?.name, 120);
  const icon = sanitizeString(req.body?.icon, 40) || 'layers';
  const shortDescription = sanitizeString(req.body?.shortDescription, 320);
  const detailedDescription = sanitizeString(req.body?.detailedDescription, 3000);
  const keyFeatures = sanitizeStringArray(req.body?.keyFeatures, 12, 80);
  const technologies = sanitizeStringArray(req.body?.technologies, 20, 50);
  const image = sanitizeMediaAsset(req.body?.image);
  const displayOrder = Number.isFinite(Number(req.body?.displayOrder))
    ? Number(req.body.displayOrder)
    : 0;
  const isActive = req.body?.isActive !== false;

  if (!name || !shortDescription) {
    return res.status(400).json({ error: 'Service name and short description are required.' });
  }

  const service = await Service.create({
    name,
    icon,
    shortDescription,
    detailedDescription,
    keyFeatures,
    technologies,
    image,
    displayOrder,
    isActive,
  });

  return res.status(201).json({ service });
}

export async function adminUpdateService(req: Request, res: Response) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid service ID.' });
  }

  const service = await Service.findById(id);
  if (!service) {
    return res.status(404).json({ error: 'Service not found.' });
  }

  if (typeof req.body?.name === 'string') {
    const name = sanitizeString(req.body.name, 120);
    if (!name) return res.status(400).json({ error: 'Service name cannot be empty.' });
    service.name = name;
  }
  if (typeof req.body?.icon === 'string') {
    service.icon = sanitizeString(req.body.icon, 40) || 'layers';
  }
  if (typeof req.body?.shortDescription === 'string') {
    service.shortDescription = sanitizeString(req.body.shortDescription, 320);
  }
  if (typeof req.body?.detailedDescription === 'string') {
    service.detailedDescription = sanitizeString(req.body.detailedDescription, 3000);
  }
  if (req.body?.keyFeatures !== undefined) {
    service.keyFeatures = sanitizeStringArray(req.body.keyFeatures, 12, 80);
  }
  if (req.body?.technologies !== undefined) {
    service.technologies = sanitizeStringArray(req.body.technologies, 20, 50);
  }
  if (req.body?.image !== undefined) {
    const nextImg = sanitizeMediaAsset(req.body.image);
    if (service.image?.publicId && service.image.publicId !== nextImg.publicId) {
      await deleteCloudinaryAsset(service.image.publicId);
    }
    service.image = nextImg;
  }
  if (req.body?.displayOrder !== undefined && Number.isFinite(Number(req.body.displayOrder))) {
    service.displayOrder = Number(req.body.displayOrder);
  }
  if (typeof req.body?.isActive === 'boolean') {
    service.isActive = req.body.isActive;
  }

  await service.save();
  return res.json({ service });
}

export async function adminDeleteService(req: Request, res: Response) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid service ID.' });
  }

  const service = await Service.findByIdAndDelete(id);
  if (!service) {
    return res.status(404).json({ error: 'Service not found.' });
  }

  if (service.image?.publicId) {
    await deleteCloudinaryAsset(service.image.publicId);
  }

  return res.json({ message: 'Service deleted successfully.' });
}
