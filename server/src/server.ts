import { createApp } from './app.js';
import { database } from './config/database.js';
import { ENV } from './config/env.js';
import { logger } from './utils/logger.js';

const startServer = async () => {
  const app = createApp();

  // Attempt database connection
  logger.info('Initializing MongoDB connection...');
  const isDbConnected = await database.connect();

  if (!isDbConnected) {
    logger.warn('⚠️ Server will operate in DEGRADED MODE (Database connection pending valid credentials or local MongoDB service).');
  }

  const server = app.listen(ENV.PORT, () => {
    logger.info(`🚀 SmartUni Server successfully started on port ${ENV.PORT}`);
    logger.info(`📡 Health Check URL: http://localhost:${ENV.PORT}${ENV.API_PREFIX}/health`);
    logger.info(`🌍 Environment: ${ENV.NODE_ENV}`);
  });

  // Graceful Shutdown Handlers
  const handleGracefulShutdown = async (signal: string) => {
    logger.info(`Received ${signal}. Shutting down server gracefully...`);
    server.close(async () => {
      logger.info('HTTP server closed.');
      await database.disconnect();
      process.exit(0);
    });

    // Force close if graceful takes longer than 10 seconds
    setTimeout(() => {
      logger.error('Forcefully terminating server after timeout.');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));
};

startServer().catch((error) => {
  logger.error('Fatal error during server startup:', { error });
  process.exit(1);
});
