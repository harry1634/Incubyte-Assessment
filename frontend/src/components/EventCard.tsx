import { bookability, LOW_STOCK_THRESHOLD } from '../lib/eventRules';
import { dateParts, formatPrice } from '../lib/format';
import type { EventItem } from '../lib/types';
import { ClockIcon, MapPinIcon } from './icons';
import { Button, CategoryBadge, categoryStyles } from './ui';

const unavailableLabel = { SOLD_OUT: 'Sold out', STARTED: 'Already started' } as const;

/** An event rendered as a ticket: a dated stub on the left, details and the Book action on the right. */
export function EventCard({ event, onBook }: { event: EventItem; onBook: (event: EventItem) => void }) {
  const { canBook, reason } = bookability(event);
  const { day, month, weekday, time } = dateParts(event.dateTime);
  const lowStock = canBook && event.seatsAvailable <= LOW_STOCK_THRESHOLD;
  const style = categoryStyles[event.category];

  return (
    <article className="group flex animate-fade-up overflow-hidden rounded-3xl border border-white/10 bg-ink-800/80 shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:border-white/20">
      <div className={`flex w-20 shrink-0 flex-col items-center justify-center bg-gradient-to-b ${style.stub} px-2 py-5 sm:w-24`}>
        <span className={`text-[11px] font-bold tracking-[0.2em] ${style.accent}`}>{month}</span>
        <span className="mt-0.5 text-3xl font-extrabold leading-none text-white sm:text-4xl">{day}</span>
        <span className="mt-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">{weekday}</span>
      </div>

      <div className="ticket-notch flex min-w-0 flex-1 flex-col border-l-2 border-dashed border-white/10 p-5">
        <div className="flex items-center justify-between gap-2">
          <CategoryBadge category={event.category} />
          <span className="font-mono text-[11px] text-zinc-500">{event.code}</span>
        </div>

        <h3 className="mt-3 line-clamp-2 text-lg font-bold leading-snug text-white">{event.name}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-400">
          <span className="flex min-w-0 items-center gap-1.5">
            <MapPinIcon className="size-4 shrink-0 text-zinc-500" />
            <span className="truncate">{event.venue}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <ClockIcon className="size-4 shrink-0 text-zinc-500" />
            {time}
          </span>
        </div>
        {event.description && <p className="mt-3 line-clamp-2 text-sm text-zinc-400">{event.description}</p>}

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="text-xl font-extrabold text-white">{formatPrice(event.ticketPrice)}</p>
            <p className={`text-xs ${lowStock ? 'font-semibold text-amber-300' : 'text-zinc-500'}`}>
              {!canBook
                ? reason === 'SOLD_OUT'
                  ? 'No seats left'
                  : 'Booking closed'
                : lowStock
                  ? `Only ${event.seatsAvailable} left!`
                  : `${event.seatsAvailable} seats available`}
            </p>
          </div>
          <Button onClick={() => onBook(event)} disabled={!canBook} variant={canBook ? 'primary' : 'secondary'}>
            {canBook ? 'Book tickets' : unavailableLabel[reason!]}
          </Button>
        </div>
      </div>
    </article>
  );
}
