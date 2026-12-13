import { countdown } from '../lib/countdown';
import { eventImage } from '../lib/eventImages';
import { canCancel, hasStarted } from '../lib/eventRules';
import { dateParts, formatDateTime, formatPrice } from '../lib/format';
import type { Booking } from '../lib/types';
import { ClockIcon, MapPinIcon, SeatIcon } from './icons';
import { CategoryBadge } from './ui';

/** A booking drawn as a tear-off ticket: event on the left, a perforation, then the stub with the price. */
export function BookingCard({ booking, onCancel }: { booking: Booking; onCancel: (b: Booking) => void }) {
  const { event } = booking;
  const cancelled = booking.status === 'CANCELLED';
  const started = hasStarted(event);
  const faded = cancelled || started;
  const { day, month, time } = dateParts(event.dateTime);
  const ref = booking.id.slice(-6).toUpperCase();

  return (
    <article className="group relative flex animate-fade-up flex-col overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-sm shadow-zinc-900/5 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-violet-900/10 sm:flex-row">
      {/* Photo with the date */}
      <div className="relative h-40 shrink-0 sm:h-auto sm:w-40">
        <img src={eventImage(event)} alt="" className={`absolute inset-0 size-full object-cover ${faded ? 'grayscale' : ''}`} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" aria-hidden />
        <div className="absolute bottom-3 left-3 leading-none text-white">
          <span className="block text-xs font-bold tracking-widest text-amber-300">{month}</span>
          <span className="block text-3xl font-extrabold">{day}</span>
        </div>
        {!faded && (
          <span className="absolute left-3 top-3 rounded-full bg-[#fff]/90 px-2.5 py-1 text-[11px] font-bold text-[#5b21b6] shadow-sm backdrop-blur">
            {countdown(event.dateTime)}
          </span>
        )}
      </div>

      {/* Details */}
      <div className="min-w-0 flex-1 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category={event.category} />
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${
              cancelled ? 'bg-zinc-100 text-zinc-600 ring-zinc-200' : 'bg-emerald-50 text-emerald-700 ring-emerald-200'
            }`}
          >
            <span className="size-1.5 rounded-full bg-current" />
            {cancelled ? 'Cancelled' : 'Confirmed'}
          </span>
        </div>
        <h3 className={`mt-2 truncate text-lg font-extrabold tracking-tight ${cancelled ? 'text-zinc-500 line-through decoration-zinc-400' : 'text-zinc-900'}`}>
          {event.name}
        </h3>
        <div className="mt-1.5 space-y-1 text-sm text-zinc-600">
          <p className="flex items-center gap-1.5">
            <ClockIcon className="size-4 shrink-0 text-zinc-400" />
            {time} · {formatDateTime(event.dateTime).split(',').slice(0, 2).join(',')}
          </p>
          <p className="flex min-w-0 items-center gap-1.5">
            <MapPinIcon className="size-4 shrink-0 text-zinc-400" />
            <span className="truncate">{event.venue}</span>
          </p>
          {booking.seats.length > 0 && (
            <p className="flex min-w-0 items-center gap-1.5">
              <SeatIcon className="size-4 shrink-0 text-zinc-400" />
              <span className="truncate">
                Seat{booking.seats.length === 1 ? '' : 's'} <strong className="font-bold text-violet-700">{booking.seats.join(', ')}</strong>
              </span>
            </p>
          )}
        </div>
        <p className="mt-2 text-xs text-zinc-400">
          Booked {formatDateTime(booking.bookedAt)}
          {booking.cancelledAt && ` · Cancelled ${formatDateTime(booking.cancelledAt)}`}
        </p>
      </div>

      {/* Perforation with notches */}
      <div className="relative mx-5 border-t-2 border-dashed border-zinc-200 sm:mx-0 sm:my-5 sm:border-l-2 sm:border-t-0" aria-hidden>
        <span className="absolute -left-8 -top-3 size-6 rounded-full border border-zinc-200/80 bg-zinc-50 sm:-left-3 sm:-top-8" />
        <span className="absolute -right-8 -top-3 size-6 rounded-full border border-zinc-200/80 bg-zinc-50 sm:-bottom-8 sm:-left-3 sm:right-auto sm:top-auto" />
      </div>

      {/* Stub */}
      <div className="flex shrink-0 items-center justify-between gap-4 p-5 sm:w-44 sm:flex-col sm:items-stretch sm:justify-center sm:text-center">
        <div>
          <p className="font-mono text-[11px] font-semibold tracking-wider text-zinc-400">#{ref}</p>
          <p className={`mt-0.5 text-2xl font-extrabold ${cancelled ? 'text-zinc-400' : 'text-zinc-900'}`}>{formatPrice(booking.totalPrice)}</p>
          <p className="text-xs font-medium text-zinc-500">
            {booking.tickets} ticket{booking.tickets === 1 ? '' : 's'} · {formatPrice(booking.totalPrice / booking.tickets)} each
          </p>
        </div>
        {canCancel(booking) ? (
          <button
            onClick={() => onCancel(booking)}
            aria-label={`Cancel booking for ${event.name}`}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-rose-600 ring-1 ring-rose-200 transition hover:bg-rose-600 hover:text-white hover:ring-rose-600 sm:mt-3"
          >
            Cancel
          </button>
        ) : (
          !cancelled && started && <span className="text-xs font-medium text-zinc-500 sm:mt-3">Event has started</span>
        )}
      </div>
    </article>
  );
}
