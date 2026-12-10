import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookingCard } from '../components/BookingCard';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';
import { Alert, Button, EmptyState, Spinner } from '../components/ui';
import { api } from '../lib/api';
import { canCancel } from '../lib/eventRules';
import { formatPrice } from '../lib/format';
import type { Booking } from '../lib/types';

type Tab = 'active' | 'history';

export function MyBookingsPage() {
  const notify = useToast();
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

  const { active, history, stats } = useMemo(() => {
    const all = bookings ?? [];
    const active = all.filter((b) => canCancel(b));
    const history = all.filter((b) => !canCancel(b));
    return {
      active,
      history,
      stats: {
        upcoming: active.length,
        tickets: active.reduce((n, b) => n + b.tickets, 0),
        spent: all.filter((b) => b.status === 'CONFIRMED').reduce((n, b) => n + b.totalPrice, 0),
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
    <div className="space-y-8">
      <header className="animate-fade-up">
        <h1 className="text-4xl font-extrabold tracking-tight text-white">My bookings</h1>
        <p className="mt-2 text-slate-400">Your tickets, all in one place. Cancel anytime before the event starts.</p>
      </header>

      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        <Stat label="Upcoming bookings" value={String(stats.upcoming)} />
        <Stat label="Tickets held" value={String(stats.tickets)} />
        <Stat label="Total spent" value={formatPrice(stats.spent)} />
      </div>

      <div className="flex gap-1 rounded-2xl bg-white/5 p-1 sm:w-fit" role="tablist">
        {(['active', 'history'] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-xl px-4 py-2 text-sm font-semibold transition sm:flex-none ${tab === t ? 'bg-white text-ink-950' : 'text-slate-400 hover:text-white'}`}
          >
            {t === 'active' ? `Upcoming (${active.length})` : `Past & cancelled (${history.length})`}
          </button>
        ))}
      </div>

      {error && <Alert>{error}</Alert>}

      {bookings === null && !error ? (
        <div className="flex justify-center py-20 text-violet-300">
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
        <div className="space-y-4">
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
              Your <strong className="text-white">{cancelling.tickets} ticket{cancelling.tickets > 1 ? 's' : ''}</strong> for{' '}
              <strong className="text-white">{cancelling.event.name}</strong> will be released for others to book. This cannot be undone.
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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-ink-800/60 p-4 sm:p-5">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-1 truncate text-xl font-extrabold text-white sm:text-2xl">{value}</p>
    </div>
  );
}
