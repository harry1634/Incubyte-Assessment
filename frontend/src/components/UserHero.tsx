import { Link } from 'react-router-dom';
import { countdown } from '../lib/countdown';
import { bookability, canCancel, LOW_STOCK_THRESHOLD } from '../lib/eventRules';
import type { Booking, EventItem } from '../lib/types';
import { count, plural, primaryAction, secondaryAction } from '../lib/dashboard';
import { DashboardHero, FeaturedEvent, NoEventOnSale, type Kpi } from './DashboardHero';
import { ArrowRightIcon, BoltIcon, CalendarIcon, ClockIcon, SeatIcon, TicketIcon } from './icons';

/**
 * The dashboard header for users: what is on sale plus their own tickets.
 * `bookings` is undefined while loading and null if they could not be loaded.
 */
export function UserHero({
  firstName,
  events,
  bookings,
  onBook,
  onExplore,
}: {
  firstName?: string;
  events: EventItem[] | null;
  bookings: Booking[] | null | undefined;
  onBook: (event: EventItem) => void;
  onExplore: () => void;
}) {
  const list = events ?? [];
  const onSale = list.filter((e) => bookability(e).canBook);
  const sellingFast = onSale.filter((e) => e.seatsAvailable <= LOW_STOCK_THRESHOLD).length;
  const openSeats = list.reduce((n, e) => n + e.seatsAvailable, 0);
  const categories = new Set(list.map((e) => e.category)).size;

  const upcoming = (bookings ?? [])
    .filter((b) => canCancel(b))
    .sort((a, b) => a.event.dateTime.localeCompare(b.event.dateTime));
  const tickets = upcoming.reduce((n, b) => n + b.tickets, 0);
  const next = upcoming[0];
  const mine = <T,>(v: T) => (bookings ? v : bookings === null ? '—' : undefined);

  const kpis: Kpi[] = [
    next
      ? { icon: ClockIcon, tone: 'bg-violet-100 text-violet-700', label: 'Your next event', value: countdown(next.event.dateTime), hint: next.event.name }
      : { icon: ClockIcon, tone: 'bg-violet-100 text-violet-700', label: 'Your next event', value: mine('Nothing booked yet'), hint: 'Book a seat below', compact: true },
    { icon: TicketIcon, tone: 'bg-emerald-50 text-emerald-700', label: 'Your tickets', value: mine(count(tickets)), hint: bookings ? plural(upcoming.length, 'upcoming booking') : 'For upcoming events' },
    { icon: CalendarIcon, tone: 'bg-indigo-100 text-indigo-700', label: 'Events on sale', value: events ? count(onSale.length) : undefined, hint: `In ${count(categories)} ${categories === 1 ? 'category' : 'categories'}` },
    { icon: BoltIcon, tone: 'bg-amber-50 text-amber-700', label: 'Selling fast', value: events ? count(sellingFast) : undefined, hint: `${LOW_STOCK_THRESHOLD} seats or fewer left` },
    { icon: SeatIcon, tone: 'bg-sky-50 text-sky-700', label: 'Seats open now', value: events ? count(openSeats) : undefined, hint: 'Updated live' },
  ];

  return (
    <DashboardHero
      eyebrow={
        <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-700">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          {events ? `${onSale.length} event${onSale.length === 1 ? '' : 's'} open for booking` : 'Live seat availability'}
        </span>
      }
      firstName={firstName}
      subtitle={
        <>
          Find your next <span className="text-gradient font-bold">live moment</span>: concerts, talks, matches and shows.
        </>
      }
      actions={
        <>
          <button type="button" onClick={onExplore} className={primaryAction}>
            Explore events <ArrowRightIcon className="size-4" />
          </button>
          <Link to="/bookings" className={secondaryAction}>
            <TicketIcon className="size-4" /> My bookings
          </Link>
        </>
      }
      featured={onSale[0] ? <FeaturedEvent event={onSale[0]} onBook={onBook} /> : events && <NoEventOnSale hint="New events are added all the time." />}
      kpis={kpis}
    />
  );
}
