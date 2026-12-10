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

/** Searches upcoming events. Text filters are case-insensitive substring matches. */
export async function searchEvents(q: SearchEventsQuery) {
  const now = new Date();
  const from = q.from && q.from > now ? q.from : now;

  const where: Prisma.EventWhereInput = {
    dateTime: { gte: from, ...(q.to ? { lte: q.to } : {}) },
    ...(q.category ? { category: q.category } : {}),
    ...(q.minPrice !== undefined || q.maxPrice !== undefined
      ? {
          ticketPriceCents: {
            ...(q.minPrice !== undefined ? { gte: toCents(q.minPrice) } : {}),
            ...(q.maxPrice !== undefined ? { lte: toCents(q.maxPrice) } : {}),
          },
        }
      : {}),
  };

  const events = await prisma.event.findMany({ where, orderBy: { dateTime: 'asc' } });
  // SQLite's LIKE via Prisma is not case-insensitive for every collation, so text filters run here.
  const contains = (haystack: string, needle?: string) =>
    !needle || haystack.toLowerCase().includes(needle.toLowerCase());
  return events.filter((e) => contains(e.name, q.name) && contains(e.venue, q.venue)).map(toEventDto);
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
