export type Role = 'USER' | 'ADMIN';
export type Category = 'concert' | 'conference' | 'sports' | 'theatre';
export const CATEGORIES: Category[] = ['concert', 'conference', 'sports', 'theatre'];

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

export interface Booking {
  id: string;
  tickets: number;
  totalPrice: number;
  status: 'CONFIRMED' | 'CANCELLED';
  bookedAt: string;
  cancelledAt: string | null;
  event: EventItem;
}
