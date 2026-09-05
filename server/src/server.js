import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env } from './config/env.js';

/**
 * Boots the API.
 *
 * The database connects *before* the port opens, so the process never accepts
 * traffic it cannot serve — this is what makes a platform health check
 * meaningful during a rolling deploy.
 */
async function start() {
  try {
    await connectDatabase();
  } catch (error) {
    console.error('[boot] could not connect to MongoDB:', error.message);
    process.exit(1);
  }

  const app = createApp();

  const server = app.listen(env.port, "0.0.0.0", () => {
    console.log(`[boot] ResumeAI API listening on http://localhost:${env.port} (${env.nodeEnv})`);
    console.log(`[boot] model: ${env.groq.model}`);
  });
  const shutdown = async (signal) => {
    console.log(`\n[shutdown] received ${signal}, closing gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      console.log('[shutdown] done');
      process.exit(0);
    });

    // Never hang a deploy on a stuck connection.
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  process.on('unhandledRejection', (reason) => {
    console.error('[fatal] unhandled promise rejection:', reason);
  });
}

start();
