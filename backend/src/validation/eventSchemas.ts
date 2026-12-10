import { z } from 'zod';

/** Suggested categories from the brief. They are examples, so admins may also use their own. */
export const SUGGESTED_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;

/** Any short label; normalised to trimmed lower case so "Comedy" and "comedy " are the same category. */
const category = z
  .string({ error: 'Category is required' })
  .trim()
  .toLowerCase()
  .min(1, 'Category is required')
  .max(40, 'Category must be at most 40 characters')
  .regex(/^[a-z0-9][a-z0-9 &'-]*$/, 'Category may only contain letters, numbers, spaces, &, - and \'');

const dateTime = z.coerce.date({ error: 'Date and time must be a valid date' }).refine((d) => !Number.isNaN(d.getTime()), {
  message: 'Date and time must be a valid date',
});
const price = z.number({ error: 'Ticket price must be a number' }).nonnegative('Ticket price cannot be negative').max(1_000_000);
const seats = z.number().int('Seats must be a whole number').nonnegative('Seats cannot be negative').max(1_000_000);

export const createEventSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Event code is required')
    .max(30)
    .regex(/^[A-Za-z0-9-_]+$/, 'Event code may only contain letters, numbers, - and _')
    .transform((c) => c.toUpperCase()),
  name: z.string().trim().min(1, 'Name is required').max(150),
  venue: z.string().trim().min(1, 'Venue is required').max(150),
  category,
  dateTime,
  ticketPrice: price,
  seatsAvailable: seats,
  description: z.string().trim().max(2000).optional(),
});

export const updateEventSchema = createEventSchema.partial();

const optionalNumber = z.coerce.number().nonnegative().optional();
const optionalDate = z.coerce.date().optional();

export const searchEventsSchema = z
  .object({
    name: z.string().trim().optional(),
    venue: z.string().trim().optional(),
    category: category.optional(),
    from: optionalDate,
    to: optionalDate,
    minPrice: optionalNumber,
    maxPrice: optionalNumber,
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'Minimum price cannot be greater than maximum price',
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, { message: 'Start date cannot be after end date' });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type SearchEventsQuery = z.infer<typeof searchEventsSchema>;
