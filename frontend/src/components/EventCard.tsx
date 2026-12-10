import { eventImage } from '../lib/eventImages';
import { bookability, LOW_STOCK_THRESHOLD } from '../lib/eventRules';
import { dateParts, formatPrice } from '../lib/format';
import type { EventItem } from '../lib/types';
import { ArrowRightIcon, ClockIcon, MapPinIcon } from './icons';
import { Button, CategoryBadge } from './ui';

const unavailableLabel = { SOLD_OUT: 'Sold out', STARTED: 'Already started' } as const;

function StatusPill({ event }: { event: EventItem }) {
  const { canBook, reason } = bookability(event);
  const [tone, text] = !canBook
    ? reason === 'SOLD_OUT'
      ? ['bg-rose-50 text-rose-700', 'Sold out']
      : ['bg-zinc-100 text-zinc-600', 'Started']
    : event.seatsAvailable <= LOW_STOCK_THRESHOLD
      ? ['bg-amber-50 text-amber-700', 'Selling fast']
      : ['bg-emerald-50 text-emerald-700', 'Seats available'];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${tone}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {text}
    </span>
  );
}

/** An event as a ticket: photo stub with the date on the left, details and the Book action on the right. */
export function EventCard({ event, onBook }: { event: EventItem; onBook: (event: EventItem) => void }) {
  const { canBook, reason } = bookability(event);
  const { day, month, weekday, time } = dateParts(event.dateTime);
  const lowStock = canBook && event.seatsAvailable <= LOW_STOCK_THRESHOLD;

  return (
    <article className="group flex animate-fade-up flex-col overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-sm shadow-zinc-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-900/10 sm:flex-row">
      <div className="relative h-44 shrink-0 overflow-hidden sm:h-auto sm:w-48">
        <img
          src={eventImage(event)}
          alt=""
          loading="lazy"
          className={`absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105 ${canBook ? '' : 'grayscale-[60%]'}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
        <div className="absolute bottom-4 left-4 text-white">
          <span className="block text-xs font-bold tracking-[0.2em] text-amber-300">{month}</span>
          <span className="block text-4xl font-extrabold leading-none">{day}</span>
          <span className="mt-1 block text-xs font-semibold uppercase tracking-wider text-white/80">{weekday}</span>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <CategoryBadge category={event.category} />
          <StatusPill event={event} />
        </div>

        <h3 className="mt-3 line-clamp-2 text-xl font-extrabold leading-snug tracking-tight text-zinc-900">{event.name}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-zinc-600">
          <span className="flex min-w-0 items-center gap-1.5">
            <MapPinIcon className="size-4 shrink-0 text-zinc-400" />
            <span className="truncate">{event.venue}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <ClockIcon className="size-4 shrink-0 text-zinc-400" />
            {time}
          </span>
        </div>
        {event.description && <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-zinc-500">{event.description}</p>}

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-2xl font-extrabold tracking-tight text-zinc-900">{formatPrice(event.ticketPrice)}</p>
            <p className={`text-xs ${lowStock ? 'font-semibold text-amber-700' : 'text-zinc-500'}`}>
              {!canBook
                ? reason === 'SOLD_OUT'
                  ? 'No seats left'
                  : 'Booking closed'
                : lowStock
                  ? `Only ${event.seatsAvailable} left!`
                  : `per ticket · ${event.seatsAvailable} seats left`}
            </p>
          </div>
          <Button onClick={() => onBook(event)} disabled={!canBook} className="px-5 py-3">
            {canBook ? (
              <>
                Book tickets <ArrowRightIcon className="size-4" />
              </>
            ) : (
              unavailableLabel[reason!]
            )}
          </Button>
        </div>
      </div>
    </article>
  );
}
