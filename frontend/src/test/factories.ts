import type { Booking, EventItem } from '../lib/types';

export const makeEvent = (overrides: Partial<EventItem> = {}): EventItem => ({
  id: 'evt-1',
  code: 'NEON-NIGHTS',
  name: 'Neon Nights Live',
  venue: 'Skyline Arena',
  category: 'concert',
  dateTime: '2027-06-01T18:00:00Z',
  ticketPrice: 1499,
  seatsAvailable: 120,
  description: 'A synthwave showcase.',
  ...overrides,
});

export const makeBooking = (overrides: Partial<Booking> = {}): Booking => ({
  id: 'bk-1',
  tickets: 2,
  totalPrice: 2998,
  status: 'CONFIRMED',
  bookedAt: '2026-12-01T10:00:00Z',
  cancelledAt: null,
  event: makeEvent(),
  ...overrides,
});
