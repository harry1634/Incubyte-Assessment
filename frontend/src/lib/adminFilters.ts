import { LOW_STOCK_THRESHOLD } from './eventRules';
import type { EventItem } from './types';

export type StockStatus = 'on-sale' | 'selling-fast' | 'sold-out';

export interface AdminFilters {
  query: string;
  status: StockStatus | 'all';
  category: string;
}

export function stockStatus(event: EventItem): StockStatus {
  if (event.seatsAvailable <= 0) return 'sold-out';
  if (event.seatsAvailable <= LOW_STOCK_THRESHOLD) return 'selling-fast';
  return 'on-sale';
}

/** Client-side filter for the admin table: the list is small and already loaded. */
export function filterAdminEvents(events: EventItem[], { query, status, category }: AdminFilters): EventItem[] {
  const q = query.trim().toLowerCase();
  return events.filter(
    (e) =>
      (!q || [e.name, e.code, e.venue].some((field) => field.toLowerCase().includes(q))) &&
      (status === 'all' || stockStatus(e) === status) &&
      (!category || e.category === category),
  );
}
