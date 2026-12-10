import { eventImage } from '../lib/eventImages';
import { canCancel, hasStarted } from '../lib/eventRules';
import { formatDateTime, formatPrice } from '../lib/format';
import type { Booking } from '../lib/types';
import { ClockIcon, MapPinIcon } from './icons';
import { CategoryBadge } from './ui';

export function BookingCard({ booking, onCancel }: { booking: Booking; onCancel: (b: Booking) => void }) {
  const { event } = booking;
  const cancelled = booking.status === 'CANCELLED';
  const started = hasStarted(event);

  return (
    <article className="flex animate-fade-up flex-col gap-5 rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-sm shadow-zinc-900/5 sm:flex-row sm:items-center sm:p-5">
      <img
        src={eventImage(event)}
        alt=""
        className={`h-36 w-full shrink-0 rounded-2xl object-cover sm:size-24 ${cancelled || started ? 'grayscale' : ''}`}
      />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category={event.category} />
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold ${
              cancelled ? 'bg-zinc-100 text-zinc-600' : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            <span className="size-1.5 rounded-full bg-current" />
            {cancelled ? 'Cancelled' : 'Confirmed'}
          </span>
        </div>
        <h3 className={`mt-2 truncate text-lg font-extrabold tracking-tight text-zinc-900 ${cancelled ? 'text-zinc-500 line-through decoration-zinc-400' : ''}`}>
          {event.name}
        </h3>
        <div className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm text-zinc-600">
          <span className="flex items-center gap-1.5">
            <ClockIcon className="size-4 text-zinc-400" />
            {formatDateTime(event.dateTime)}
          </span>
          <span className="flex min-w-0 items-center gap-1.5">
            <MapPinIcon className="size-4 shrink-0 text-zinc-400" />
            <span className="truncate">{event.venue}</span>
          </span>
        </div>
        <p className="mt-1.5 text-xs text-zinc-400">
          Booked {formatDateTime(booking.bookedAt)}
          {booking.cancelledAt && ` · Cancelled ${formatDateTime(booking.cancelledAt)}`}
        </p>
      </div>

      <div className="flex items-center justify-between gap-6 border-t border-zinc-100 pt-4 sm:justify-end sm:border-0 sm:pt-0">
        <div className="sm:text-right">
          <p className="text-xl font-extrabold text-zinc-900">{formatPrice(booking.totalPrice)}</p>
          <p className="text-xs text-zinc-500">
            {booking.tickets} ticket{booking.tickets === 1 ? '' : 's'}
          </p>
        </div>
        {canCancel(booking) ? (
          <button
            onClick={() => onCancel(booking)}
            aria-label={`Cancel booking for ${event.name}`}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-50"
          >
            Cancel
          </button>
        ) : (
          !cancelled && started && <span className="text-xs font-medium text-zinc-500">Event has started</span>
        )}
      </div>
    </article>
  );
}
