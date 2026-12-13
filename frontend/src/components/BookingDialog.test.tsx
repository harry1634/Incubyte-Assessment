import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../lib/api';
import { generalAdmission, makeEvent, makeSeatMap } from '../test/factories';
import { BookingDialog } from './BookingDialog';

const event = makeEvent({ seatsAvailable: 3, ticketPrice: 500, dateTime: '2099-01-01T00:00:00Z' });
/** Events without a seat map keep the ticket stepper. */
const ga = () => Promise.resolve(generalAdmission(3));

describe('BookingDialog', () => {
  it('starts at one ticket and shows the total', async () => {
    render(<BookingDialog event={event} onConfirm={vi.fn()} onClose={vi.fn()} loadSeatMap={ga} />);
    expect(await screen.findByLabelText(/number of tickets/i)).toHaveValue(1);
    expect(screen.getByTestId('booking-total')).toHaveTextContent('500');
  });

  it('updates the total as tickets change and stops at the seats available', async () => {
    render(<BookingDialog event={event} onConfirm={vi.fn()} onClose={vi.fn()} loadSeatMap={ga} />);
    const more = await screen.findByRole('button', { name: /add a ticket/i });

    await userEvent.click(more);
    await userEvent.click(more);
    expect(screen.getByTestId('booking-total')).toHaveTextContent('1,500');
    expect(more).toBeDisabled();
  });

  it('does not go below one ticket', async () => {
    render(<BookingDialog event={event} onConfirm={vi.fn()} onClose={vi.fn()} loadSeatMap={ga} />);
    expect(await screen.findByRole('button', { name: /remove a ticket/i })).toBeDisabled();
  });

  it('confirms with the chosen ticket count', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(<BookingDialog event={event} onConfirm={onConfirm} onClose={vi.fn()} loadSeatMap={ga} />);

    await userEvent.click(await screen.findByRole('button', { name: /add a ticket/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(onConfirm).toHaveBeenCalledWith(2);
  });

  it('shows the server error and stays open when booking fails', async () => {
    const onConfirm = vi.fn().mockRejectedValue(new Error('Only 1 seat left for this event'));
    render(<BookingDialog event={event} onConfirm={onConfirm} onClose={vi.fn()} loadSeatMap={ga} />);

    await userEvent.click(await screen.findByRole('button', { name: /confirm booking/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Only 1 seat left');
  });
});

describe('BookingDialog with a seat map', () => {
  const seated = makeEvent({ seatsAvailable: 7, ticketPrice: 500, dateTime: '2099-01-01T00:00:00Z' });

  it('asks for seats first, then totals the chosen seats', async () => {
    render(<BookingDialog event={seated} onConfirm={vi.fn()} onClose={vi.fn()} loadSeatMap={() => Promise.resolve(makeSeatMap())} />);

    const confirm = await screen.findByRole('button', { name: /select seats/i });
    expect(confirm).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Seat A1' }));
    await userEvent.click(screen.getByRole('button', { name: 'Seat A3' }));

    expect(screen.getByTestId('booking-total')).toHaveTextContent('1,000');
    expect(screen.getByText('A1, A3')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /book 2 seats/i })).toBeEnabled();
  });

  it('unselects a seat when it is clicked again', async () => {
    render(<BookingDialog event={seated} onConfirm={vi.fn()} onClose={vi.fn()} loadSeatMap={() => Promise.resolve(makeSeatMap())} />);
    await userEvent.click(await screen.findByRole('button', { name: 'Seat B2' }));
    await userEvent.click(screen.getByRole('button', { name: 'Seat B2, selected' }));
    expect(screen.getByRole('button', { name: 'Seat B2' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('confirms with the ticket count and the exact seats', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(<BookingDialog event={seated} onConfirm={onConfirm} onClose={vi.fn()} loadSeatMap={() => Promise.resolve(makeSeatMap())} />);

    await userEvent.click(await screen.findByRole('button', { name: 'Seat B3' }));
    await userEvent.click(screen.getByRole('button', { name: 'Seat B4' }));
    await userEvent.click(screen.getByRole('button', { name: /book 2 seats/i }));

    expect(onConfirm).toHaveBeenCalledWith(2, ['B3', 'B4']);
  });

  it('refreshes the map and drops a seat someone else just took', async () => {
    const maps = [makeSeatMap(), makeSeatMap({ taken: ['A2', 'A4'] })];
    const loadSeatMap = vi.fn(() => Promise.resolve(maps.shift()!));
    const onConfirm = vi.fn().mockRejectedValue(new ApiError(409, 'SEAT_TAKEN', 'Seat A4 was just taken by someone else. Please pick again.'));
    render(<BookingDialog event={seated} onConfirm={onConfirm} onClose={vi.fn()} loadSeatMap={loadSeatMap} />);

    await userEvent.click(await screen.findByRole('button', { name: 'Seat A3' }));
    await userEvent.click(screen.getByRole('button', { name: 'Seat A4' }));
    await userEvent.click(screen.getByRole('button', { name: /book 2 seats/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('A4 was just taken');
    expect(await screen.findByRole('button', { name: 'Seat A4, taken' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Seat A3, selected' })).toBeInTheDocument();
    expect(loadSeatMap).toHaveBeenCalledTimes(2);
  });
});
