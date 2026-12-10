import { prisma } from '../src/db/prisma';
import { signToken, type Role } from '../src/services/tokenService';

let seq = 0;

/** Creates a user straight in the database and returns a bearer header for it. */
export async function createUser(role: Role = 'USER') {
  seq += 1;
  const user = await prisma.user.create({
    data: { name: `${role} ${seq}`, email: `${role.toLowerCase()}${seq}@example.com`, passwordHash: 'x', role },
  });
  return { user, auth: `Bearer ${signToken({ userId: user.id, role })}` };
}

export const daysFromNow = (days: number) => new Date(Date.now() + days * 86_400_000);

/** A valid event payload, as the API accepts it. */
export function eventPayload(overrides: Record<string, unknown> = {}) {
  seq += 1;
  return {
    code: `EVT-${seq}`,
    name: `Event ${seq}`,
    venue: 'Grand Arena',
    category: 'concert',
    dateTime: daysFromNow(10).toISOString(),
    ticketPrice: 49.99,
    seatsAvailable: 100,
    ...overrides,
  };
}

/** Inserts an event directly, bypassing the API (useful for past events). */
export async function insertEvent(overrides: Record<string, unknown> = {}) {
  const { ticketPrice, dateTime, ...rest } = eventPayload(overrides) as ReturnType<typeof eventPayload>;
  return prisma.event.create({
    data: {
      ...(rest as { code: string; name: string; venue: string; category: string; seatsAvailable: number }),
      dateTime: new Date(dateTime as string),
      ticketPriceCents: Math.round((ticketPrice as number) * 100),
    },
  });
}
