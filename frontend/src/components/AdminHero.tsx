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
  const sold = stats?.seatsSold ?? 0;
  const share = sold + openSeats > 0 ? (sold / (sold + openSeats)) * 100 : 0;
  // One decimal below 10%, so a small but real number never reads as 0%.
  const sellThrough = share < 10 ? Math.round(share * 10) / 10 : Math.round(share);
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  const summary = stats
    ? `${plural(stats.bookingsToday, 'booking')} and ${formatPrice(stats.revenueToday)} taken today.${
        !events ? '' : attention ? ` ${plural(attention, 'event')} ${attention === 1 ? 'is' : 'are'} running low on seats.` : ' Every event is selling smoothly.'
      }`
    : "Today's sales, open seats and the events that need you.";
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
          <span className="relative flex size-2" aria-hidden>
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-violet-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-violet-500" />
          </span>
          Admin · Box office
          <span className="text-violet-300" aria-hidden>|</span>
          <span className="font-medium text-zinc-700">{today}</span>
        </span>
      }
      firstName={firstName}
      headline={<Headline lead="Your box office," accent="at a glance" />}
      subtitle={summary}
      actions={
        <>
          <Link to="/admin?new=1" className={primaryAction}>
            <PlusIcon className="size-5" /> Create event
          </Link>
          <Link to={addSeatsTo} className={secondaryAction}>
            <SeatIcon className="size-5" /> Add seats
            {attention > 0 && (
              <>
                <span className="grid min-w-6 place-items-center rounded-full bg-amber-500 px-1.5 text-xs font-bold text-white" aria-hidden>
                  {attention}
                </span>
                <span className="sr-only">, {plural(attention, 'event')} need seats</span>
              </>
            )}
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
      loading={events === null}
      emptyHint="Create one, or add seats to a sold-out event."
      footer={stats && events ? <SellThrough percent={sellThrough} sold={sold} total={sold + openSeats} /> : null}
    />
  );
}

/** How much of the house is sold for upcoming events, as a labelled meter. */
function SellThrough({ percent, sold, total }: { percent: number; sold: number; total: number }) {
  return (
    <div className="mt-7 max-w-lg">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold text-zinc-800">Sell-through</span>
        <span className="text-zinc-700">
          <span className="text-base font-extrabold text-zinc-950">{percent}%</span> · {count(sold)} of {count(total)} seats sold
        </span>
      </div>
      <div
        role="meter"
        aria-label="Sell-through"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="mt-2 h-2.5 overflow-hidden rounded-full bg-violet-100"
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 transition-[width] duration-700"
          style={{ width: `${Math.max(percent, 2)}%` }}
        />
      </div>
    </div>
  );
}
