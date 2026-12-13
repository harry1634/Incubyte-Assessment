export type Role = 'USER' | 'ADMIN';
/** Any short lower-case label. The brief's four are suggestions; admins can add their own. */
export type Category = string;
export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;
export const isSuggestedCategory = (c: string) => (CATEGORIES as readonly string[]).includes(c);

/** "stand-up comedy" -> "Stand-up Comedy" */
export const titleCase = (s: string) => s.replace(/(^|\s)\S/g, (ch) => ch.toUpperCase());

/** Categories in display order: the suggested four, then custom ones found in the given events. */
export function categoriesIn(events: { category: string }[] | null): string[] {
  const custom = [...new Set((events ?? []).map((e) => e.category))].filter((c) => !isSuggestedCategory(c)).sort();
  return [...CATEGORIES, ...custom];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface EventItem {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: Category;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
  description: string | null;
}

export interface SeatRow {
  label: string;
  seats: string[];
}

/** The layout of an event's seats. Large events are general admission (no map). */
export interface SeatMap {
  generalAdmission: boolean;
  /** Straight rows facing a stage or screen, or rings around a pitch. */
  layout: 'rows' | 'bowl';
  totalSeats: number;
  seatsAvailable: number;
  rows: SeatRow[];
  taken: string[];
}

export interface Booking {
  id: string;
  tickets: number;
  /** Seat labels such as "A3"; empty for general admission. */
  seats: string[];
  totalPrice: number;
  status: 'CONFIRMED' | 'CANCELLED';
  bookedAt: string;
  cancelledAt: string | null;
  event: EventItem;
}

/** Admin dashboard numbers from GET /api/bookings/stats (confirmed bookings only). */
export interface AdminStats {
  bookingsToday: number;
  ticketsToday: number;
  revenueToday: number;
  revenue: number;
  seatsSold: number;
}
