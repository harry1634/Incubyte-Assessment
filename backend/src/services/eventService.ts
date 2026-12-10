import type { Event, Prisma } from '@prisma/client';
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

async function assertCodeAvailable(code: string, exceptId?: string) {
  const clash = await prisma.event.findUnique({ where: { code } });
  if (clash && clash.id !== exceptId) {
    throw AppError.conflict('EVENT_CODE_TAKEN', `An event with code ${code} already exists`);
  }
}

async function findOrThrow(id: string) {
  const event = await prisma.event.findUnique({ where: { id } });
  if (!event) throw AppError.notFound('Event');
  return event;
}

export async function createEvent(input: CreateEventInput) {
  await assertCodeAvailable(input.code);
  const { ticketPrice, ...rest } = input;
  const event = await prisma.event.create({ data: { ...rest, ticketPriceCents: toCents(ticketPrice) } });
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
    dateTime: { gte: from, ...(q.to ? { lte: q.to } : {}) },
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
  if (input.code) await assertCodeAvailable(input.code, id);
  const { ticketPrice, ...rest } = input;
  const event = await prisma.event.update({
    where: { id },
    data: { ...rest, ...(ticketPrice !== undefined ? { ticketPriceCents: toCents(ticketPrice) } : {}) },
  });
  return toEventDto(event);
}

export async function deleteEvent(id: string) {
  await findOrThrow(id);
  await prisma.event.delete({ where: { id } });
}
