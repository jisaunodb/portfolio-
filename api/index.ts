import express from 'express';
import { createBackendApp } from '../backend/app.js';
import { connectDatabase } from '../backend/config/db.js';

const app = express();
const backendApp = createBackendApp();

app.use(async (req, _res, next) => {
  if (req.url.startsWith('/api/index.ts')) {
    req.url = req.url.replace('/api/index.ts', '') || '/';
  } else if (req.url.startsWith('/api/index')) {
    req.url = req.url.replace('/api/index', '') || '/';
  }

  if (!req.url.startsWith('/api')) {
    req.url = `/api${req.url.startsWith('/') ? '' : '/'}${req.url}`;
  }

  await connectDatabase().catch(() => false);
  next();
});

app.use(backendApp);

export default app;
