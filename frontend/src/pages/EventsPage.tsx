import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { BookingDialog } from '../components/BookingDialog';
import { EventCard } from '../components/EventCard';
import { emptyFilters, hasActiveFilters, SearchFilters } from '../components/SearchFilters';
import { useToast } from '../components/Toast';
import { Alert, Button, EmptyState, Spinner } from '../components/ui';
import { api, type EventFilters } from '../lib/api';
import type { EventItem } from '../lib/types';
import { useDebounced } from '../lib/useDebounced';

export function EventsPage() {
  const { user } = useAuth();
  const notify = useToast();
  const [filters, setFilters] = useState<EventFilters>(emptyFilters);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<EventItem | null>(null);
  const debouncedFilters = useDebounced(filters);

  const load = useCallback(async (f: EventFilters) => {
    try {
      setError(null);
      setEvents(await (hasActiveFilters(f) ? api.searchEvents(f) : api.listEvents()));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load events');
    }
  }, []);

  useEffect(() => {
    load(debouncedFilters);
  }, [debouncedFilters, load]);

  async function confirmBooking(tickets: number) {
    if (!booking) return;
    await api.bookTickets(booking.id, tickets);
    notify(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''} for ${booking.name}`);
    setBooking(null);
    load(debouncedFilters);
  }

  const firstName = user?.name.split(' ')[0];

  return (
    <div className="space-y-8">
      <section className="animate-fade-up">
        <p className="text-sm font-semibold text-violet-300">Hey {firstName} 👋</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          Find your next <span className="text-gradient">live moment</span>
        </h1>
        <p className="mt-3 max-w-xl text-slate-400">
          Browse upcoming concerts, conferences, matches and shows. Seats update live, so grab them while they last.
        </p>
      </section>

      <SearchFilters
        value={filters}
        onChange={setFilters}
        showAdvanced={showAdvanced}
        onToggleAdvanced={() => setShowAdvanced((s) => !s)}
      />

      {error && <Alert>{error}</Alert>}

      {events === null && !error ? (
        <div className="flex justify-center py-20 text-violet-300">
          <Spinner className="size-8" />
        </div>
      ) : events && events.length === 0 ? (
        hasActiveFilters(filters) ? (
          <EmptyState
            title="No events match your filters"
            body="Try a different search term, widen the date range or clear the filters."
            action={<Button variant="secondary" onClick={() => setFilters(emptyFilters)}>Clear filters</Button>}
          />
        ) : (
          <EmptyState title="No upcoming events yet" body="Check back soon: new events are added all the time." />
        )
      ) : (
        events && (
          <>
            <p className="text-sm text-slate-500">
              {events.length} upcoming event{events.length === 1 ? '' : 's'}
            </p>
            <div className="grid gap-5 lg:grid-cols-2">
              {events.map((e) => (
                <EventCard key={e.id} event={e} onBook={setBooking} />
              ))}
            </div>
          </>
        )
      )}

      {booking && <BookingDialog event={booking} onConfirm={confirmBooking} onClose={() => setBooking(null)} />}

      <p className="text-center text-sm text-slate-500">
        Looking for your tickets?{' '}
        <Link to="/bookings" className="font-semibold text-violet-300 hover:text-violet-200">
          Go to My bookings →
        </Link>
      </p>
    </div>
  );
}
