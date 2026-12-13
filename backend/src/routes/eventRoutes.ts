import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth';
import * as bookingService from '../services/bookingService';
import * as eventService from '../services/eventService';
import { asyncHandler } from '../utils/asyncHandler';
import { addSeatsSchema, bookTicketsSchema } from '../validation/bookingSchemas';
import { createEventSchema, searchEventsSchema, updateEventSchema } from '../validation/eventSchemas';

export const eventRouter = Router();
eventRouter.use(requireAuth);

eventRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    res.json(await eventService.listUpcoming());
  }),
);

// Registered before '/:id' routes so "search" is never read as an id.
eventRouter.get(
  '/search',
  asyncHandler(async (req, res) => {
    res.json(await eventService.searchEvents(searchEventsSchema.parse(req.query)));
  }),
);

eventRouter.post(
  '/',
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.status(201).json(await eventService.createEvent(createEventSchema.parse(req.body)));
  }),
);

eventRouter.put(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json(await eventService.updateEvent(req.params.id, updateEventSchema.parse(req.body)));
  }),
);

eventRouter.delete(
  '/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    await eventService.deleteEvent(req.params.id);
    res.status(204).end();
  }),
);

eventRouter.get(
  '/:id/seats',
  asyncHandler(async (req, res) => {
    res.json(await bookingService.getSeatMap(req.params.id));
  }),
);

eventRouter.post(
  '/:id/book',
  asyncHandler(async (req, res) => {
    const { tickets, seats } = bookTicketsSchema.parse(req.body);
    res.status(201).json(await bookingService.bookTickets(req.auth!.userId, req.params.id, tickets, seats));
  }),
);

eventRouter.post(
  '/:id/add-seats',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { seats } = addSeatsSchema.parse(req.body);
    res.json(await bookingService.addSeats(req.params.id, seats));
  }),
);
