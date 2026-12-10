import { useCallback, useEffect, useMemo, useState } from 'react';
import { AddSeatsDialog } from '../components/AddSeatsDialog';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EventFormDialog } from '../components/EventFormDialog';
import { useToast } from '../components/Toast';
import { CalendarIcon, PencilIcon, PlusIcon, SeatIcon, TicketIcon, TrashIcon } from '../components/icons';
import { PageHeader, StatCard } from '../components/PageHeader';
import { Alert, Button, CategoryBadge, EmptyState, Spinner } from '../components/ui';
import { api, type EventInput } from '../lib/api';
import { eventImage } from '../lib/eventImages';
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
    <div className="space-y-8 pt-10">
      <PageHeader
        eyebrow="Admin console"
        title="Manage events"
        subtitle="Create and edit events, release more seats, or take an event down."
        action={
          <Button onClick={() => setDialog({ kind: 'create' })} className="px-5 py-3">
            <PlusIcon className="size-5" /> New event
          </Button>
        }
      />

      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        <StatCard icon={CalendarIcon} label="Upcoming events" value={String(stats.count)} />
        <StatCard icon={SeatIcon} label="Open seats" value={stats.seats.toLocaleString('en-IN')} />
        <StatCard icon={TicketIcon} label="Sold out" value={String(stats.soldOut)} />
      </div>

      {error && <Alert>{error}</Alert>}

      {events === null && !error ? (
        <div className="flex justify-center py-20 text-violet-600">
          <Spinner className="size-8" />
        </div>
      ) : events && events.length === 0 ? (
        <EmptyState
          title="No upcoming events"
          body="Create your first event to open it for booking."
          action={<Button onClick={() => setDialog({ kind: 'create' })}>Create event</Button>}
        />
      ) : (
        <div className="overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-sm shadow-zinc-900/5">
          <table className="w-full text-left text-sm">
            <thead className="hidden border-b border-zinc-100 bg-zinc-50/80 text-xs font-semibold text-zinc-500 md:table-header-group">
              <tr>
                <th className="px-5 py-3.5">Event</th>
                <th className="px-5 py-3.5">When</th>
                <th className="px-5 py-3.5 text-right">Price</th>
                <th className="px-5 py-3.5 text-right">Seats</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {events?.map((e) => (
                <tr key={e.id} className="flex flex-col gap-3 p-5 transition hover:bg-zinc-50/60 md:table-row md:p-0">
                  <td className="md:px-5 md:py-4">
                    <div className="flex items-center gap-4">
                      <img src={eventImage(e)} alt="" className="size-14 shrink-0 rounded-2xl object-cover" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <CategoryBadge category={e.category} />
                          <span className="font-mono text-[11px] text-zinc-400">{e.code}</span>
                        </div>
                        <p className="mt-1 truncate font-bold text-zinc-900">{e.name}</p>
                        <p className="truncate text-xs text-zinc-500">{e.venue}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-zinc-600 md:px-5 md:py-4">{formatDateTime(e.dateTime)}</td>
                  <td className="font-bold text-zinc-900 md:px-5 md:py-4 md:text-right">{formatPrice(e.ticketPrice)}</td>
                  <td className="md:px-5 md:py-4 md:text-right">
                    {e.seatsAvailable === 0 ? (
                      <span className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">Sold out</span>
                    ) : (
                      <span className="font-semibold text-zinc-900">{e.seatsAvailable.toLocaleString('en-IN')}</span>
                    )}
                  </td>
                  <td className="md:px-5 md:py-4">
                    <div className="flex gap-1 md:justify-end">
                      <IconAction label={`Edit ${e.name}`} onClick={() => setDialog({ kind: 'edit', event: e })}>
                        <PencilIcon className="size-4" /> Edit
                      </IconAction>
                      <IconAction label={`Add seats to ${e.name}`} onClick={() => setDialog({ kind: 'seats', event: e })}>
                        <PlusIcon className="size-4" /> Seats
                      </IconAction>
                      <IconAction label={`Delete ${e.name}`} danger onClick={() => setDialog({ kind: 'delete', event: e })}>
                        <TrashIcon className="size-4" />
                      </IconAction>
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
              <strong className="text-zinc-900">{dialog.event.name}</strong> and all of its bookings will be permanently removed.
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

function IconAction({
  label,
  danger = false,
  onClick,
  children,
}: {
  label: string;
  danger?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold ring-1 transition ${
        danger ? 'text-rose-600 ring-rose-200 hover:bg-rose-50' : 'text-zinc-700 ring-zinc-200 hover:bg-zinc-50 hover:ring-zinc-300'
      }`}
    >
      {children}
    </button>
  );
}
