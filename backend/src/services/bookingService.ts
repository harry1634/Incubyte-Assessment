import type { Booking, Event } from '@prisma/client';
import { prisma } from '../db/prisma';
import { AppError } from '../errors/AppError';
import { fromCents } from '../utils/money';
import { toEventDto } from './eventService';

const toBookingDto = (b: Booking & { event: Event }) => ({
  id: b.id,
  tickets: b.tickets,
  totalPrice: fromCents(b.totalPriceCents),
  status: b.status,
  bookedAt: b.bookedAt.toISOString(),
  cancelledAt: b.cancelledAt?.toISOString() ?? null,
  event: toEventDto(b.event),
});

const eventStarted = () =>
  AppError.conflict('EVENT_ALREADY_STARTED', 'This event has already started, so it can no longer be changed');

/** Largest value the Int money columns can hold (SQLite via Prisma maps Int to 32-bit). */
const MAX_CENTS = 2_147_483_647;

const notEnoughSeats = (left: number, requested: number) =>
  AppError.conflict(
    'NOT_ENOUGH_SEATS',
    left === 0 ? 'This event is sold out' : `Only ${left} seat${left === 1 ? '' : 's'} left for this event`,
    { requested, available: left },
  );

/**
 * Price x tickets in paise. Throwing here (inside the transaction) rolls back the seat
 * decrement, so an oversized booking is refused cleanly instead of failing with a 500.
 */
const totalCents = (priceCents: number, tickets: number) => {
  const total = priceCents * tickets;
  if (total > MAX_CENTS) {
    throw AppError.badRequest('BOOKING_TOO_LARGE', 'This booking is too large to process in one go. Please book fewer tickets.');
  }
  return total;
};

const alreadyCancelled = () => AppError.conflict('ALREADY_CANCELLED', 'This booking is already cancelled');

/**
 * Books tickets atomically. The transaction's first statement is a conditional
 * UPDATE (event exists, has not started, has enough seats). It takes the write
 * lock immediately, so concurrent requests queue instead of deadlocking, and a
 * request that loses the race updates zero rows and is rejected: no overselling.
 * Only on failure do we read the event, to explain which rule was broken.
 */
export async function bookTickets(userId: string, eventId: string, tickets: number) {
  return prisma.$transaction(async (tx) => {
    const now = new Date();
    const { count } = await tx.event.updateMany({
      where: { id: eventId, seatsAvailable: { gte: tickets }, dateTime: { gt: now } },
      data: { seatsAvailable: { decrement: tickets } },
    });

    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event) throw AppError.notFound('Event');
    if (count === 0) {
      if (event.dateTime <= now) throw eventStarted();
      throw notEnoughSeats(event.seatsAvailable, tickets);
    }

    const booking = await tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        // Price is captured now, so later price changes never alter what was paid.
        totalPriceCents: totalCents(event.ticketPriceCents, tickets),
        status: 'CONFIRMED',
      },
      include: { event: true },
    });
    return toBookingDto(booking);
  });
}

export async function addSeats(eventId: string, seats: number) {
  const { count } = await prisma.event.updateMany({
    where: { id: eventId },
    data: { seatsAvailable: { increment: seats } },
  });
  if (count === 0) throw AppError.notFound('Event');
  return toEventDto(await prisma.event.findUniqueOrThrow({ where: { id: eventId } }));
}

export async function listForUser(userId: string) {
  const bookings = await prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { bookedAt: 'desc' },
  });
  return bookings.map(toBookingDto);
}

/**
 * Cancels a booking and returns its seats. As with booking, the guarded UPDATE
 * runs first (owner, still CONFIRMED, event not started), so racing
 * cancellations release the seats exactly once.
 */
export async function cancelBooking(userId: string, bookingId: string) {
  return prisma.$transaction(async (tx) => {
    const now = new Date();
    const { count } = await tx.booking.updateMany({
      where: { id: bookingId, userId, status: 'CONFIRMED', event: { dateTime: { gt: now } } },
      data: { status: 'CANCELLED', cancelledAt: now },
    });

    const booking = await tx.booking.findUnique({ where: { id: bookingId }, include: { event: true } });
    if (!booking) throw AppError.notFound('Booking');
    if (count === 0) {
      if (booking.userId !== userId) throw AppError.forbidden('You can only cancel your own bookings');
      if (booking.status === 'CANCELLED') throw alreadyCancelled();
      throw eventStarted();
    }

    const event = await tx.event.update({
      where: { id: booking.eventId },
      data: { seatsAvailable: { increment: booking.tickets } },
    });
    return toBookingDto({ ...booking, event });
  });
}
