import { Link, useNavigate } from 'react-router-dom';
import { accentImages, count, plural, primaryAction, secondaryAction } from '../lib/dashboard';
import { bookability, LOW_STOCK_THRESHOLD } from '../lib/eventRules';
import { formatPrice } from '../lib/format';
import type { AdminStats, EventItem } from '../lib/types';
import { DashboardHero, FloatingChip, Headline, type Kpi } from './DashboardHero';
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
  const navigate = useNavigate();
  const list = events ?? [];
  const soldOut = list.filter((e) => e.seatsAvailable === 0).length;
  const sellingFast = list.filter((e) => e.seatsAvailable > 0 && e.seatsAvailable <= LOW_STOCK_THRESHOLD).length;
  const attention = soldOut + sellingFast;
  const openSeats = list.reduce((n, e) => n + e.seatsAvailable, 0);
  const nextUp = list.find((e) => bookability(e).canBook);
  const addSeatsTo = soldOut ? '/admin?status=sold-out' : sellingFast ? '/admin?status=selling-fast' : '/admin';
  const value = (pick: (s: AdminStats) => string) => (stats ? pick(stats) : stats === null ? '—' : undefined);

  const kpis: Kpi[] = [
    { icon: TicketIcon, tone: 'bg-violet-100 text-violet-700', label: 'Bookings today', value: value((s) => count(s.bookingsToday)), hint: stats ? plural(stats.ticketsToday, 'ticket') : 'Confirmed bookings' },
    { icon: WalletIcon, tone: 'bg-emerald-50 text-emerald-700', label: 'Revenue today', value: value((s) => formatPrice(s.revenueToday)), hint: stats ? `${formatPrice(stats.revenue)} all time` : 'Confirmed bookings' },
    { icon: SeatIcon, tone: 'bg-sky-50 text-sky-700', label: 'Seats sold', value: value((s) => count(s.seatsSold)), hint: 'For upcoming events' },
    { icon: CalendarIcon, tone: 'bg-indigo-100 text-indigo-700', label: 'Open seats', value: events ? count(openSeats) : undefined, hint: `Across ${plural(list.length, 'event')}` },
    { icon: BoltIcon, tone: 'bg-amber-50 text-amber-700', label: 'Need attention', value: events ? count(attention) : undefined, hint: `${soldOut} sold out · ${sellingFast} selling fast` },
  ];

  const chip = attention ? (
    <FloatingChip
      icon={BoltIcon}
      tone="bg-amber-100 text-amber-600"
      title="Needs attention"
      text={`${plural(attention, 'event')} low on seats`}
      onClick={() => navigate(addSeatsTo)}
    />
  ) : stats ? (
    <FloatingChip icon={WalletIcon} tone="bg-emerald-100 text-emerald-600" title="Earned all time" text={formatPrice(stats.revenue)} />
  ) : null;

  return (
    <DashboardHero
      eyebrow={
        <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3.5 py-1.5 text-sm font-semibold text-violet-700 shadow-sm backdrop-blur">
          <span className="size-2 rounded-full bg-violet-500" aria-hidden />
          Admin · Box office
        </span>
      }
      firstName={firstName}
      headline={<Headline lead="Your box office," accent="at a glance" />}
      subtitle="Today's sales, open seats and the events that need you."
      actions={
        <>
          <Link to="/admin?new=1" className={primaryAction}>
            <PlusIcon className="size-5" /> Create event
          </Link>
          <Link to={addSeatsTo} className={secondaryAction}>
            <SeatIcon className="size-5" /> Add seats
          </Link>
          <button type="button" onClick={onExplore} className={secondaryAction}>
            <TicketIcon className="size-5" /> Book tickets
          </button>
        </>
      }
      kpis={kpis}
      featured={nextUp}
      accents={accentImages(list, nextUp)}
      chip={chip}
      onBook={onBook}
      emptyHint="Create one, or add seats to a sold-out event."
    />
  );
}
