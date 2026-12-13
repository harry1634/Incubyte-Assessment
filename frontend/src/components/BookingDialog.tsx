import { useEffect, useState } from 'react';
import { api, ApiError } from '../lib/api';
import { bookability } from '../lib/eventRules';
import { formatDateTime, formatPrice } from '../lib/format';
import type { EventItem, SeatMap } from '../lib/types';
import { SeatPicker } from './SeatPicker';
import { Alert, Button, Modal, Spinner } from './ui';

interface Props {
  event: EventItem;
  /** Called with the ticket count, plus the exact seats when the event has a seat map. */
  onConfirm: (tickets: number, seats?: string[]) => Promise<void>;
  onClose: () => void;
  loadSeatMap?: (eventId: string) => Promise<SeatMap>;
}

/**
 * Booking flow. Events with a seat map let the user pick exact seats; very large
 * (general admission) events keep a ticket stepper. If the seat map cannot be
 * loaded, the stepper is used and the server assigns seats.
 */
export function BookingDialog({ event, onConfirm, onClose, loadSeatMap = api.seatMap }: Props) {
  const [map, setMap] = useState<SeatMap | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    loadSeatMap(event.id)
      .then((m) => live && setMap(m))
      .catch(() => live && setMap({ generalAdmission: true, layout: 'rows', totalSeats: event.seatsAvailable, seatsAvailable: event.seatsAvailable, rows: [], taken: [] }));
    return () => {
      live = false;
    };
  }, [event.id, event.seatsAvailable, loadSeatMap]);

  const seated = map !== null && !map.generalAdmission;

  async function confirm(tickets: number, seats?: string[]) {
    setSubmitting(true);
    setError(null);
    try {
      await (seats ? onConfirm(tickets, seats) : onConfirm(tickets));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
      setSubmitting(false);
      if (err instanceof ApiError && err.code === 'SEAT_TAKEN') {
        // Someone beat us to a seat: show the fresh map and keep only the seats still free.
        const fresh = await loadSeatMap(event.id).catch(() => null);
        if (fresh) {
          setMap(fresh);
          setSelected((s) => s.filter((seat) => !fresh.taken.includes(seat)));
        }
      }
    }
  }

  const toggle = (seat: string) => setSelected((s) => (s.includes(seat) ? s.filter((x) => x !== seat) : [...s, seat]));

  return (
    <Modal title={seated ? 'Choose your seats' : 'Book tickets'} onClose={onClose} wide={seated ? 'xl' : false}>
      <div className="space-y-5">
        <div className="rounded-2xl bg-zinc-50 p-4">
          <p className="font-semibold text-zinc-900">{event.name}</p>
          <p className="mt-0.5 text-sm text-zinc-500">
            {event.venue} · {formatDateTime(event.dateTime)}
          </p>
        </div>

        {map === null ? (
          <div className="flex justify-center py-10 text-violet-600">
            <Spinner className="size-7" />
          </div>
        ) : seated ? (
          <SeatSelection event={event} map={map} selected={selected} onToggle={toggle} error={error} submitting={submitting} onConfirm={() => confirm(selected.length, selected)} />
        ) : (
          <TicketStepper event={event} error={error} submitting={submitting} onConfirm={(n) => confirm(n)} />
        )}
      </div>
    </Modal>
  );
}

function SeatSelection({
  event,
  map,
  selected,
  onToggle,
  error,
  submitting,
  onConfirm,
}: {
  event: EventItem;
  map: SeatMap;
  selected: string[];
  onToggle: (seat: string) => void;
  error: string | null;
  submitting: boolean;
  onConfirm: () => void;
}) {
  const n = selected.length;
  // Show picks in map order, not click order.
  const order = map.rows.flatMap((r) => r.seats);
  const sorted = [...selected].sort((a, b) => order.indexOf(a) - order.indexOf(b));

  return (
    <>
      <SeatPicker map={map} category={event.category} selected={selected} onToggle={onToggle} />

      {/* Stays in view while the map scrolls, so the total and Book button are always reachable. */}
      <div className="sticky -bottom-6 z-10 -mx-6 -mb-6 flex flex-col gap-4 border-t border-zinc-200 bg-white px-6 py-4 sm:-bottom-7 sm:-mx-7 sm:-mb-7 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{n === 0 ? 'Tap seats to select them' : `${n} seat${n === 1 ? '' : 's'} · ${n} × ${formatPrice(event.ticketPrice)}`}</p>
          {n > 0 && <p className="mt-0.5 truncate font-bold text-violet-700">{sorted.join(', ')}</p>}
        </div>
        <div className="flex items-center gap-4">
          <span data-testid="booking-total" className="text-2xl font-extrabold text-zinc-900">
            {formatPrice(event.ticketPrice * n)}
          </span>
          <Button onClick={onConfirm} loading={submitting} disabled={n === 0} className="px-6 py-3">
            {n === 0 ? 'Select seats' : `Book ${n} seat${n === 1 ? '' : 's'}`}
          </Button>
        </div>
      </div>

      {error && <Alert>{error}</Alert>}
    </>
  );
}

function TicketStepper({
  event,
  error,
  submitting,
  onConfirm,
}: {
  event: EventItem;
  error: string | null;
  submitting: boolean;
  onConfirm: (tickets: number) => void;
}) {
  const { maxTickets } = bookability(event);
  const [tickets, setTickets] = useState(1);
  const clamp = (n: number) => Math.max(1, Math.min(maxTickets, Math.floor(n) || 1));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onConfirm(tickets);
      }}
      className="space-y-5"
    >
      <div>
        <label htmlFor="ticket-count" className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Number of tickets
        </label>
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Remove a ticket"
            disabled={tickets <= 1}
            onClick={() => setTickets((t) => clamp(t - 1))}
            className="grid size-11 place-items-center rounded-xl bg-zinc-50 text-xl text-zinc-900 ring-1 ring-zinc-200 hover:bg-zinc-100 disabled:opacity-30"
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
            className="h-11 w-20 rounded-xl border border-zinc-200 bg-white text-center text-lg font-bold text-zinc-900 [appearance:textfield] focus:border-violet-500 focus:outline-none [&::-webkit-inner-spin-button]:appearance-none"
          />
          <button
            type="button"
            aria-label="Add a ticket"
            disabled={tickets >= maxTickets}
            onClick={() => setTickets((t) => clamp(t + 1))}
            className="grid size-11 place-items-center rounded-xl bg-zinc-50 text-xl text-zinc-900 ring-1 ring-zinc-200 hover:bg-zinc-100 disabled:opacity-30"
          >
            +
          </button>
          <span className="text-xs text-zinc-500">
            {maxTickets.toLocaleString('en-IN')} {maxTickets === 1 ? 'seat' : 'seats'} left · general admission
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-zinc-200 pt-4">
        <span className="text-sm text-zinc-500">
          {tickets} × {formatPrice(event.ticketPrice)}
        </span>
        <span data-testid="booking-total" className="text-2xl font-extrabold text-zinc-900">
          {formatPrice(event.ticketPrice * tickets)}
        </span>
      </div>

      {error && <Alert>{error}</Alert>}

      <Button type="submit" loading={submitting} className="w-full py-3">
        Confirm booking
      </Button>
    </form>
  );
}
