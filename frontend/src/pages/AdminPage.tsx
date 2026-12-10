import { useCallback, useEffect, useMemo, useState } from 'react';
import { AddSeatsDialog } from '../components/AddSeatsDialog';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EventFormDialog } from '../components/EventFormDialog';
import { useToast } from '../components/Toast';
import { Alert, Button, CategoryBadge, EmptyState, Spinner } from '../components/ui';
import { api, type EventInput } from '../lib/api';
import { formatDateTime, formatPrice } from '../lib/format';
import type { EventItem } from '../lib/types';

type DialogState =
  | { kind: 'create' }
  | { kind: 'edit'; event: EventItem }
  | { kind: 'seats'; event: EventItem }
  | { kind: 'delete'; event: EventItem }
  | null;

export function AdminPage() {
  const notify = useToast();
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<DialogState>(null);

  const load = useCallback(async () => {
    try {
      setEvents(await api.listEvents());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load events');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  /** Runs an admin action, then closes the dialog, refreshes and confirms. Errors propagate to the dialog. */
  const run = (action: () => Promise<unknown>, message: string) => async () => {
    await action();
    setDialog(null);
    notify(message);
    load();
  };

  const stats = useMemo(() => {
    const list = events ?? [];
    return {
      count: list.length,
      seats: list.reduce((n, e) => n + e.seatsAvailable, 0),
      soldOut: list.filter((e) => e.seatsAvailable === 0).length,
    };
  }, [events]);

  return (
    <div className="space-y-8">
      <header className="flex animate-fade-up flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-violet-300">Admin console</p>
          <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-white">Manage events</h1>
        </div>
        <Button onClick={() => setDialog({ kind: 'create' })}>+ New event</Button>
      </header>

      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        {[
          ['Upcoming events', stats.count],
          ['Open seats', stats.seats.toLocaleString('en-IN')],
          ['Sold out', stats.soldOut],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-ink-800/60 p-4 sm:p-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
            <p className="mt-1 text-2xl font-extrabold text-white">{value}</p>
          </div>
        ))}
      </div>

      {error && <Alert>{error}</Alert>}

      {events === null && !error ? (
        <div className="flex justify-center py-20 text-violet-300">
          <Spinner className="size-8" />
        </div>
      ) : events && events.length === 0 ? (
        <EmptyState
          title="No upcoming events"
          body="Create your first event to open it for booking."
          action={<Button onClick={() => setDialog({ kind: 'create' })}>Create event</Button>}
        />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-ink-800/60">
          <table className="w-full text-left text-sm">
            <thead className="hidden border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-500 md:table-header-group">
              <tr>
                <th className="px-5 py-3 font-semibold">Event</th>
                <th className="px-5 py-3 font-semibold">When</th>
                <th className="px-5 py-3 text-right font-semibold">Price</th>
                <th className="px-5 py-3 text-right font-semibold">Seats</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {events?.map((e) => (
                <tr key={e.id} className="flex flex-col gap-2 p-5 md:table-row md:p-0">
                  <td className="md:px-5 md:py-4">
                    <div className="flex items-center gap-2">
                      <CategoryBadge category={e.category} />
                      <span className="font-mono text-[11px] text-slate-500">{e.code}</span>
                    </div>
                    <p className="mt-1.5 font-semibold text-white">{e.name}</p>
                    <p className="text-xs text-slate-500">{e.venue}</p>
                  </td>
                  <td className="text-slate-400 md:px-5 md:py-4">{formatDateTime(e.dateTime)}</td>
                  <td className="font-semibold text-white md:px-5 md:py-4 md:text-right">{formatPrice(e.ticketPrice)}</td>
                  <td className="md:px-5 md:py-4 md:text-right">
                    <span className={e.seatsAvailable === 0 ? 'font-semibold text-rose-300' : 'text-white'}>
                      {e.seatsAvailable === 0 ? 'Sold out' : e.seatsAvailable}
                    </span>
                  </td>
                  <td className="md:px-5 md:py-4">
                    <div className="flex gap-1 md:justify-end">
                      <Button variant="ghost" className="px-3 py-1.5" onClick={() => setDialog({ kind: 'edit', event: e })}>
                        Edit
                      </Button>
                      <Button variant="ghost" className="px-3 py-1.5" onClick={() => setDialog({ kind: 'seats', event: e })}>
                        + Seats
                      </Button>
                      <Button variant="ghost" className="px-3 py-1.5 text-rose-300 hover:text-rose-200" onClick={() => setDialog({ kind: 'delete', event: e })}>
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dialog?.kind === 'create' && (
        <EventFormDialog
          onClose={() => setDialog(null)}
          onSubmit={(input: EventInput) => run(() => api.createEvent(input), `Created ${input.name}`)()}
        />
      )}
      {dialog?.kind === 'edit' && (
        <EventFormDialog
          event={dialog.event}
          onClose={() => setDialog(null)}
          onSubmit={({ seatsAvailable: _ignored, ...input }) => run(() => api.updateEvent(dialog.event.id, input), `Saved ${input.name}`)()}
        />
      )}
      {dialog?.kind === 'seats' && (
        <AddSeatsDialog
          event={dialog.event}
          onClose={() => setDialog(null)}
          onSubmit={(seats) => run(() => api.addSeats(dialog.event.id, seats), `Added ${seats} seats to ${dialog.event.name}`)()}
        />
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete this event?"
          message={
            <>
              <strong className="text-white">{dialog.event.name}</strong> and all of its bookings will be permanently removed.
            </>
          }
          confirmLabel="Delete event"
          onClose={() => setDialog(null)}
          onConfirm={run(() => api.deleteEvent(dialog.event.id), `Deleted ${dialog.event.name}`)}
        />
      )}
    </div>
  );
}
