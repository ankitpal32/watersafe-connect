import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env, validateEnvironment } from './config/environment.js';
import { createApp } from './app.js';

async function start() {
  validateEnvironment();
  await connectDatabase();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[api] WaterSafe Connect backend listening on http://127.0.0.1:${env.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`[api] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((err) => {
  console.error('[api] Fatal startup error:', err.message);
  process.exit(1);
});
