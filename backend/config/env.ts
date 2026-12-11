import crypto from 'node:crypto';

const fallbackJwtSecret = crypto.randomBytes(32).toString('hex');

export function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : fallbackJwtSecret;
}

export function getJwtExpiresIn(): string {
  return process.env.JWT_EXPIRES_IN?.trim() || '7d';
}

export function normalizeOrigin(url?: string | null): string {
  if (!url) return '';
  return url.trim().replace(/\/+$/, '');
}

export function getAllowedOrigins(): string[] {
  const vercelUrl = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL.trim().replace(/^https?:\/\//, '')}`
    : undefined;
  const vercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim().replace(/^https?:\/\//, '')}`
    : undefined;

  const origins = [
    process.env.CLIENT_URL,
    process.env.APP_URL,
    vercelUrl,
    vercelProdUrl,
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]
    .map((v) => normalizeOrigin(v))
    .filter(Boolean);

  return Array.from(new Set(origins));
}
