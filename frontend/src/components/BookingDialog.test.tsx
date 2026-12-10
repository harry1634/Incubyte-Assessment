import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeEvent } from '../test/factories';
import { BookingDialog } from './BookingDialog';

const event = makeEvent({ seatsAvailable: 3, ticketPrice: 500, dateTime: '2099-01-01T00:00:00Z' });

describe('BookingDialog', () => {
  it('starts at one ticket and shows the total', () => {
    render(<BookingDialog event={event} onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByLabelText(/number of tickets/i)).toHaveValue(1);
    expect(screen.getByTestId('booking-total')).toHaveTextContent('500');
  });

  it('updates the total as tickets change and stops at the seats available', async () => {
    render(<BookingDialog event={event} onConfirm={vi.fn()} onClose={vi.fn()} />);
    const more = screen.getByRole('button', { name: /add a ticket/i });

    await userEvent.click(more);
    await userEvent.click(more);
    expect(screen.getByTestId('booking-total')).toHaveTextContent('1,500');
    expect(more).toBeDisabled();
  });

  it('does not go below one ticket', () => {
    render(<BookingDialog event={event} onConfirm={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByRole('button', { name: /remove a ticket/i })).toBeDisabled();
  });

  it('confirms with the chosen ticket count', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(<BookingDialog event={event} onConfirm={onConfirm} onClose={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: /add a ticket/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(onConfirm).toHaveBeenCalledWith(2);
  });

  it('shows the server error and stays open when booking fails', async () => {
    const onConfirm = vi.fn().mockRejectedValue(new Error('Only 1 seat left for this event'));
    render(<BookingDialog event={event} onConfirm={onConfirm} onClose={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 seat left');
  });
});
