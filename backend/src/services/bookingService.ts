import { Prisma, type Booking, type Event } from '@prisma/client';
import { prisma } from '../db/prisma';
import { AppError } from '../errors/AppError';
import { fromCents } from '../utils/money';
import { toEventDto } from './eventService';
import { buildRows, isGeneralAdmission, layoutFor } from './seatMap';

const toBookingDto = (b: Booking & { event: Event }) => ({
  id: b.id,
  tickets: b.tickets,
  seats: b.seatLabels ? b.seatLabels.split(',') : [],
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
/** The seat map for an event: rows of labelled seats and which of them are held. */
export async function getSeatMap(eventId: string) {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) throw AppError.notFound('Event');
  const held = await prisma.bookedSeat.findMany({ where: { eventId }, select: { seat: true } });
  // Every seat is either still for sale or held by a confirmed booking.
  const totalSeats = event.seatsAvailable + held.length;
  const layout = layoutFor(event.category);
  if (isGeneralAdmission(totalSeats)) {
    return { generalAdmission: true, layout, totalSeats, seatsAvailable: event.seatsAvailable, rows: [], taken: [] };
  }
  const rows = buildRows(totalSeats, layout);
  const heldSet = new Set(held.map((h) => h.seat));
  const taken = rows.flatMap((r) => r.seats).filter((s) => heldSet.has(s));
  return { generalAdmission: false, layout, totalSeats, seatsAvailable: event.seatsAvailable, rows, taken };
}

/**
 * Picks the seats for a booking inside the booking transaction. Chosen seats must be on
 * the map and free; with no choice, the first free seats from the front are assigned.
 * Returns [] for general-admission events.
 */
async function claimSeats(tx: Prisma.TransactionClient, event: Event, tickets: number, chosen?: string[]) {
  const eventId = event.id;
  const seatsLeftAfter = event.seatsAvailable;
  const held = await tx.bookedSeat.findMany({ where: { eventId }, select: { seat: true } });
  const totalSeats = seatsLeftAfter + tickets + held.length;
  if (isGeneralAdmission(totalSeats)) {
    if (chosen?.length) throw AppError.badRequest('INVALID_SEAT', 'This event is general admission, so seats cannot be chosen');
    return [];
  }

  const order = buildRows(totalSeats, layoutFor(event.category)).flatMap((r) => r.seats);
  const heldSet = new Set(held.map((h) => h.seat));
  if (!chosen) return order.filter((s) => !heldSet.has(s)).slice(0, tickets);

  const onMap = new Set(order);
  const unknown = chosen.filter((s) => !onMap.has(s));
  if (unknown.length) throw AppError.badRequest('INVALID_SEAT', `There is no seat ${unknown.join(', ')} at this event`, { seats: unknown });
  const taken = chosen.filter((s) => heldSet.has(s));
  if (taken.length) throw seatTaken(taken);
  return chosen;
}

const seatTaken = (seats: string[]) =>
  AppError.conflict(
    'SEAT_TAKEN',
    `Seat${seats.length === 1 ? '' : 's'} ${seats.join(', ')} ${seats.length === 1 ? 'was' : 'were'} just taken by someone else. Please pick again.`,
    { seats },
  );

export async function bookTickets(userId: string, eventId: string, tickets: number, chosenSeats?: string[]) {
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

    // Throwing anywhere below rolls back the seat decrement above.
    const seats = await claimSeats(tx, event, tickets, chosenSeats);
    const booking = await tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        seatLabels: seats.join(','),
        // Price is captured now, so later price changes never alter what was paid.
        totalPriceCents: totalCents(event.ticketPriceCents, tickets),
        status: 'CONFIRMED',
      },
      include: { event: true },
    });
    try {
      await tx.bookedSeat.createMany({ data: seats.map((seat) => ({ eventId, bookingId: booking.id, seat })) });
    } catch (err) {
      // The unique (event, seat) index is the final guard if another booking slipped in.
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') throw seatTaken(seats);
      throw err;
    }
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

    await tx.bookedSeat.deleteMany({ where: { bookingId } });
    const event = await tx.event.update({
      where: { id: booking.eventId },
      data: { seatsAvailable: { increment: booking.tickets } },
    });
    return toBookingDto({ ...booking, event });
  });
}

/** Dashboard numbers for admins. Only confirmed bookings count; "today" is the server's calendar day. */
export async function adminStats(now = new Date()) {
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const confirmed = { status: 'CONFIRMED' } as const;
  const [all, today, upcoming] = await Promise.all([
    prisma.booking.aggregate({ where: confirmed, _sum: { totalPriceCents: true } }),
    prisma.booking.aggregate({
      where: { ...confirmed, bookedAt: { gte: startOfDay } },
      _count: true,
      _sum: { tickets: true, totalPriceCents: true },
    }),
    prisma.booking.aggregate({ where: { ...confirmed, event: { dateTime: { gt: now } } }, _sum: { tickets: true } }),
  ]);
  return {
    bookingsToday: today._count,
    ticketsToday: today._sum.tickets ?? 0,
    revenueToday: fromCents(today._sum.totalPriceCents ?? 0),
    revenue: fromCents(all._sum.totalPriceCents ?? 0),
    seatsSold: upcoming._sum.tickets ?? 0,
  };
}
