import type { CookieOptions, NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { isDatabaseConnected } from '../config/db.js';
import { getAllowedOrigins, getJwtExpiresIn, resolveJwtSecret } from '../config/env.js';
import { Admin } from '../models/Admin.js';

export const ADMIN_COOKIE_NAME = 'admin_token';

export interface AuthenticatedRequest extends Request {
  admin?: {
    id: string;
    email: string;
    role: 'admin';
  };
}

export function isSecureTransport(req: Request): boolean {
  const proto = String(req.headers['x-forwarded-proto'] || '').toLowerCase();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim();
  const isLocalHost = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host);
  return (
    req.secure ||
    proto.includes('https') ||
    (process.env.NODE_ENV === 'production' && !isLocalHost)
  );
}

export function getAuthCookieOptions(req: Request): CookieOptions & { partitioned?: boolean } {
  const secure = isSecureTransport(req);
  const base: CookieOptions & { partitioned?: boolean } = {
    httpOnly: true,
    secure,
    sameSite: secure ? 'none' : 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
  if (secure) {
    base.partitioned = true;
  }
  return base;
}

export async function signAdminToken(adminId: string, email: string): Promise<string> {
  const secret = await resolveJwtSecret();
  return jwt.sign({ sub: adminId, email, role: 'admin' }, secret, {
    expiresIn: getJwtExpiresIn() as jwt.SignOptions['expiresIn'],
  });
}

export function requireDatabase(_req: Request, res: Response, next: NextFunction) {
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      error: 'Database is not connected. Configure MONGODB_URI in your backend environment.',
      code: 'DB_UNAVAILABLE',
    });
  }
  return next();
}

function verifyMutationCsrf(req: Request): boolean {
  const method = req.method.toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }

  const origin = req.headers.origin;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim();
  const allowedOrigins = getAllowedOrigins();

  if (origin) {
    const normalized = origin.trim().replace(/\/+$/, '');
    try {
      const originHost = new URL(normalized).host;
      if ((host && originHost === host) || allowedOrigins.includes(normalized)) {
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }

  // Fallback for same-origin non-browser or custom header checks
  return req.headers['x-requested-with'] === 'XMLHttpRequest';
}

export async function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      error: 'Database is not connected.',
      code: 'DB_UNAVAILABLE',
    });
  }

  if (!verifyMutationCsrf(req)) {
    return res.status(403).json({ error: 'Cross-origin mutation rejected.' });
  }

  const token = req.cookies?.[ADMIN_COOKIE_NAME];
  if (!token || typeof token !== 'string') {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  try {
    const secret = await resolveJwtSecret();
    const decoded = jwt.verify(token, secret) as jwt.JwtPayload;
    if (!decoded || typeof decoded.sub !== 'string' || decoded.role !== 'admin') {
      return res.status(401).json({ error: 'Invalid session token.' });
    }

    const admin = await Admin.findById(decoded.sub).select('_id email role').lean();
    if (!admin || admin.role !== 'admin') {
      return res.status(401).json({ error: 'Administrator account not found.' });
    }

    req.admin = {
      id: String(admin._id),
      email: admin.email,
      role: 'admin',
    };
    return next();
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid.' });
  }
}
