import mongoose from 'mongoose';
import validator from 'validator';

export function sanitizeString(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  // Strip null bytes and trim; escape nothing destructively because React renders text safely,
  // but strip control characters except newlines/tabs.
  const cleaned = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  return cleaned.slice(0, maxLen);
}

export function sanitizeStringArray(value: unknown, maxItems = 30, maxItemLen = 80): string[] {
  if (!Array.isArray(value)) return [];
  const result: string[] = [];
  for (const entry of value) {
    if (typeof entry === 'string') {
      const cleaned = sanitizeString(entry, maxItemLen);
      if (cleaned) result.push(cleaned);
    }
    if (result.length >= maxItems) break;
  }
  return result;
}

export function isValidEmail(value: unknown): value is string {
  return typeof value === 'string' && validator.isEmail(value.trim());
}

export function sanitizeHttpUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function sanitizeMediaAsset(value: unknown): { url: string; publicId: string } {
  if (!value || typeof value !== 'object') {
    return { url: '', publicId: '' };
  }
  const obj = value as Record<string, unknown>;
  return {
    url: sanitizeHttpUrl(obj.url),
    publicId: sanitizeString(obj.publicId, 240),
  };
}

export function sanitizeMediaArray(value: unknown, maxItems = 12): Array<{ url: string; publicId: string }> {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, maxItems)
    .map((item) => sanitizeMediaAsset(item))
    .filter((item) => Boolean(item.url));
}

export function toSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 140);
}

export function isValidObjectId(id: unknown): id is string {
  return typeof id === 'string' && mongoose.Types.ObjectId.isValid(id);
}

export function sanitizeDigitsPhone(value: unknown): string {
  if (typeof value !== 'string') return '';
  const digits = value.replace(/[^\d]/g, '').slice(0, 20);
  if (/^01\d{9}$/.test(digits)) {
    return `88${digits}`;
  }
  return digits;
}
