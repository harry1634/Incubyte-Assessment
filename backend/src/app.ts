import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { env } from './config/env';
import { authRouter } from './routes/authRoutes';
import { bookingRouter } from './routes/bookingRoutes';
import { eventRouter } from './routes/eventRoutes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

/** Builds the Express app without starting a server, so tests can drive it with supertest. */
export function createApp({ authRateLimit = env.authRateLimit }: { authRateLimit?: number } = {}) {
  const app = express();
  app.use(cors({ origin: env.clientOrigin }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Throttle password guessing and costly bcrypt work; tokens and profiles are never cached.
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: authRateLimit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({ error: { code: 'TOO_MANY_REQUESTS', message: 'Too many attempts. Please wait a few minutes and try again.' } });
    },
  });
  app.use('/api/auth', authLimiter, (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  app.use('/api/auth', authRouter);
  app.use('/api/events', eventRouter);
  app.use('/api/bookings', bookingRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
