import crypto from 'node:crypto';

const fallbackJwtSecret = crypto.randomBytes(32).toString('hex');

export function getJwtSecret(): string {
  const configured = process.env.JWT_SECRET?.trim();
  return configured && configured.length >= 16 ? configured : fallbackJwtSecret;
}

export function getJwtExpiresIn(): string {
  return process.env.JWT_EXPIRES_IN?.trim() || '7d';
}

export function getAllowedOrigins(): string[] {
  const origins = [
    process.env.CLIENT_URL,
    process.env.APP_URL,
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]
    .map((v) => v?.trim())
    .filter((v): v is string => Boolean(v));

  return Array.from(new Set(origins));
}
