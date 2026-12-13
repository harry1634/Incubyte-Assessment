import { Link } from 'react-router-dom';
import { bookability, LOW_STOCK_THRESHOLD } from '../lib/eventRules';
import { formatPrice } from '../lib/format';
import type { AdminStats, EventItem } from '../lib/types';
import { count, plural, primaryAction, secondaryAction } from '../lib/dashboard';
import { DashboardHero, FeaturedEvent, NoEventOnSale, type Kpi } from './DashboardHero';
import { BoltIcon, CalendarIcon, PlusIcon, SeatIcon, TicketIcon, WalletIcon } from './icons';

/**
 * The dashboard header for admins: box-office numbers and shortcuts.
 * `stats` is undefined while loading and null if it could not be loaded.
 */
export function AdminHero({
  firstName,
  events,
  stats,
  onBook,
  onExplore,
}: {
  firstName?: string;
  events: EventItem[] | null;
  stats: AdminStats | null | undefined;
  onBook: (event: EventItem) => void;
  onExplore: () => void;
}) {
  const list = events ?? [];
  const soldOut = list.filter((e) => e.seatsAvailable === 0).length;
  const sellingFast = list.filter((e) => e.seatsAvailable > 0 && e.seatsAvailable <= LOW_STOCK_THRESHOLD).length;
  const openSeats = list.reduce((n, e) => n + e.seatsAvailable, 0);
  const nextUp = list.find((e) => bookability(e).canBook);
  const addSeatsTo = soldOut ? '/admin?status=sold-out' : sellingFast ? '/admin?status=selling-fast' : '/admin';
  const value = (pick: (s: AdminStats) => string) => (stats ? pick(stats) : stats === null ? '—' : undefined);

  const kpis: Kpi[] = [
    { icon: TicketIcon, tone: 'bg-violet-100 text-violet-700', label: 'Bookings today', value: value((s) => count(s.bookingsToday)), hint: stats ? plural(stats.ticketsToday, 'ticket') : 'Confirmed bookings' },
    { icon: WalletIcon, tone: 'bg-emerald-50 text-emerald-700', label: 'Revenue today', value: value((s) => formatPrice(s.revenueToday)), hint: stats ? `${formatPrice(stats.revenue)} all time` : 'Confirmed bookings' },
    { icon: SeatIcon, tone: 'bg-sky-50 text-sky-700', label: 'Seats sold', value: value((s) => count(s.seatsSold)), hint: 'For upcoming events' },
    { icon: CalendarIcon, tone: 'bg-indigo-100 text-indigo-700', label: 'Open seats', value: events ? count(openSeats) : undefined, hint: `Across ${plural(list.length, 'event')}` },
    { icon: BoltIcon, tone: 'bg-amber-50 text-amber-700', label: 'Need attention', value: events ? count(soldOut + sellingFast) : undefined, hint: `${soldOut} sold out · ${sellingFast} selling fast` },
  ];

  return (
    <DashboardHero
      eyebrow={
        <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-700">
          Admin · Box office
        </span>
      }
      firstName={firstName}
      subtitle="Here is how ticket sales are going today."
      actions={
        <>
          <Link to="/admin?new=1" className={primaryAction}>
            <PlusIcon className="size-4" /> Create event
          </Link>
          <Link to={addSeatsTo} className={secondaryAction}>
            <SeatIcon className="size-4" /> Add seats
          </Link>
          <button type="button" onClick={onExplore} className={secondaryAction}>
            <TicketIcon className="size-4" /> Book tickets
          </button>
        </>
      }
      featured={nextUp ? <FeaturedEvent event={nextUp} onBook={onBook} /> : events && <NoEventOnSale hint="Create one, or add seats to a sold-out event." />}
      kpis={kpis}
    />
  );
}
