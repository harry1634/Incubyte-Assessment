import { z } from 'zod';

const wholeNumberAtLeastOne = (label: string) =>
  z
    .number({ error: `${label} must be a number` })
    .int(`${label} must be a whole number`)
    .min(1, `${label} must be at least 1`)
    .max(10_000);

const seatLabel = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z]{1,2}\d{1,3}$/, 'Seats look like "A12"');

export const bookTicketsSchema = z
  .object({
    tickets: wholeNumberAtLeastOne('Number of tickets'),
    /** Optional: the exact seats wanted. Without it, the best free seats are assigned. */
    seats: z.array(seatLabel).max(10_000).optional(),
  })
  .refine((b) => !b.seats || b.seats.length === b.tickets, { message: 'Choose one seat per ticket', path: ['seats'] })
  .refine((b) => !b.seats || new Set(b.seats).size === b.seats.length, { message: 'Each seat can only be chosen once', path: ['seats'] });
export const addSeatsSchema = z.object({ seats: wholeNumberAtLeastOne('Number of seats') });
