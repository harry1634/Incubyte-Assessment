import { Prisma, type Event } from '@prisma/client';
import { prisma } from '../db/prisma';
import { AppError } from '../errors/AppError';
import { fromCents, toCents } from '../utils/money';
import type { CreateEventInput, SearchEventsQuery, UpdateEventInput } from '../validation/eventSchemas';

/** The event shape the API returns. */
export const toEventDto = (e: Event) => ({
  id: e.id,
  code: e.code,
  name: e.name,
  venue: e.venue,
  category: e.category,
  dateTime: e.dateTime.toISOString(),
  ticketPrice: fromCents(e.ticketPriceCents),
  seatsAvailable: e.seatsAvailable,
  description: e.description,
});

const codeTaken = (code: string) => AppError.conflict('EVENT_CODE_TAKEN', `An event with code ${code} already exists`);

/**
 * Runs a write and turns a unique-index violation on `code` into EVENT_CODE_TAKEN.
 * The database index is the single source of truth, so two concurrent requests for
 * the same code cannot both succeed, and the loser still gets a clear 409, not a 500.
 */
async function withUniqueCode<T>(code: string | undefined, write: () => Promise<T>): Promise<T> {
  try {
    return await write();
  } catch (err) {
    if (code && err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') throw codeTaken(code);
    throw err;
  }
}

async function findOrThrow(id: string) {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) throw AppError.notFound('Event');
  return event;
}

export async function createEvent(input: CreateEventInput) {
  const { ticketPrice, ...rest } = input;
  const event = await withUniqueCode(input.code, () =>
    prisma.event.create({ data: { ...rest, ticketPriceCents: toCents(ticketPrice) } }),
  );
  return toEventDto(event);
}

export async function listUpcoming() {
  return searchEvents({});
}

/** Translates search filters into a Prisma query. Only events that have not started are included. */
function buildSearchWhere(q: SearchEventsQuery, now = new Date()): Prisma.EventWhereInput {
  const from = q.from && q.from > now ? q.from : now;
  const price =
    q.minPrice !== undefined || q.maxPrice !== undefined
      ? {
          ...(q.minPrice !== undefined ? { gte: toCents(q.minPrice) } : {}),
          ...(q.maxPrice !== undefined ? { lte: toCents(q.maxPrice) } : {}),
        }
      : undefined;

  return {
    // gt now (not gte): an event starting this instant can no longer be booked, so it is not listed.
    dateTime: { gt: now, gte: from, ...(q.to ? { lte: q.to } : {}) },
    // SQLite LIKE (used by `contains`) is case-insensitive for ASCII text.
    ...(q.name ? { name: { contains: q.name } } : {}),
    ...(q.venue ? { venue: { contains: q.venue } } : {}),
    ...(q.category ? { category: q.category } : {}),
    ...(price ? { ticketPriceCents: price } : {}),
  };
}

/** Searches upcoming events by name, venue, category, date range and price range, soonest first. */
export async function searchEvents(q: SearchEventsQuery) {
  const events = await prisma.event.findMany({ where: buildSearchWhere(q), orderBy: { dateTime: 'asc' } });
  return events.map(toEventDto);
}

export async function updateEvent(id: string, input: UpdateEventInput) {
  await findOrThrow(id);
  const { ticketPrice, ...rest } = input;
  const event = await withUniqueCode(input.code, () =>
    prisma.event.update({
      where: { id },
      data: { ...rest, ...(ticketPrice !== undefined ? { ticketPriceCents: toCents(ticketPrice) } : {}) },
    }),
  );
  return toEventDto(event);
}

export async function deleteEvent(id: string) {
  await findOrThrow(id);
  await prisma.event.delete({ where: { id } });
}
