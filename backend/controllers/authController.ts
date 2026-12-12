import type { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { isCloudinaryConfigured } from '../config/cloudinary.js';
import { getDatabaseDiagnostics, isDatabaseConnected } from '../config/db.js';
import { cleanEnv } from '../config/env.js';
import {
  ADMIN_COOKIE_NAME,
  getAuthCookieOptions,
  signAdminToken,
  type AuthenticatedRequest,
} from '../middleware/auth.js';
import { isValidEmail, sanitizeString } from '../middleware/validate.js';
import { Admin } from '../models/Admin.js';
import { ensureInitialContentSeeded } from '../scripts/defaults.js';

function getEnvAdminCredentials(): { email: string; password: string } | null {
  const email = cleanEnv(process.env.ADMIN_EMAIL).toLowerCase();
  const password = cleanEnv(process.env.ADMIN_PASSWORD);
  if (email && password) {
    return { email, password };
  }
  return null;
}

export async function getSetupStatus(_req: Request, res: Response) {
  const db = getDatabaseDiagnostics();
  const cloudinaryConfigured = isCloudinaryConfigured();
  const envCreds = getEnvAdminCredentials();

  if (!db.connected) {
    return res.json({
      dbConnected: false,
      dbConfigured: db.configured,
      dbIssue: db.issue,
      cloudinaryConfigured,
      adminConfigured: Boolean(envCreds),
      canBootstrap: false,
    });
  }

  const adminCount = await Admin.countDocuments();
  return res.json({
    dbConnected: true,
    dbConfigured: true,
    dbIssue: null,
    cloudinaryConfigured,
    adminConfigured: adminCount > 0 || Boolean(envCreds),
    canBootstrap: adminCount === 0 && !envCreds,
  });
}

export async function bootstrapAdmin(req: Request, res: Response) {
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      error: 'MongoDB is not connected. Add MONGODB_URI before creating the admin account.',
    });
  }

  const envCreds = getEnvAdminCredentials();
  if (envCreds) {
    return res.status(403).json({
      error: 'Admin credentials are managed via server environment variables.',
    });
  }

  const existingCount = await Admin.countDocuments();
  if (existingCount > 0) {
    return res.status(403).json({
      error: 'Admin account is already initialized. Public registration is disabled.',
    });
  }

  const email = sanitizeString(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Enter a valid administrator email address.' });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await Admin.create({
    email,
    passwordHash,
    role: 'admin',
    lastLoginAt: new Date(),
  });

  await ensureInitialContentSeeded();

  const token = await signAdminToken(String(admin._id), admin.email);
  res.cookie(ADMIN_COOKIE_NAME, token, getAuthCookieOptions(req));

  return res.status(201).json({
    admin: {
      id: String(admin._id),
      email: admin.email,
      role: 'admin',
    },
  });
}

export async function loginAdmin(req: Request, res: Response) {
  if (!isDatabaseConnected()) {
    return res.status(503).json({
      error: 'MongoDB is not connected. Configure MONGODB_URI in your backend environment.',
    });
  }

  const email = sanitizeString(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!isValidEmail(email) || !password) {
    return res.status(400).json({ error: 'Valid email and password are required.' });
  }

  const envCreds = getEnvAdminCredentials();

  // If ADMIN_EMAIL and ADMIN_PASSWORD are configured in env, they act as authoritative single-admin credentials.
  if (envCreds) {
    if (email !== envCreds.email || password !== envCreds.password) {
      return res.status(401).json({ error: 'Invalid administrator credentials.' });
    }

    let admin = await Admin.findOne({ email: envCreds.email });
    if (!admin) {
      const passwordHash = await bcrypt.hash(envCreds.password, 12);
      // Enforce single admin invariant by replacing any stale placeholder if env changed
      await Admin.deleteMany({ email: { $ne: envCreds.email } });
      admin = await Admin.create({
        email: envCreds.email,
        passwordHash,
        role: 'admin',
        lastLoginAt: new Date(),
      });
    } else {
      admin.lastLoginAt = new Date();
      await admin.save();
    }

    await ensureInitialContentSeeded();

    const token = await signAdminToken(String(admin._id), admin.email);
    res.cookie(ADMIN_COOKIE_NAME, token, getAuthCookieOptions(req));

    return res.json({
      admin: {
        id: String(admin._id),
        email: admin.email,
        role: 'admin',
      },
    });
  }

  const admin = await Admin.findOne({ email }).select('+passwordHash');
  if (!admin) {
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }

  const isMatch = await bcrypt.compare(password, admin.passwordHash);
  if (!isMatch) {
    return res.status(401).json({ error: 'Invalid administrator credentials.' });
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = await signAdminToken(String(admin._id), admin.email);
  res.cookie(ADMIN_COOKIE_NAME, token, getAuthCookieOptions(req));

  return res.json({
    admin: {
      id: String(admin._id),
      email: admin.email,
      role: 'admin',
    },
  });
}

export async function logoutAdmin(req: Request, res: Response) {
  const opts = getAuthCookieOptions(req);
  const clearOpts: {
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: boolean | 'lax' | 'strict' | 'none';
    path: string;
    partitioned?: boolean;
  } = {
    httpOnly: opts.httpOnly,
    secure: opts.secure,
    sameSite: opts.sameSite,
    path: '/',
  };
  if (opts.partitioned) {
    clearOpts.partitioned = true;
  }
  res.clearCookie(ADMIN_COOKIE_NAME, clearOpts);
  return res.json({ message: 'Logged out successfully.' });
}

export async function getCurrentAdmin(req: AuthenticatedRequest, res: Response) {
  return res.json({ admin: req.admin });
}
