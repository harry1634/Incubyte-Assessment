import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { authRouter } from './routes/authRoutes';
import { bookingRouter } from './routes/bookingRoutes';
import { eventRouter } from './routes/eventRoutes';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

/** Builds the Express app without starting a server, so tests can drive it with supertest. */
export function createApp() {
  const app = express();
  app.use(cors({ origin: env.clientOrigin }));
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/events', eventRouter);
  app.use('/api/bookings', bookingRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
