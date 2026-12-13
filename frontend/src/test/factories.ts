import type { Booking, EventItem, SeatMap } from '../lib/types';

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

export const makeSeatMap = (overrides: Partial<SeatMap> = {}): SeatMap => ({
  generalAdmission: false,
  layout: 'rows',
  totalSeats: 8,
  seatsAvailable: 7,
  rows: [
    { label: 'A', seats: ['A1', 'A2', 'A3', 'A4'] },
    { label: 'B', seats: ['B1', 'B2', 'B3', 'B4'] },
  ],
  taken: ['A2'],
  ...overrides,
});

export const generalAdmission = (seatsAvailable = 3): SeatMap => ({ generalAdmission: true, layout: 'rows', totalSeats: seatsAvailable, seatsAvailable, rows: [], taken: [] });

export const makeBooking = (overrides: Partial<Booking> = {}): Booking => ({
  id: 'bk-1',
  tickets: 2,
  seats: ['A3', 'A4'],
  totalPrice: 2998,
  status: 'CONFIRMED',
  bookedAt: '2026-12-01T10:00:00Z',
  cancelledAt: null,
  event: makeEvent(),
  ...overrides,
});
