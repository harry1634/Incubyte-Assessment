import { canCancel, hasStarted } from '../lib/eventRules';
import { formatDateTime, formatPrice } from '../lib/format';
import type { Booking } from '../lib/types';
import { CategoryBadge, categoryStyles } from './ui';

export function BookingCard({ booking, onCancel }: { booking: Booking; onCancel: (b: Booking) => void }) {
  const { event } = booking;
  const cancelled = booking.status === 'CANCELLED';
  const started = hasStarted(event);

  return (
    <article
      className={`flex animate-fade-up flex-col gap-4 overflow-hidden rounded-3xl border border-white/10 bg-ink-800/80 p-5 sm:flex-row sm:items-center ${cancelled ? 'opacity-60' : ''}`}
    >
      <div className={`hidden h-16 w-1.5 shrink-0 rounded-full bg-gradient-to-b sm:block ${categoryStyles[event.category].glow}`} aria-hidden />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category={event.category} />
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${
              cancelled ? 'bg-slate-500/10 text-slate-400 ring-slate-500/30' : 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/30'
            }`}
          >
            {cancelled ? 'Cancelled' : 'Confirmed'}
          </span>
        </div>
        <h3 className={`mt-2 truncate text-lg font-bold text-white ${cancelled ? 'line-through decoration-slate-500' : ''}`}>{event.name}</h3>
        <p className="text-sm text-slate-400">
          {formatDateTime(event.dateTime)} · {event.venue}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Booked {formatDateTime(booking.bookedAt)}
          {booking.cancelledAt && ` · Cancelled ${formatDateTime(booking.cancelledAt)}`}
        </p>
      </div>

      <div className="flex items-center justify-between gap-6 sm:justify-end">
        <div className="text-right">
          <p className="text-xl font-extrabold text-white">{formatPrice(booking.totalPrice)}</p>
          <p className="text-xs text-slate-500">
            {booking.tickets} ticket{booking.tickets === 1 ? '' : 's'}
          </p>
        </div>
        {canCancel(booking) ? (
          <button
            onClick={() => onCancel(booking)}
            aria-label={`Cancel booking for ${event.name}`}
            className="rounded-xl px-3.5 py-2 text-sm font-semibold text-rose-300 ring-1 ring-rose-500/30 transition hover:bg-rose-500/10"
          >
            Cancel
          </button>
        ) : (
          !cancelled && started && <span className="text-xs text-slate-500">Event has started</span>
        )}
      </div>
    </article>
  );
}
