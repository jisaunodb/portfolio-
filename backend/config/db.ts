import mongoose from 'mongoose';

export type DatabaseIssue = 'missing_uri' | 'auth_failed' | 'network_timeout' | 'connection_error' | null;

let connectionPromise: Promise<boolean> | null = null;
let lastIssue: DatabaseIssue = null;
let lastAttemptAt = 0;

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
    console.warn('[db] MONGODB_URI is not set. Running without active MongoDB connection.');
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    lastIssue = null;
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
      console.log('[db] Connected to MongoDB.');
      return true;
    } catch (err) {
      lastIssue = classifyMongoError(err);
      console.error('[db] MongoDB connection failed:', err instanceof Error ? err.message : err);
      return false;
    } finally {
      connectionPromise = null;
    }
  })();

  return connectionPromise;
}

export async function ensureDatabaseConnection(): Promise<boolean> {
  if (isDatabaseConnected()) return true;
  if (!isDatabaseConfigured()) {
    lastIssue = 'missing_uri';
    return false;
  }
  if (connectionPromise) return connectionPromise;
  if (Date.now() - lastAttemptAt < 5000) {
    return false;
  }
  return connectDatabase();
}
