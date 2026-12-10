import type { Booking, EventItem } from './types';

/** At or below this many seats left, cards warn that the event is selling fast. */
export const LOW_STOCK_THRESHOLD = 10;

export type UnavailableReason = 'SOLD_OUT' | 'STARTED';

export interface Bookability {
  canBook: boolean;
  reason: UnavailableReason | null;
  maxTickets: number;
}

export const hasStarted = (event: EventItem, now = new Date()) => new Date(event.dateTime) <= now;

/** Whether an event can be booked right now, and if not, why. Mirrors the API's rules. */
export function bookability(event: EventItem, now = new Date()): Bookability {
  if (hasStarted(event, now)) return { canBook: false, reason: 'STARTED', maxTickets: 0 };
  if (event.seatsAvailable <= 0) return { canBook: false, reason: 'SOLD_OUT', maxTickets: 0 };
  return { canBook: true, reason: null, maxTickets: event.seatsAvailable };
}

/** Only the owner sees their bookings, so the remaining rules are: still confirmed, event not started. */
export const canCancel = (booking: Booking, now = new Date()) =>
  booking.status === 'CONFIRMED' && !hasStarted(booking.event, now);
