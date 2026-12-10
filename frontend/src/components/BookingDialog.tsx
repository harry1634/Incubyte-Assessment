import { useState } from 'react';
import { bookability } from '../lib/eventRules';
import { formatDateTime, formatPrice } from '../lib/format';
import type { EventItem } from '../lib/types';
import { Alert, Button, Modal } from './ui';

interface Props {
  event: EventItem;
  onConfirm: (tickets: number) => Promise<void>;
  onClose: () => void;
}

/** Lets the user pick a ticket count (1..seats available) and see the total before confirming. */
export function BookingDialog({ event, onConfirm, onClose }: Props) {
  const { maxTickets } = bookability(event);
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clamp = (n: number) => Math.max(1, Math.min(maxTickets, Math.floor(n) || 1));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onConfirm(tickets);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
      setSubmitting(false);
    }
  }

  return (
    <Modal title="Book tickets" onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <div className="rounded-2xl bg-white/5 p-4">
          <p className="font-semibold text-white">{event.name}</p>
          <p className="mt-0.5 text-sm text-slate-400">{event.venue}</p>
          <p className="text-sm text-slate-400">{formatDateTime(event.dateTime)}</p>
        </div>

        <div>
          <label htmlFor="ticket-count" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Number of tickets
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Remove a ticket"
              disabled={tickets <= 1}
              onClick={() => setTickets((t) => clamp(t - 1))}
              className="grid size-11 place-items-center rounded-xl bg-white/5 text-xl text-white ring-1 ring-white/10 hover:bg-white/10 disabled:opacity-30"
            >
              −
            </button>
            <input
              id="ticket-count"
              type="number"
              min={1}
              max={maxTickets}
              value={tickets}
              onChange={(e) => setTickets(clamp(Number(e.target.value)))}
              className="h-11 w-20 rounded-xl border border-white/10 bg-ink-900 text-center text-lg font-bold text-white [appearance:textfield] focus:border-violet-400 focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <button
              type="button"
              aria-label="Add a ticket"
              disabled={tickets >= maxTickets}
              onClick={() => setTickets((t) => clamp(t + 1))}
              className="grid size-11 place-items-center rounded-xl bg-white/5 text-xl text-white ring-1 ring-white/10 hover:bg-white/10 disabled:opacity-30"
            >
              +
            </button>
            <span className="text-xs text-slate-500">max {maxTickets}</span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-4">
          <span className="text-sm text-slate-400">
            {tickets} × {formatPrice(event.ticketPrice)}
          </span>
          <span data-testid="booking-total" className="text-2xl font-extrabold text-white">
            {formatPrice(event.ticketPrice * tickets)}
          </span>
        </div>

        {error && <Alert>{error}</Alert>}

        <Button type="submit" loading={submitting} className="w-full py-3">
          Confirm booking
        </Button>
      </form>
    </Modal>
  );
}
