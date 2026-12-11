import mongoose from 'mongoose';
import { ensureInitialContentSeeded } from '../scripts/defaults.js';

export type DatabaseIssue = 'missing_uri' | 'auth_failed' | 'network_timeout' | 'connection_error' | null;

let connectionPromise: Promise<boolean> | null = null;
let lastIssue: DatabaseIssue = null;
let lastAttemptAt = 0;
let lastFailedUri = '';
let baselineSeeded = false;

function readMongoUri(): string {
  const raw = process.env.MONGODB_URI?.trim() || '';
  return raw.replace(/^['"]|['"]$/g, '').trim();
}

export function isDatabaseConfigured(): boolean {
  return readMongoUri().length > 0;
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export function getDatabaseDiagnostics(): {
  configured: boolean;
  connected: boolean;
  issue: DatabaseIssue;
} {
  const configured = isDatabaseConfigured();
  const connected = isDatabaseConnected();
  return {
    configured,
    connected,
    issue: connected ? null : configured ? lastIssue : 'missing_uri',
  };
}

function classifyMongoError(err: unknown): DatabaseIssue {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  if (
    msg.includes('auth') ||
    msg.includes('bad auth') ||
    msg.includes('authentication failed') ||
    msg.includes('scram')
  ) {
    return 'auth_failed';
  }
  if (
    msg.includes('timed out') ||
    msg.includes('etimedout') ||
    msg.includes('server selection') ||
    msg.includes('whitelist') ||
    msg.includes('econnrefused') ||
    msg.includes('enotfound')
  ) {
    return 'network_timeout';
  }
  return 'connection_error';
}

export async function connectDatabase(): Promise<boolean> {
  const uri = readMongoUri();
  if (!uri) {
    lastIssue = 'missing_uri';
    console.warn('[db] MONGODB_URI is not set. Running with read-only fallback content.');
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    lastIssue = null;
    lastFailedUri = '';
    if (!baselineSeeded) {
      baselineSeeded = true;
      await ensureInitialContentSeeded().catch(() => {
        baselineSeeded = false;
      });
    }
    return true;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  lastAttemptAt = Date.now();
  connectionPromise = (async () => {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 7500,
        connectTimeoutMS: 7500,
        socketTimeoutMS: 10000,
        maxPoolSize: 5,
      });
      lastIssue = null;
      lastFailedUri = '';
      console.log('[db] Connected to MongoDB.');
      if (!baselineSeeded) {
        baselineSeeded = true;
        await ensureInitialContentSeeded().catch(() => {
          baselineSeeded = false;
        });
      }
      return true;
    } catch (err) {
      lastIssue = classifyMongoError(err);
      lastFailedUri = uri;
      const reason = err instanceof Error ? err.message : String(err);
      console.warn(`[db] MongoDB unavailable (${lastIssue}): ${reason}`);
      return false;
    } finally {
      connectionPromise = null;
    }
  })();

  return connectionPromise;
}

export async function ensureDatabaseConnection(): Promise<boolean> {
  if (isDatabaseConnected()) return true;
  const uri = readMongoUri();
  if (!uri) {
    lastIssue = 'missing_uri';
    return false;
  }
  if (connectionPromise) return connectionPromise;
  if (lastIssue === 'auth_failed' && lastFailedUri === uri && Date.now() - lastAttemptAt < 60000) {
    return false;
  }
  if (Date.now() - lastAttemptAt < 5000) {
    return false;
  }
  return connectDatabase();
}
