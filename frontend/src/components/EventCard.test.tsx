import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeEvent } from '../test/factories';
import { EventCard } from './EventCard';

const future = '2099-06-01T18:00:00Z';

describe('EventCard', () => {
  it('shows the event details', () => {
    render(<EventCard event={makeEvent({ dateTime: future })} onBook={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Neon Nights Live' })).toBeInTheDocument();
    expect(screen.getByText('Skyline Arena')).toBeInTheDocument();
    expect(screen.getByText(/1,499/)).toBeInTheDocument();
  });

  it('calls onBook with the event when Book is pressed', async () => {
    const onBook = vi.fn();
    const event = makeEvent({ dateTime: future });
    render(<EventCard event={event} onBook={onBook} />);

    await userEvent.click(screen.getByRole('button', { name: /book/i }));

    expect(onBook).toHaveBeenCalledWith(event);
  });

  it('disables booking when the event is sold out', () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 0, dateTime: future })} onBook={() => {}} />);
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('disables booking when the event has already started', () => {
    render(<EventCard event={makeEvent({ dateTime: '2000-01-01T00:00:00Z' })} onBook={() => {}} />);
    expect(screen.getByRole('button', { name: /started/i })).toBeDisabled();
  });

  it('warns when only a few seats are left', () => {
    render(<EventCard event={makeEvent({ seatsAvailable: 3, dateTime: future })} onBook={() => {}} />);
    expect(screen.getByText(/only 3 left/i)).toBeInTheDocument();
  });
});
