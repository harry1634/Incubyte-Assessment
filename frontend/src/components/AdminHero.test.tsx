import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { eventImage } from '../lib/eventImages';
import type { AdminStats, EventItem } from '../lib/types';
import { makeEvent } from '../test/factories';
import { AdminHero } from './AdminHero';

const future = '2099-06-01T18:00:00Z';
const stats: AdminStats = { bookingsToday: 3, ticketsToday: 7, revenueToday: 2450, revenue: 98000, seatsSold: 120 };

function renderHero(events: EventItem[] | null, s: AdminStats | null = stats, handlers = { onBook: vi.fn(), onExplore: vi.fn() }) {
  render(
    <MemoryRouter>
      <AdminHero firstName="Asha" events={events} stats={s} {...handlers} />
    </MemoryRouter>,
  );
  return handlers;
}

const kpi = (label: string) => within(screen.getByText(label).closest('div')!.parentElement!);

describe('AdminHero', () => {
  it('shows the box-office numbers from the stats', () => {
    renderHero([makeEvent({ dateTime: future, seatsAvailable: 40 })]);

    expect(kpi('Bookings today').getByText('3')).toBeInTheDocument();
    expect(kpi('Bookings today').getByText('7 tickets')).toBeInTheDocument();
    expect(kpi('Revenue today').getByText('₹2,450')).toBeInTheDocument();
    expect(kpi('Revenue today').getByText(/₹98,000 all time/)).toBeInTheDocument();
    expect(kpi('Seats sold').getByText('120')).toBeInTheDocument();
    expect(kpi('Open seats').getByText('40')).toBeInTheDocument();
  });

  it('counts sold-out and selling-fast events as needing attention', () => {
    renderHero([
      makeEvent({ id: '1', dateTime: future, seatsAvailable: 0 }),
      makeEvent({ id: '2', dateTime: future, seatsAvailable: 3 }),
      makeEvent({ id: '3', dateTime: future, seatsAvailable: 200 }),
    ]);
    expect(kpi('Need attention').getByText('2')).toBeInTheDocument();
  });

  it('offers the admin actions', async () => {
    const { onExplore } = renderHero([makeEvent({ dateTime: future, seatsAvailable: 0 })]);

    expect(screen.getByRole('link', { name: /create event/i })).toHaveAttribute('href', '/admin?new=1');
    expect(screen.getByRole('link', { name: /add seats/i })).toHaveAttribute('href', '/admin?status=sold-out');
    await userEvent.click(screen.getByRole('button', { name: /book tickets/i }));
    expect(onExplore).toHaveBeenCalled();
  });

  it('sends Add seats to selling-fast events when nothing is sold out', () => {
    renderHero([makeEvent({ dateTime: future, seatsAvailable: 3 })]);
    expect(screen.getByRole('link', { name: /add seats/i })).toHaveAttribute('href', '/admin?status=selling-fast');
  });

  it("features the next event with its own category's photo", async () => {
    const event = makeEvent({ dateTime: future, name: 'Hamlet, Reimagined', category: 'theatre', code: 'HAM-1' });
    const { onBook } = renderHero([event]);

    expect(screen.getByRole('img', { name: /hamlet, reimagined/i })).toHaveAttribute('src', eventImage(event));
    await userEvent.click(screen.getByRole('button', { name: /book now/i }));
    expect(onBook).toHaveBeenCalledWith(event);
  });

  it('shows a dash for the numbers when stats could not be loaded', () => {
    renderHero([makeEvent({ dateTime: future })], null);
    expect(kpi('Bookings today').getByText('—')).toBeInTheDocument();
  });

  it("sums up today's sales in the subtitle", () => {
    renderHero([makeEvent({ id: '1', dateTime: future, seatsAvailable: 0 }), makeEvent({ id: '2', dateTime: future, seatsAvailable: 3 })]);
    expect(screen.getByText("3 bookings and ₹2,450 taken today. 2 events are running low on seats.")).toBeInTheDocument();
  });

  it('says all is well when no event needs attention', () => {
    renderHero([makeEvent({ dateTime: future, seatsAvailable: 200 })]);
    expect(screen.getByText(/every event is selling smoothly/i)).toBeInTheDocument();
  });

  it('badges Add seats with the number of events that need seats', () => {
    renderHero([makeEvent({ id: '1', dateTime: future, seatsAvailable: 0 }), makeEvent({ id: '2', dateTime: future, seatsAvailable: 3 })]);
    expect(screen.getByRole('link', { name: /add seats.*2 events need seats/i })).toBeInTheDocument();
  });

  it('shows how much of the house is sold', () => {
    // 120 sold, 40 still open: 75% sell-through.
    renderHero([makeEvent({ dateTime: future, seatsAvailable: 40 })]);
    const meter = screen.getByRole('meter', { name: /sell-through/i });
    expect(meter).toHaveAttribute('aria-valuenow', '75');
    expect(screen.getByText('75%')).toBeInTheDocument();
  });
});
