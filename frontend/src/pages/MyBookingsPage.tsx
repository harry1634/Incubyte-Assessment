import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookingCard } from '../components/BookingCard';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';
import { ArrowRightIcon, CalendarIcon, ClockIcon, SeatIcon, TicketIcon, WalletIcon } from '../components/icons';
import { BannerButton, PageBanner, StatTile } from '../components/PageHeader';
import { countdown } from '../lib/countdown';
import { Alert, Button, EmptyState, Spinner } from '../components/ui';
import { api } from '../lib/api';
import { canCancel } from '../lib/eventRules';
import { formatDateTime, formatPrice } from '../lib/format';
import type { Booking } from '../lib/types';

type Tab = 'active' | 'history';

export function MyBookingsPage() {
  const notify = useToast();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('active');
  const [cancelling, setCancelling] = useState<Booking | null>(null);

  const load = useCallback(async () => {
    try {
      setBookings(await api.myBookings());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load bookings');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const { next, active, history, stats } = useMemo(() => {
    const all = bookings ?? [];
    const active = all.filter((b) => canCancel(b));
    const history = all.filter((b) => !canCancel(b));
    const next = [...active].sort((a, b) => a.event.dateTime.localeCompare(b.event.dateTime))[0];
    return {
      next,
      active,
      history,
      stats: {
        upcoming: active.length,
        tickets: active.reduce((n, b) => n + b.tickets, 0),
        spent: all.filter((b) => b.status === 'CONFIRMED').reduce((n, b) => n + b.totalPrice, 0),
        cancelled: all.filter((b) => b.status === 'CANCELLED').length,
        venues: new Set(active.map((b) => b.event.venue)).size,
      },
    };
  }, [bookings]);

  async function confirmCancel() {
    if (!cancelling) return;
    await api.cancelBooking(cancelling.id);
    notify(`Cancelled. ${cancelling.tickets} ticket${cancelling.tickets > 1 ? 's' : ''} returned to ${cancelling.event.name}.`);
    setCancelling(null);
    load();
  }

  const shown = tab === 'active' ? active : history;

  return (
    <div className="space-y-6 pt-8 sm:space-y-8">
      <PageBanner
        badge={
          <>
            <TicketIcon className="size-3.5" /> Your tickets
          </>
        }
        title="My bookings"
        subtitle="Everything you have booked, in one place. Cancel any time before the event starts and the seats go back on sale."
        action={
          <BannerButton onClick={() => navigate('/')}>
            Browse events <ArrowRightIcon className="size-5" />
          </BannerButton>
        }
      >
        {next && (
          <div className="mt-6 inline-flex max-w-full items-center gap-3 rounded-2xl bg-[#fff]/10 p-2 pr-4 ring-1 ring-[#fff]/20 backdrop-blur">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#fbbf24] text-[#422006]">
              <ClockIcon className="size-5" />
            </span>
            <span className="min-w-0 text-sm">
              <span className="block font-bold text-white">
                Next up: {next.event.name} · {countdown(next.event.dateTime)}
              </span>
              <span className="block truncate text-[#ddd6fe]">
                {formatDateTime(next.event.dateTime)} · {next.event.venue}
              </span>
            </span>
          </div>
        )}
      </PageBanner>

      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        <StatTile icon={CalendarIcon} tone="bg-violet-100 text-violet-600" label="Upcoming bookings" value={String(stats.upcoming)} hint={`at ${stats.venues} venue${stats.venues === 1 ? '' : 's'}`} />
        <StatTile icon={SeatIcon} tone="bg-sky-50 text-sky-700" label="Tickets held" value={String(stats.tickets)} hint="for upcoming events" />
        <StatTile icon={WalletIcon} tone="bg-emerald-50 text-emerald-700" label="Total spent" value={formatPrice(stats.spent)} hint="on confirmed bookings" />
        <StatTile icon={TicketIcon} tone="bg-rose-50 text-rose-700" label="Cancelled" value={String(stats.cancelled)} hint="seats returned to sale" />
      </div>

      <div className="flex gap-1 rounded-2xl bg-zinc-100 p-1 sm:w-fit" role="tablist">
        {(['active', 'history'] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-xl px-4 py-2 text-sm font-semibold transition sm:flex-none ${tab === t ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`}
          >
            {t === 'active' ? `Upcoming (${active.length})` : `Past & cancelled (${history.length})`}
          </button>
        ))}
      </div>

      {error && <Alert>{error}</Alert>}

      {bookings === null && !error ? (
        <div className="flex justify-center py-20 text-violet-600">
          <Spinner className="size-8" />
        </div>
      ) : shown.length === 0 ? (
        <EmptyState
          title={tab === 'active' ? 'No upcoming bookings' : 'Nothing here yet'}
          body={tab === 'active' ? 'When you book tickets they will show up here.' : 'Past and cancelled bookings will appear here.'}
          action={
            tab === 'active' && (
              <Link to="/">
                <Button>Browse events</Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="grid gap-5 xl:grid-cols-2">
          {shown.map((b) => (
            <BookingCard key={b.id} booking={b} onCancel={setCancelling} />
          ))}
        </div>
      )}

      {cancelling && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={
            <>
              Your <strong className="text-zinc-900">{cancelling.tickets} ticket{cancelling.tickets > 1 ? 's' : ''}</strong> for{' '}
              <strong className="text-zinc-900">{cancelling.event.name}</strong> will be released for others to book. This cannot be undone.
            </>
          }
          confirmLabel="Cancel booking"
          onConfirm={confirmCancel}
          onClose={() => setCancelling(null)}
        />
      )}
    </div>
  );
}
