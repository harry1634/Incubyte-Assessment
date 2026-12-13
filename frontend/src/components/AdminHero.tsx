import type { ComponentType, SVGProps } from 'react';
import { Link } from 'react-router-dom';
import { eventImage } from '../lib/eventImages';
import { bookability, LOW_STOCK_THRESHOLD } from '../lib/eventRules';
import { dateParts, formatPrice } from '../lib/format';
import type { AdminStats, EventItem } from '../lib/types';
import { BoltIcon, CalendarIcon, MapPinIcon, PlusIcon, SeatIcon, TicketIcon, WalletIcon } from './icons';
import { Button, CategoryBadge } from './ui';

const greeting = (hour = new Date().getHours()) => (hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');
const count = (n: number) => n.toLocaleString('en-IN');
const plural = (n: number, word: string) => `${count(n)} ${word}${n === 1 ? '' : 's'}`;

/**
 * The dashboard hero for admins: a compact box-office strip instead of the
 * consumer pitch, so the work surface and the event list sit above the fold.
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
    <section className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden bg-gradient-to-b from-white to-zinc-50">
      <div className="pointer-events-none absolute -right-40 -top-48 size-[36rem] rounded-full bg-violet-200/40 blur-3xl" aria-hidden />

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-700">
              Admin · Box office
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl">
              {greeting()}
              {firstName ? `, ${firstName}` : ''}
            </h1>
            <p className="mt-1.5 text-base text-zinc-700">Here is how ticket sales are going today.</p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                to="/admin?new=1"
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-violet-600/25 transition hover:bg-violet-700"
              >
                <PlusIcon className="size-4" /> Create event
              </Link>
              <Link to={addSeatsTo} className={secondary}>
                <SeatIcon className="size-4" /> Add seats
              </Link>
              <button type="button" onClick={onExplore} className={secondary}>
                <TicketIcon className="size-4" /> Book tickets
              </button>
            </div>
          </div>

          {nextUp ? <FeaturedEvent event={nextUp} onBook={onBook} /> : events && <NoEventOnSale />}
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 [&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1">
          {kpis.map((k) => (
            <KpiTile key={k.label} {...k} />
          ))}
        </dl>
      </div>
    </section>
  );
}

const secondary =
  'inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-800 ring-1 ring-zinc-300 transition hover:bg-violet-50 hover:ring-violet-300';

type Kpi = {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  tone: string;
  label: string;
  /** undefined while loading. */
  value?: string;
  hint: string;
};

function KpiTile({ icon: Icon, tone, label, value, hint }: Kpi) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-zinc-200/80 sm:p-4">
      <span className={`hidden size-10 shrink-0 place-items-center rounded-xl sm:grid ${tone}`} aria-hidden>
        <Icon className="size-5" />
      </span>
      {/* Label first in the DOM for screen readers; the value is shown on top. */}
      <div className="flex min-w-0 flex-col">
        <dt className="order-2 text-sm font-medium text-zinc-700">{label}</dt>
        <dd className="order-1 text-2xl font-extrabold tracking-tight text-zinc-950">
          {value ?? <span className="my-1 block h-6 w-16 animate-pulse rounded bg-zinc-100" />}
        </dd>
        <dd className="order-3 truncate text-xs text-zinc-600">{hint}</dd>
      </div>
    </div>
  );
}

/** The next event on sale, with its own category's photo. */
function FeaturedEvent({ event, onBook }: { event: EventItem; onBook: (event: EventItem) => void }) {
  const { day, month, time, weekday } = dateParts(event.dateTime);
  return (
    <article className="flex animate-pop gap-4 rounded-3xl bg-white p-3 shadow-lg shadow-violet-900/10 ring-1 ring-zinc-200/80">
      <img src={eventImage(event)} alt={event.name} className="h-32 w-28 shrink-0 rounded-2xl object-cover" />
      <div className="flex min-w-0 flex-1 flex-col py-1 pr-1">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-violet-700">Next up</span>
          <CategoryBadge category={event.category} />
        </div>
        <h2 className="mt-1.5 truncate text-lg font-extrabold text-zinc-950">{event.name}</h2>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-[15px] text-zinc-700">
          <MapPinIcon className="size-4 shrink-0" />
          <span className="truncate">{event.venue}</span>
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <p className="text-sm font-semibold text-zinc-700">
            {weekday}, {month.charAt(0) + month.slice(1).toLowerCase()} {day} · {time}
          </p>
          <Button onClick={() => onBook(event)} className="shrink-0 px-4 py-2 text-sm">
            Book now
          </Button>
        </div>
      </div>
    </article>
  );
}

function NoEventOnSale() {
  return (
    <div className="rounded-3xl border-2 border-dashed border-zinc-300 p-6 text-center">
      <p className="font-bold text-zinc-900">No events on sale right now</p>
      <p className="mt-1 text-sm text-zinc-700">Create one, or add seats to a sold-out event.</p>
    </div>
  );
}
