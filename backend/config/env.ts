import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { Settings } from '../models/Settings.js';

const fallbackJwtSecret = crypto.randomBytes(32).toString('hex');
let cachedDbJwtSecret: string | null = null;
let pendingSecretPromise: Promise<string> | null = null;

export function cleanEnv(value?: string | null): string {
  return (value || '').trim().replace(/^['"]|['"]$/g, '').trim();
}

export function getJwtSecret(): string {
  const configured = cleanEnv(process.env.JWT_SECRET);
  if (configured.length >= 16) return configured;
  return cachedDbJwtSecret || fallbackJwtSecret;
}

export async function resolveJwtSecret(): Promise<string> {
  const configured = cleanEnv(process.env.JWT_SECRET);
  if (configured.length >= 16) {
    return configured;
  }

  if (cachedDbJwtSecret) {
    return cachedDbJwtSecret;
  }

  if (mongoose.connection.readyState !== 1) {
    return fallbackJwtSecret;
  }

  if (pendingSecretPromise) {
    return pendingSecretPromise;
  }

  pendingSecretPromise = (async () => {
    try {
      const existing = await Settings.findOne({ singletonKey: 'primary' })
        .select('+jwtSigningSecret')
        .lean<{ jwtSigningSecret?: string } | null>();

      if (existing?.jwtSigningSecret && existing.jwtSigningSecret.length >= 32) {
        cachedDbJwtSecret = existing.jwtSigningSecret;
        return cachedDbJwtSecret;
      }

      const generated = crypto.randomBytes(32).toString('hex');
      if (existing) {
        const updated = await Settings.findOneAndUpdate(
          {
            singletonKey: 'primary',
            $or: [
              { jwtSigningSecret: { $exists: false } },
              { jwtSigningSecret: '' },
              { jwtSigningSecret: null },
            ],
          },
          { $set: { jwtSigningSecret: generated } },
          { new: true },
        )
          .select('+jwtSigningSecret')
          .lean<{ jwtSigningSecret?: string } | null>();

        if (updated?.jwtSigningSecret && updated.jwtSigningSecret.length >= 32) {
          cachedDbJwtSecret = updated.jwtSigningSecret;
          return cachedDbJwtSecret;
        }
      } else {
        try {
          const created = await Settings.findOneAndUpdate(
            { singletonKey: 'primary' },
            { $setOnInsert: { singletonKey: 'primary', jwtSigningSecret: generated } },
            { upsert: true, new: true },
          )
            .select('+jwtSigningSecret')
            .lean<{ jwtSigningSecret?: string } | null>();

          if (created?.jwtSigningSecret && created.jwtSigningSecret.length >= 32) {
            cachedDbJwtSecret = created.jwtSigningSecret;
            return cachedDbJwtSecret;
          }
        } catch {
          // Handle concurrent upsert race condition below
        }
      }

      const reread = await Settings.findOne({ singletonKey: 'primary' })
        .select('+jwtSigningSecret')
        .lean<{ jwtSigningSecret?: string } | null>();
      if (reread?.jwtSigningSecret && reread.jwtSigningSecret.length >= 32) {
        cachedDbJwtSecret = reread.jwtSigningSecret;
        return cachedDbJwtSecret;
      }

      return fallbackJwtSecret;
    } catch {
      return fallbackJwtSecret;
    } finally {
      pendingSecretPromise = null;
    }
  })();

  return pendingSecretPromise;
}

export function getJwtExpiresIn(): string {
  return cleanEnv(process.env.JWT_EXPIRES_IN) || '7d';
}

export function normalizeOrigin(url?: string | null): string {
  const cleaned = cleanEnv(url);
  if (!cleaned) return '';
  return cleaned.replace(/\/+$/, '');
}

export function getAllowedOrigins(): string[] {
  const rawVercelUrl = cleanEnv(process.env.VERCEL_URL);
  const vercelUrl = rawVercelUrl
    ? `https://${rawVercelUrl.replace(/^https?:\/\//, '')}`
    : undefined;
  const rawVercelProdUrl = cleanEnv(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  const vercelProdUrl = rawVercelProdUrl
    ? `https://${rawVercelProdUrl.replace(/^https?:\/\//, '')}`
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
