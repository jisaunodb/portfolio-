import type { Request, Response } from 'express';
import { isValidObjectId, sanitizeString } from '../middleware/validate.js';
import { ContactMessage } from '../models/ContactMessage.js';

export async function adminListMessages(req: Request, res: Response) {
  const status = sanitizeString(req.query.status, 20);
  const search = sanitizeString(req.query.search, 120);
  const sortParam = req.query.sort === 'oldest' ? 1 : -1;

  const filter: Record<string, unknown> = {};
  if (status === 'unread' || status === 'read' || status === 'replied') {
    filter.status = status;
  }

  if (search) {
    const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [{ fullName: regex }, { email: regex }, { subject: regex }, { message: regex }];
  }

  const messages = await ContactMessage.find(filter)
    .sort({ createdAt: sortParam })
    .lean();

  return res.json({ messages });
}

export async function adminGetMessage(req: Request, res: Response) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid message ID.' });
  }

  const message = await ContactMessage.findById(id).lean();
  if (!message) {
    return res.status(404).json({ error: 'Message not found.' });
  }

  return res.json({ message });
}

export async function adminUpdateMessageStatus(req: Request, res: Response) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid message ID.' });
  }

  const status = req.body?.status;
  if (status !== 'unread' && status !== 'read' && status !== 'replied') {
    return res.status(400).json({ error: 'Invalid message status.' });
  }

  const message = await ContactMessage.findByIdAndUpdate(
    id,
    { status },
    { new: true },
  ).lean();

  if (!message) {
    return res.status(404).json({ error: 'Message not found.' });
  }

  return res.json({ message });
}

export async function adminDeleteMessage(req: Request, res: Response) {
  const { id } = req.params;
  if (!isValidObjectId(id)) {
    return res.status(400).json({ error: 'Invalid message ID.' });
  }

  const deleted = await ContactMessage.findByIdAndDelete(id);
  if (!deleted) {
    return res.status(404).json({ error: 'Message not found.' });
  }

  return res.json({ message: 'Message deleted successfully.' });
}
