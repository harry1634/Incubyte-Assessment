import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeBooking, makeEvent } from '../test/factories';
import { BookingCard } from './BookingCard';

const upcoming = makeEvent({ dateTime: '2099-01-01T18:00:00Z' });

describe('BookingCard', () => {
  it('shows tickets, total paid and a Confirmed status', () => {
    render(<BookingCard booking={makeBooking({ event: upcoming, tickets: 3, totalPrice: 4497 })} onCancel={vi.fn()} />);
    expect(screen.getByText(/3 tickets/i)).toBeInTheDocument();
    expect(screen.getByText(/4,497/)).toBeInTheDocument();
    expect(screen.getByText('Confirmed')).toBeInTheDocument();
  });

  it('offers Cancel on a confirmed upcoming booking', async () => {
    const onCancel = vi.fn();
    const booking = makeBooking({ event: upcoming });
    render(<BookingCard booking={booking} onCancel={onCancel} />);

    await userEvent.click(screen.getByRole('button', { name: /cancel booking/i }));

    expect(onCancel).toHaveBeenCalledWith(booking);
  });

  it('hides Cancel on a cancelled booking', () => {
    render(<BookingCard booking={makeBooking({ event: upcoming, status: 'CANCELLED' })} onCancel={vi.fn()} />);
    expect(screen.getByText('Cancelled')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
  });

  it('hides Cancel once the event has started', () => {
    const past = makeBooking({ event: makeEvent({ dateTime: '2000-01-01T00:00:00Z' }) });
    render(<BookingCard booking={past} onCancel={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
    expect(screen.getByText(/event has started/i)).toBeInTheDocument();
  });
});
