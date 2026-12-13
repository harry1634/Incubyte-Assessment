import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth';
import * as bookingService from '../services/bookingService';
import { asyncHandler } from '../utils/asyncHandler';

export const bookingRouter = Router();
bookingRouter.use(requireAuth);

bookingRouter.get(
  '/me',
  asyncHandler(async (req, res) => {
    res.json(await bookingService.listForUser(req.auth!.userId));
  }),
);

bookingRouter.get(
  '/stats',
  requireAdmin,
  asyncHandler(async (_req, res) => {
    res.json(await bookingService.adminStats());
  }),
);

bookingRouter.post(
  '/:id/cancel',
  asyncHandler(async (req, res) => {
    res.json(await bookingService.cancelBooking(req.auth!.userId, req.params.id));
  }),
);
