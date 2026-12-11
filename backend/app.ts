import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';
import multer from 'multer';
import { ensureDatabaseConnection, getDatabaseDiagnostics } from './config/db.js';
import { getAllowedOrigins, normalizeOrigin } from './config/env.js';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';

export function createBackendApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      frameguard: false,
    }),
  );

  const allowedOrigins = getAllowedOrigins();
  app.use(
    cors((req, callback) => {
      const originHeader = req.headers.origin;
      if (!originHeader) {
        return callback(null, { origin: true, credentials: true });
      }

      const normalized = normalizeOrigin(originHeader);
      const requestHost = String(req.headers['x-forwarded-host'] || req.headers.host || '')
        .split(',')[0]
        .trim();

      let sameHost = false;
      try {
        sameHost = Boolean(requestHost) && new URL(normalized).host === requestHost;
      } catch {
        sameHost = false;
      }

      const isAllowed =
        sameHost ||
        allowedOrigins.includes(normalized) ||
        /^https:\/\/[a-z0-9-]+\.run\.app$/i.test(normalized);

      if (isAllowed) {
        return callback(null, { origin: true, credentials: true });
      }

      return callback(new Error('Not allowed by CORS'), { origin: false });
    }),
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());

  app.use('/api', async (_req, _res, next) => {
    await ensureDatabaseConnection().catch(() => false);
    next();
  });

  app.get('/api/health', (_req, res) => {
    const db = getDatabaseDiagnostics();
    res.json({
      ok: true,
      dbConnected: db.connected,
      dbConfigured: db.configured,
      dbIssue: db.issue,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api', publicRoutes);

  // Express error handler (covers Multer, CORS, JSON syntax, validation, and unexpected DB errors)
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ error: `Upload error: ${err.message}` });
    }
    if (err instanceof SyntaxError && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON request payload.' });
    }
    if (err instanceof Error) {
      if (err.message === 'Not allowed by CORS') {
        return res.status(403).json({ error: 'Origin not allowed.' });
      }
      if (
        err.name === 'ValidationError' ||
        err.name === 'CastError' ||
        err.message.startsWith('Unsupported image format')
      ) {
        return res.status(400).json({ error: err.message });
      }
      console.error('[api] Unhandled route error:', err);
      return res.status(500).json({ error: 'Internal server error. Please try again shortly.' });
    }
    return res.status(500).json({ error: 'Unexpected server error.' });
  });

  return app;
}
