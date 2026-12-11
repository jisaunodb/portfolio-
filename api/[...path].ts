import type { IncomingMessage, ServerResponse } from 'node:http';
import { createBackendApp } from '../backend/app';
import { connectDatabase } from '../backend/config/db';

const app = createBackendApp();

export default function handler(req: IncomingMessage, res: ServerResponse) {
  return new Promise<void>((resolve) => {
    let settled = false;
    const done = () => {
      if (!settled) {
        settled = true;
        resolve();
      }
    };

    res.once('finish', done);
    res.once('close', done);

    // Ensure Express always receives the /api/... path
    if (req.url && !req.url.startsWith('/api')) {
      req.url = `/api${req.url.startsWith('/') ? '' : '/'}${req.url}`;
    }

    connectDatabase()
      .catch(() => false)
      .then(() => {
        try {
          app(req, res);
        } catch (err) {
          if (!res.headersSent) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : 'Unexpected server error.',
              }),
            );
          }
          done();
        }
      });
  });
}
