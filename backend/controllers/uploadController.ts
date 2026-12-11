import type { Request, Response } from 'express';
import { isCloudinaryConfigured, uploadImageBuffer } from '../config/cloudinary.js';
import { sanitizeString } from '../middleware/validate.js';

const ALLOWED_FOLDERS = new Set(['projects', 'profile', 'services', 'skills']);

export async function adminUploadImage(req: Request, res: Response) {
  if (!isCloudinaryConfigured()) {
    return res.status(503).json({
      error:
        'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend environment variables.',
    });
  }

  const file = req.file;
  if (!file || !file.buffer) {
    return res.status(400).json({ error: 'Please select an image file to upload.' });
  }

  const rawFolder = sanitizeString(req.body?.folder, 40) || 'projects';
  const folder = ALLOWED_FOLDERS.has(rawFolder) ? rawFolder : 'projects';

  try {
    const uploaded = await uploadImageBuffer(file.buffer, folder);
    return res.status(201).json(uploaded);
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : typeof (err as { message?: unknown })?.message === 'string'
          ? String((err as { message?: string }).message)
          : 'Cloudinary image upload failed.';
    console.warn('[upload] Cloudinary upload failed:', message);
    return res.status(502).json({
      error: `Image upload failed: ${message}`,
    });
  }
}
