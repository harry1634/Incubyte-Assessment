import { useCallback, useEffect, useMemo, useState } from 'react';
import { AddSeatsDialog } from '../components/AddSeatsDialog';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EventFormDialog } from '../components/EventFormDialog';
import { useToast } from '../components/Toast';
import { BoltIcon, CalendarIcon, PencilIcon, PlusIcon, SearchIcon, SeatIcon, ShieldIcon, TrashIcon, WalletIcon, XIcon } from '../components/icons';
import { Alert, Button, CategoryBadge, categoryStyle, EmptyState, Spinner } from '../components/ui';
import { filterAdminEvents, stockStatus, type AdminFilters, type StockStatus } from '../lib/adminFilters';
import { api, type EventInput } from '../lib/api';
import { eventImage } from '../lib/eventImages';
import { dateParts, formatPrice } from '../lib/format';
import { categoriesIn, titleCase, type EventItem } from '../lib/types';
import type { ComponentType, ReactNode, SVGProps } from 'react';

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
  const [filters, setFilters] = useState<AdminFilters>({ query: '', status: 'all', category: '' });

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
    const count = (status: StockStatus) => list.filter((e) => stockStatus(e) === status).length;
    return {
      count: list.length,
      seats: list.reduce((n, e) => n + e.seatsAvailable, 0),
      value: list.reduce((n, e) => n + e.seatsAvailable * e.ticketPrice, 0),
      onSale: count('on-sale'),
      sellingFast: count('selling-fast'),
      soldOut: count('sold-out'),
    };
  }, [events]);

  const shown = useMemo(() => filterAdminEvents(events ?? [], filters), [events, filters]);
  const categories = categoriesIn(events);
  const filtered = filters.query.trim() !== '' || filters.status !== 'all' || filters.category !== '';
  const statusTabs: { value: AdminFilters['status']; label: string; count: number }[] = [
    { value: 'all', label: 'All', count: stats.count },
    { value: 'on-sale', label: 'On sale', count: stats.onSale },
    { value: 'selling-fast', label: 'Selling fast', count: stats.sellingFast },
    { value: 'sold-out', label: 'Sold out', count: stats.soldOut },
  ];

  return (
    <div className="space-y-6 pt-8 sm:space-y-8">
      {/* Banner */}
      <section className="relative isolate animate-fade-up overflow-hidden rounded-[2rem] bg-[#1e1036] px-6 py-8 text-white shadow-xl shadow-violet-900/20 sm:px-10 sm:py-10">
        <img src="/images/crowd.jpg" alt="" aria-hidden className="absolute inset-0 -z-10 size-full object-cover object-[50%_65%] opacity-50" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,#2e1065_15%,rgb(76_29_149/0.85)_55%,rgb(124_58_237/0.35))]" aria-hidden />
        <div className="absolute -right-16 -top-24 -z-10 size-72 rounded-full bg-[#d946ef]/30 blur-3xl" aria-hidden />
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#fff]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#ede9fe] ring-1 ring-[#fff]/20 backdrop-blur">
              <ShieldIcon className="size-3.5" /> Admin console
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">Manage events</h1>
            <p className="mt-2 max-w-xl text-[#ddd6fe]">Create and edit events, release more seats, or take an event down. Seat counts update live.</p>
          </div>
          <button
            onClick={() => setDialog({ kind: 'create' })}
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-2xl bg-[#fff] px-5 py-3.5 font-bold text-[#5b21b6] shadow-lg shadow-black/20 transition hover:-translate-y-0.5 hover:shadow-xl sm:self-auto"
          >
            <PlusIcon className="size-5" /> New event
          </button>
        </div>
      </section>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        <Stat icon={CalendarIcon} tone="bg-violet-100 text-violet-600" label="Upcoming events" value={stats.count.toString()} hint={`${categories.length} categories`} />
        <Stat icon={SeatIcon} tone="bg-sky-50 text-sky-700" label="Open seats" value={stats.seats.toLocaleString('en-IN')} hint="across all events" />
        <Stat icon={WalletIcon} tone="bg-emerald-50 text-emerald-700" label="Unsold seat value" value={formatPrice(stats.value)} hint="if every open seat sells" />
        <Stat
          icon={BoltIcon}
          tone="bg-amber-100 text-amber-600"
          label="Need attention"
          value={(stats.sellingFast + stats.soldOut).toString()}
          hint={`${stats.sellingFast} selling fast · ${stats.soldOut} sold out`}
          onClick={stats.sellingFast + stats.soldOut > 0 ? () => setFilters({ ...filters, status: stats.soldOut ? 'sold-out' : 'selling-fast' }) : undefined}
        />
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
          {/* Toolbar */}
          <div className="space-y-3 border-b border-zinc-100 p-4 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div role="tablist" aria-label="Stock status" className="flex flex-wrap gap-1 rounded-2xl bg-zinc-100 p-1">
                {statusTabs.map((t) => (
                  <button
                    key={t.value}
                    role="tab"
                    aria-selected={filters.status === t.value}
                    onClick={() => setFilters({ ...filters, status: t.value })}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                      filters.status === t.value ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    {t.label}
                    <span className={`rounded-md px-1.5 text-xs ${filters.status === t.value ? 'bg-violet-100 text-violet-700' : 'bg-zinc-200 text-zinc-600'}`}>{t.count}</span>
                  </button>
                ))}
              </div>
              <label className="relative block lg:w-80">
                <span className="sr-only">Search events</span>
                <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
                <input
                  value={filters.query}
                  onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                  placeholder="Search name, code or venue"
                  className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pl-10 pr-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-violet-500 focus:outline-none focus:ring-4 focus:ring-violet-500/10"
                />
                {filters.query && (
                  <button onClick={() => setFilters({ ...filters, query: '' })} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:text-zinc-700">
                    <XIcon className="size-4" />
                  </button>
                )}
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {['', ...categories].map((c) => {
                const active = filters.category === c;
                const Icon = c ? categoryStyle(c).icon : null;
                return (
                  <button
                    key={c || 'all'}
                    onClick={() => setFilters({ ...filters, category: c })}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition ${
                      active ? 'bg-violet-600 text-white ring-violet-600' : 'text-zinc-600 ring-zinc-200 hover:ring-zinc-300'
                    }`}
                  >
                    {Icon && <Icon className="size-3.5" />}
                    {c ? titleCase(c) : 'All categories'}
                  </button>
                );
              })}
              <span className="ml-auto text-xs font-medium text-zinc-500">
                Showing {shown.length} of {stats.count}
              </span>
            </div>
          </div>

          {shown.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="font-bold text-zinc-900">No events match these filters</p>
              <p className="mt-1 text-sm text-zinc-500">Try another search or status.</p>
              {filtered && (
                <button onClick={() => setFilters({ query: '', status: 'all', category: '' })} className="mt-4 text-sm font-bold text-violet-700 hover:text-violet-800">
                  Clear filters
                </button>
              )}
            </div>
          ) : (
          <table className="w-full text-left text-sm">
            <thead className="hidden border-b border-zinc-100 bg-zinc-50/80 text-xs font-semibold uppercase tracking-wide text-zinc-500 md:table-header-group">
              <tr>
                <th className="px-5 py-3.5">Event</th>
                <th className="px-5 py-3.5">When</th>
                <th className="px-5 py-3.5 text-right">Price</th>
                <th className="px-5 py-3.5">Availability</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {shown.map((e) => {
                const { day, month, weekday, time } = dateParts(e.dateTime);
                const status = stockStatus(e);
                return (
                <tr key={e.id} className="group flex flex-col gap-3 p-5 transition hover:bg-violet-50/40 md:table-row md:p-0">
                  <td className="md:px-5 md:py-4">
                    <div className="flex items-center gap-4">
                      <img src={eventImage(e)} alt="" className="size-14 shrink-0 rounded-2xl object-cover ring-1 ring-black/5 transition group-hover:scale-105" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <CategoryBadge category={e.category} />
                          <span className="rounded-md bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-zinc-500">{e.code}</span>
                        </div>
                        <p className="mt-1 truncate font-bold text-zinc-900">{e.name}</p>
                        <p className="truncate text-xs text-zinc-500">{e.venue}</p>
                      </div>
                    </div>
                  </td>
                  <td className="md:px-5 md:py-4">
                    <div className="flex items-center gap-3">
                      <span className="grid w-12 shrink-0 place-items-center rounded-xl bg-violet-50 py-1.5 text-center leading-none ring-1 ring-violet-100">
                        <span className="text-[10px] font-bold tracking-widest text-violet-600">{month}</span>
                        <span className="mt-0.5 text-lg font-extrabold text-zinc-900">{day}</span>
                      </span>
                      <span className="text-zinc-600">
                        <span className="block font-semibold text-zinc-800">{weekday}</span>
                        <span className="block text-xs">{time}</span>
                      </span>
                    </div>
                  </td>
                  <td className="font-extrabold text-zinc-900 md:px-5 md:py-4 md:text-right">{formatPrice(e.ticketPrice)}</td>
                  <td className="md:px-5 md:py-4">
                    <StatusPill status={status} seats={e.seatsAvailable} />
                  </td>
                  <td className="md:px-5 md:py-4">
                    <div className="flex gap-1.5 md:justify-end">
                      <IconAction label={`Edit ${e.name}`} onClick={() => setDialog({ kind: 'edit', event: e })}>
                        <PencilIcon className="size-4" /> Edit
                      </IconAction>
                      <IconAction label={`Add seats to ${e.name}`} highlight={status === 'sold-out'} onClick={() => setDialog({ kind: 'seats', event: e })}>
                        <PlusIcon className="size-4" /> {status === 'sold-out' ? 'Release seats' : 'Seats'}
                      </IconAction>
                      <IconAction label={`Delete ${e.name}`} danger onClick={() => setDialog({ kind: 'delete', event: e })}>
                        <TrashIcon className="size-4" />
                      </IconAction>
                    </div>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
          )}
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
  highlight = false,
  onClick,
  children,
}: {
  label: string;
  danger?: boolean;
  highlight?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold ring-1 transition ${
        danger
          ? 'text-rose-600 ring-rose-200 hover:bg-rose-600 hover:text-white hover:ring-rose-600'
          : highlight
            ? 'bg-violet-600 text-white ring-violet-600 shadow-md shadow-violet-600/30 hover:bg-violet-700'
            : 'bg-white text-zinc-700 ring-zinc-200 hover:bg-zinc-50 hover:ring-zinc-300'
      }`}
    >
      {children}
    </button>
  );
}

const STATUS: Record<StockStatus, { label: string; pill: string; dot: string }> = {
  'on-sale': { label: 'On sale', pill: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
  'selling-fast': { label: 'Selling fast', pill: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500' },
  'sold-out': { label: 'Sold out', pill: 'bg-rose-50 text-rose-700 ring-rose-200', dot: 'bg-rose-500' },
};

function StatusPill({ status, seats }: { status: StockStatus; seats: number }) {
  const s = STATUS[status];
  return (
    <div className="flex items-center gap-3 md:block">
      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${s.pill}`}>
        <span className={`size-1.5 rounded-full ${s.dot} ${status === 'selling-fast' ? 'animate-pulse' : ''}`} />
        {s.label}
      </span>
      <p className="text-xs font-medium text-zinc-500 md:mt-1">
        {seats > 0 ? `${seats.toLocaleString('en-IN')} seat${seats === 1 ? '' : 's'} left` : 'No seats left'}
      </p>
    </div>
  );
}

function Stat({
  icon: Icon,
  tone,
  label,
  value,
  hint,
  onClick,
}: {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  tone: string;
  label: string;
  value: string;
  hint: string;
  onClick?: () => void;
}) {
  const body: ReactNode = (
    <>
      <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${tone}`}>
        <Icon className="size-6" />
      </span>
      <span className="min-w-0 text-left">
        <span className="block text-xs font-semibold text-zinc-500">{label}</span>
        <span className="mt-0.5 block truncate text-xl font-extrabold sm:text-2xl tracking-tight text-zinc-900">{value}</span>
        <span className="block truncate text-xs text-zinc-400">{hint}</span>
      </span>
    </>
  );
  const cls = 'flex w-full animate-fade-up flex-col items-start gap-3 rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-sm shadow-zinc-900/5 sm:flex-row sm:items-center sm:gap-4 sm:p-5';
  return onClick ? (
    <button onClick={onClick} className={`${cls} transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md`}>
      {body}
    </button>
  ) : (
    <div className={cls}>{body}</div>
  );
}
