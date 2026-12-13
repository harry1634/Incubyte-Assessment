import { eventImage } from '../lib/eventImages';
import { bookability, LOW_STOCK_THRESHOLD } from '../lib/eventRules';
import { dateParts, formatPrice } from '../lib/format';
import type { EventItem } from '../lib/types';
import { ArrowRightIcon, CalendarIcon, MapPinIcon } from './icons';
import { CategoryBadge } from './ui';

/** Compact horizontal cards for the three events most worth a look right now. */
export function TrendingEvents({
  events,
  onBook,
  onViewAll,
}: {
  events: EventItem[] | null;
  onBook: (event: EventItem) => void;
  onViewAll: () => void;
}) {
  const trending = (events ?? []).filter((e) => bookability(e).canBook).slice(0, 3);
  if (events && trending.length === 0) return null;
  return (
    <section aria-labelledby="trending-heading">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 id="trending-heading" className="text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
          <span aria-hidden>🔥</span> Trending events
        </h2>
        <button onClick={onViewAll} className="inline-flex items-center gap-1.5 text-sm font-bold text-violet-700 hover:text-violet-800">
          View all <ArrowRightIcon className="size-4" />
        </button>
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {events
          ? trending.map((e) => <TrendingCard key={e.id} event={e} onBook={onBook} />)
          : Array.from({ length: 3 }, (_, i) => <div key={i} className="h-44 animate-pulse rounded-3xl bg-zinc-100" />)}
      </div>
    </section>
  );
}

function TrendingCard({ event, onBook }: { event: EventItem; onBook: (event: EventItem) => void }) {
  const { day, month, time, weekday } = dateParts(event.dateTime);
  const low = event.seatsAvailable <= LOW_STOCK_THRESHOLD;
  return (
    <article className="flex gap-4 rounded-3xl bg-white p-3 shadow-sm ring-1 ring-zinc-200/70 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-violet-900/10">
      <img src={eventImage(event)} alt="" className="h-40 w-32 shrink-0 rounded-2xl object-cover sm:w-36" />
      <div className="flex min-w-0 flex-1 flex-col py-1 pr-1">
        <div>
          <CategoryBadge category={event.category} />
        </div>
        <h3 className="mt-2 truncate text-lg font-extrabold text-zinc-900">{event.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-zinc-500">
          <MapPinIcon className="size-4 shrink-0" />
          <span className="truncate">{event.venue}</span>
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-500">
          <CalendarIcon className="size-4 shrink-0" />
          {month.charAt(0) + month.slice(1).toLowerCase()} {day}, {weekday} · {time}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <p className="text-xl font-extrabold text-zinc-900">{formatPrice(event.ticketPrice)}</p>
            <p className={`flex items-center gap-1.5 text-xs font-semibold ${low ? 'text-rose-600' : 'text-emerald-600'}`}>
              <span className={`size-1.5 rounded-full ${low ? 'bg-rose-500' : 'bg-emerald-500'}`} />
              {low ? `Almost sold out · ${event.seatsAvailable} left` : `${event.seatsAvailable.toLocaleString('en-IN')} seats available`}
            </p>
          </div>
          <button
            onClick={() => onBook(event)}
            aria-label={`Book ${event.name}`}
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-600 text-white shadow-md shadow-violet-600/30 transition hover:bg-violet-700"
          >
            <ArrowRightIcon className="size-5" />
          </button>
        </div>
      </div>
    </article>
  );
}
