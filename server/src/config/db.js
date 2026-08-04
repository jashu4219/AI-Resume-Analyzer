import mongoose from 'mongoose';

import { env } from './env.js';

/**
 * Connects to MongoDB Atlas.
 *
 * `strictQuery` keeps stray query fields from silently matching everything.
 * The timeout is deliberately short so a bad URI or an IP that is not on the
 * Atlas access list surfaces in seconds rather than hanging the boot.
 */
export async function connectDatabase() {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => {
    console.log(`[db] connected to ${mongoose.connection.name}`);
  });

  mongoose.connection.on('error', (error) => {
    console.error('[db] connection error:', error.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] disconnected');
  });

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 10_000,
    maxPoolSize: 10,
  });

  return mongoose.connection;
}

export async function disconnectDatabase() {
  await mongoose.connection.close(false);
}
