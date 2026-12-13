import type { AdminStats, Booking, Category, EventItem, SeatMap, User } from './types';

import { sessionStore } from './session';

const API_BASE = import.meta.env.VITE_API_URL ?? '';

/** An error returned by the API, carrying its stable `code` and HTTP status. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** Called when the API rejects our token, so the app can log the user out. */
let onUnauthorized: () => void = () => {};
export const setUnauthorizedHandler = (fn: () => void) => {
  onUnauthorized = fn;
};

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = sessionStore.load()?.token;
  let res: Response;
  try {
    res = await fetch(`${API_BASE}/api${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Cannot reach the server. Is the API running?');
  }

  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized();
    if (!body?.error && res.status >= 500) {
      // No JSON error from our API: the dev proxy or a gateway answered because the API is down.
      throw new ApiError(res.status, 'SERVER_UNAVAILABLE', 'Cannot reach the server. Please make sure the API is running and try again.');
    }
    throw new ApiError(res.status, body?.error?.code ?? 'UNKNOWN', body?.error?.message ?? 'Request failed');
  }
  return body as T;
}

const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: 'POST', body: body === undefined ? undefined : JSON.stringify(body) });

export interface Session {
  token: string;
  user: User;
}

export interface EventInput {
  code: string;
  name: string;
  venue: string;
  category: Category;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
  description?: string;
}

export interface EventFilters {
  name?: string;
  venue?: string;
  category?: Category;
  from?: string;
  to?: string;
  minPrice?: string;
  maxPrice?: string;
}

export const api = {
  register: (name: string, email: string, password: string) =>
    post<Session>('/auth/register', { name, email, password }),
  login: (email: string, password: string) => post<Session>('/auth/login', { email, password }),

  listEvents: () => request<EventItem[]>('/events'),
  searchEvents: (filters: EventFilters) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, key === 'from' || key === 'to' ? new Date(value).toISOString() : value);
    }
    return request<EventItem[]>(`/events/search?${params}`);
  },
  createEvent: (input: EventInput) => post<EventItem>('/events', input),
  updateEvent: (id: string, input: Partial<EventInput>) =>
    request<EventItem>(`/events/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  deleteEvent: (id: string) => request<void>(`/events/${id}`, { method: 'DELETE' }),
  addSeats: (id: string, seats: number) => post<EventItem>(`/events/${id}/add-seats`, { seats }),

  seatMap: (eventId: string) => request<SeatMap>(`/events/${eventId}/seats`),
  bookTickets: (eventId: string, tickets: number, seats?: string[]) =>
    post<Booking>(`/events/${eventId}/book`, seats ? { tickets, seats } : { tickets }),
  myBookings: () => request<Booking[]>('/bookings/me'),
  cancelBooking: (id: string) => post<Booking>(`/bookings/${id}/cancel`),
  adminStats: () => request<AdminStats>('/bookings/stats'),
};
