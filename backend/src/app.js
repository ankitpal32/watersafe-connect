import MongoStore from 'connect-mongo';
import cors from 'cors';
import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import { corsOptions } from './config/cors.js';
import { env } from './config/environment.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { generalApiLimiter } from './middleware/rateLimiter.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import apiRouter from './routes/index.js';

export function createApp({ sessionStore } = {}) {
  const app = express();

  if (env.isProduction) {
    app.set('trust proxy', 1);
  }

  app.use(requestIdMiddleware);
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(cors(corsOptions));
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false, limit: '100kb' }));

  const store =
    sessionStore ||
    MongoStore.create({
      mongoUrl: env.mongodbUri,
      dbName: env.dbName,
      collectionName: 'sessions',
      ttl: 60 * 60 * 8,
    });

  app.use(
    session({
      name: 'watersafe.sid',
      secret: env.sessionSecret || 'test-session-secret-only-for-tests-1234',
      resave: false,
      saveUninitialized: false,
      store,
      cookie: {
        httpOnly: true,
        secure: env.isProduction,
        sameSite: 'lax',
        maxAge: 1000 * 60 * 60 * 8,
        ...(env.cookieDomain ? { domain: env.cookieDomain } : {}),
      },
    })
  );

  app.use('/api/v1', (req, res, next) => {
    const p = req.path || '';
    if (
      p.startsWith('/auth') ||
      p.startsWith('/admin') ||
      p.startsWith('/reports') ||
      p.startsWith('/public/community-reports') ||
      p.startsWith('/public/testing-requests')
    ) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      res.setHeader('Pragma', 'no-cache');
    }
    next();
  });

  app.use('/api/v1', generalApiLimiter, apiRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
