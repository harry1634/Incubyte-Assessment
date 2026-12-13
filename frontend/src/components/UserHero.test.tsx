import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { eventImage } from '../lib/eventImages';
import type { Booking, EventItem } from '../lib/types';
import { makeBooking, makeEvent } from '../test/factories';
import { UserHero } from './UserHero';

const future = '2099-06-01T18:00:00Z';
const later = '2099-07-01T18:00:00Z';
const past = '2020-01-01T18:00:00Z';

function renderHero(events: EventItem[] | null, bookings: Booking[] | null = [], handlers = { onBook: vi.fn(), onExplore: vi.fn() }) {
  render(
    <MemoryRouter>
      <UserHero firstName="Sai" events={events} bookings={bookings} {...handlers} />
    </MemoryRouter>,
  );
  return handlers;
}

const kpi = (label: string) => within(screen.getByText(label).closest('div')!.parentElement!);

describe('UserHero', () => {
  it('shows what is on sale', () => {
    renderHero([
      makeEvent({ id: '1', dateTime: future, seatsAvailable: 40, category: 'concert' }),
      makeEvent({ id: '2', dateTime: future, seatsAvailable: 4, category: 'sports' }),
      makeEvent({ id: '3', dateTime: future, seatsAvailable: 0, category: 'sports' }),
    ]);

    expect(screen.getByText('2 events open for booking')).toBeInTheDocument();
    expect(kpi('Events on sale').getByText('2')).toBeInTheDocument();
    expect(kpi('Selling fast').getByText('1')).toBeInTheDocument();
    expect(kpi('Seats open now').getByText('44')).toBeInTheDocument();
  });

  it('counts only your confirmed tickets for events still to come', () => {
    renderHero(
      [makeEvent({ dateTime: future })],
      [
        makeBooking({ id: 'a', tickets: 2, event: makeEvent({ dateTime: later }) }),
        makeBooking({ id: 'b', tickets: 3, event: makeEvent({ dateTime: future }) }),
        makeBooking({ id: 'c', tickets: 5, status: 'CANCELLED', event: makeEvent({ dateTime: future }) }),
        makeBooking({ id: 'd', tickets: 7, event: makeEvent({ dateTime: past }) }),
      ],
    );
    expect(kpi('Your tickets').getByText('5')).toBeInTheDocument();
    expect(kpi('Your tickets').getByText('2 upcoming bookings')).toBeInTheDocument();
  });

  it('counts down to your soonest booked event', () => {
    renderHero(
      [makeEvent({ dateTime: future })],
      [
        makeBooking({ id: 'a', event: makeEvent({ dateTime: later, name: 'Later Gig' }) }),
        makeBooking({ id: 'b', event: makeEvent({ dateTime: future, name: 'Soonest Show' }) }),
      ],
    );
    expect(kpi('Your next event').getByText('Soonest Show')).toBeInTheDocument();
    expect(kpi('Your next event').getByText(/^In \d+ days$/)).toBeInTheDocument();
  });

  it('says when nothing is booked yet', () => {
    renderHero([makeEvent({ dateTime: future })], []);
    expect(kpi('Your next event').getByText('Nothing booked yet')).toBeInTheDocument();
  });

  it('shows a dash when your bookings could not be loaded', () => {
    renderHero([makeEvent({ dateTime: future })], null);
    expect(kpi('Your tickets').getByText('—')).toBeInTheDocument();
  });

  it('offers exploring events and your bookings', async () => {
    const { onExplore } = renderHero([makeEvent({ dateTime: future })]);
    expect(screen.getByRole('link', { name: /my bookings/i })).toHaveAttribute('href', '/bookings');
    await userEvent.click(screen.getByRole('button', { name: /explore events/i }));
    expect(onExplore).toHaveBeenCalled();
  });

  it("features the next event on sale with its own category's photo", async () => {
    const event = makeEvent({ dateTime: future, name: 'Hamlet, Reimagined', category: 'theatre', code: 'HAM-1' });
    const { onBook } = renderHero([event]);

    expect(screen.getByRole('img', { name: /hamlet, reimagined/i })).toHaveAttribute('src', eventImage(event));
    await userEvent.click(screen.getByRole('button', { name: /book now/i }));
    expect(onBook).toHaveBeenCalledWith(event);
  });
});
