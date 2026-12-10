import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { BookingDialog } from '../components/BookingDialog';
import { EventCard } from '../components/EventCard';
import { ArrowRightIcon, TicketIcon } from '../components/icons';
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
  const listRef = useRef<HTMLElement>(null);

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
    <div>
      <Hero firstName={firstName} onExplore={() => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />

      <div className="relative z-10 -mt-6 sm:-mt-14">
        <SearchFilters value={filters} onChange={setFilters} showAdvanced={showAdvanced} onToggleAdvanced={() => setShowAdvanced((s) => !s)} />
      </div>

      <section ref={listRef} className="scroll-mt-24 pt-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
              {hasActiveFilters(filters) ? 'Search results' : 'Upcoming events'}
            </h2>
            {events && (
              <p className="mt-1 text-sm text-zinc-500">
                {events.length} event{events.length === 1 ? '' : 's'} {hasActiveFilters(filters) ? 'match your filters' : 'open for booking'}
              </p>
            )}
          </div>
          <Link to="/bookings" className="hidden items-center gap-1.5 text-sm font-bold text-violet-700 hover:text-violet-800 sm:flex">
            My bookings <ArrowRightIcon className="size-4" />
          </Link>
        </div>

        {error && <Alert>{error}</Alert>}

        {events === null && !error ? (
          <div className="flex justify-center py-20 text-violet-600">
            <Spinner className="size-8" />
          </div>
        ) : events && events.length === 0 ? (
          hasActiveFilters(filters) ? (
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
            {events?.map((e) => (
              <EventCard key={e.id} event={e} onBook={setBooking} />
            ))}
          </div>
        )}
      </section>

      {booking && <BookingDialog event={booking} onConfirm={confirmBooking} onClose={() => setBooking(null)} />}
    </div>
  );
}

/** Full-bleed hero: copy on the left, a concert photo on the right that fades into the page. */
function Hero({ firstName, onExplore }: { firstName?: string; onExplore: () => void }) {
  return (
    <section className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden bg-gradient-to-b from-white to-zinc-50">
      {/* Two nested masks fade the photo out to the left and to the bottom, so it melts into any background. */}
      <div
        className="absolute inset-y-0 right-0 hidden w-[64%] [mask-image:linear-gradient(to_right,transparent,black_45%)] md:block"
        aria-hidden
      >
        <div className="size-full [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
          <img src="/images/hero.jpg" alt="" className="size-full object-cover object-[50%_40%]" />
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 sm:pb-28 sm:pt-14 lg:px-8">
        <p className="animate-fade-up text-base font-semibold text-zinc-700">Hey {firstName} 👋</p>
        <h1 className="mt-3 max-w-2xl animate-fade-up text-4xl font-extrabold leading-[1.05] tracking-tight text-zinc-950 sm:text-6xl">
          Find your next <span className="text-gradient">live moment</span>
        </h1>
        <p className="mt-5 max-w-lg animate-fade-up text-lg leading-relaxed text-zinc-600">
          Browse upcoming concerts, conferences, matches and shows. Seats update live, so grab them while they last.
        </p>
        <img src="/images/hero.jpg" alt="" aria-hidden className="mt-7 h-44 w-full rounded-3xl object-cover shadow-lg shadow-violet-900/10 md:hidden" />
        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={onExplore} className="px-6 py-3.5 text-base">
            Explore events <ArrowRightIcon className="size-5" />
          </Button>
          <Link
            to="/bookings"
            className="inline-flex items-center gap-2 rounded-xl bg-white/90 px-6 py-3.5 text-base font-semibold text-zinc-800 ring-1 ring-zinc-300 backdrop-blur transition hover:bg-white hover:ring-zinc-400"
          >
            <TicketIcon className="size-5" />
            My bookings
          </Link>
        </div>
      </div>
    </section>
  );
}
