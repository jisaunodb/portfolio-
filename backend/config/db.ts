import mongoose from 'mongoose';

let connectionPromise: Promise<typeof mongoose> | null = null;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}

export async function connectDatabase(): Promise<boolean> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.warn('[db] MONGODB_URI is not set. Running without active MongoDB connection.');
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    return true;
  }

  try {
    if (!connectionPromise) {
      connectionPromise = mongoose.connect(uri, {
        serverSelectionTimeoutMS: 4500,
        connectTimeoutMS: 4500,
        socketTimeoutMS: 8000,
        maxPoolSize: 5,
      });
    }
    await connectionPromise;
    console.log('[db] Connected to MongoDB.');
    return true;
  } catch (err) {
    connectionPromise = null;
    console.error('[db] MongoDB connection failed:', err instanceof Error ? err.message : err);
    return false;
  }
}
