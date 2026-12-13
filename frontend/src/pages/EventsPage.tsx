import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { BookingDialog } from '../components/BookingDialog';
import { CategoryTiles } from '../components/CategoryTiles';
import { EventCard } from '../components/EventCard';
import { EventCardSkeleton } from '../components/EventCardSkeleton';
import { AdminHero } from '../components/AdminHero';
import { TrendingEvents } from '../components/TrendingEvents';
import { UserHero } from '../components/UserHero';
import { emptyFilters, hasActiveFilters, SearchFilters } from '../components/SearchFilters';
import { useToast } from '../components/Toast';
import { Alert, Button, EmptyState } from '../components/ui';
import { api, type EventFilters } from '../lib/api';
import { categoriesIn, type AdminStats, type Booking, type EventItem } from '../lib/types';
import { useDebounced } from '../lib/useDebounced';

export function EventsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const notify = useToast();
  const [filters, setFilters] = useState<EventFilters>(emptyFilters);
  const [showAdvanced, setShowAdvanced] = useState(false);
  /** Every upcoming event: feeds the hero, stats and category counts. */
  const [allEvents, setAllEvents] = useState<EventItem[] | null>(null);
  /** Search results when filters are active; null means "show allEvents". */
  const [results, setResults] = useState<EventItem[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booking, setBooking] = useState<EventItem | null>(null);
  const debouncedFilters = useDebounced(filters);
  const listRef = useRef<HTMLElement>(null);
  /** Admin dashboard numbers: undefined while loading, null if they could not be loaded. */
  const [stats, setStats] = useState<AdminStats | null | undefined>(undefined);
  /** The user's own bookings, for the dashboard numbers: same loading convention. */
  const [bookings, setBookings] = useState<Booking[] | null | undefined>(undefined);

  /** Loads the numbers the dashboard header needs for this role. */
  const loadStats = useCallback(async () => {
    try {
      if (isAdmin) setStats(await api.adminStats());
      else setBookings(await api.myBookings());
    } catch {
      if (isAdmin) setStats(null);
      else setBookings(null);
    }
  }, [isAdmin]);

  const loadAll = useCallback(async () => {
    try {
      setAllEvents(await api.listEvents());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load events');
    }
  }, []);

  const search = useCallback(async (f: EventFilters) => {
    if (!hasActiveFilters(f)) {
      setResults(null);
      return;
    }
    setSearching(true);
    try {
      setError(null);
      setResults(await api.searchEvents(f));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
    loadStats();
  }, [loadAll, loadStats]);

  useEffect(() => {
    search(debouncedFilters);
  }, [debouncedFilters, search]);

  async function confirmBooking(tickets: number, seats?: string[]) {
    if (!booking) return;
    const made = await api.bookTickets(booking.id, tickets, seats);
    const where = made.seats.length ? ` · seat${made.seats.length > 1 ? 's' : ''} ${made.seats.join(', ')}` : '';
    notify(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''} for ${booking.name}${where}`);
    setBooking(null);
    loadAll();
    loadStats();
    search(debouncedFilters);
  }

  const scrollToList = () => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const filtering = hasActiveFilters(filters);
  const shown = filtering ? results : allEvents;
  const loading = shown === null || searching;

  return (
    <div>
      {isAdmin ? (
        <AdminHero firstName={user?.name.split(' ')[0]} events={allEvents} stats={stats} onBook={setBooking} onExplore={scrollToList} />
      ) : (
        <UserHero firstName={user?.name.split(' ')[0]} events={allEvents} bookings={bookings} onBook={setBooking} onExplore={scrollToList} />
      )}

      <div className="pt-2 sm:pt-5">
        <TrendingEvents events={allEvents} onBook={setBooking} onViewAll={scrollToList} />
      </div>

      <section ref={listRef} id="events" className="scroll-mt-24 space-y-10 pt-10 sm:pt-14">
        <SearchFilters categories={categoriesIn(allEvents)} value={filters} onChange={setFilters} showAdvanced={showAdvanced} onToggleAdvanced={() => setShowAdvanced((s) => !s)} />

        {!filtering && (
          <div>
            <SectionHeading title="Browse by category" subtitle="Jump straight to what you love." />
            <CategoryTiles events={allEvents} active={filters.category ?? ''} onSelect={(category) => setFilters({ ...filters, category })} />
          </div>
        )}

        <div>
          <SectionHeading
            title={filtering ? 'Search results' : 'Upcoming events'}
            subtitle={
              shown && !searching
                ? `${shown.length} event${shown.length === 1 ? '' : 's'} ${filtering ? 'match your filters' : 'coming up, soonest first'}`
                : 'Loading events…'
            }
          />

          {error && <Alert>{error}</Alert>}

          {loading && !error ? (
            <div className="grid gap-6 lg:grid-cols-2">
              {Array.from({ length: 4 }, (_, i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : shown && shown.length === 0 ? (
            filtering ? (
              <EmptyState
                title="No events match your filters"
                body="Try a different search term, widen the date range or clear the filters."
                action={
                  <Button variant="secondary" onClick={() => setFilters(emptyFilters)}>
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <EmptyState title="No upcoming events yet" body="Check back soon: new events are added all the time." />
            )
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {shown?.map((e) => (
                <EventCard key={e.id} event={e} onBook={setBooking} />
              ))}
            </div>
          )}
        </div>
      </section>

      {booking && <BookingDialog event={booking} onConfirm={confirmBooking} onClose={() => setBooking(null)} />}
    </div>
  );
}

function SectionHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mb-5">
      <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">{title}</h2>
      <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>
    </div>
  );
}
