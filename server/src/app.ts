import express, { Express } from 'express';
import cookieParser from 'cookie-parser';
import { configureSecurityMiddleware } from './middleware/security.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { apiRouter } from './routes/index.js';
import { ENV } from './config/env.js';

export const createApp = (): Express => {
  const app = express();
  const { corsMiddleware, helmetMiddleware, rateLimiter } = configureSecurityMiddleware();

  // Core Security Middlewares
  app.use(helmetMiddleware);
  app.use(corsMiddleware);
  app.use(rateLimiter);

  // Cookie Parser (Required for secure HttpOnly refresh token handling)
  app.use(cookieParser());

  // Body Parsers
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Root welcome route
  app.get('/', (_req, res) => {
    res.json({
      name: 'SmartUni Management & Learning Portal API',
      version: '1.0.0',
      status: 'active',
      stage: 'Step 2: Authentication & RBAC',
      docs: `${ENV.API_PREFIX}/health`,
    });
  });

  // API v1 Routes
  app.use(ENV.API_PREFIX, apiRouter);

  // Fallback 404 & Centralized Error Handlers
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
