import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeSeatMap } from '../test/factories';
import { SeatPicker } from './SeatPicker';

describe('SeatPicker', () => {
  it('shows every seat, with taken seats disabled', () => {
    render(<SeatPicker map={makeSeatMap()} category="concert" selected={[]} onToggle={vi.fn()} />);

    expect(screen.getAllByRole('button', { name: /^Seat / })).toHaveLength(8);
    expect(screen.getByRole('button', { name: 'Seat A2, taken' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Seat A1' })).toBeEnabled();
  });

  it('marks selected seats and reports clicks', async () => {
    const onToggle = vi.fn();
    render(<SeatPicker map={makeSeatMap()} category="concert" selected={['B1']} onToggle={onToggle} />);

    expect(screen.getByRole('button', { name: 'Seat B1, selected' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Seat A3' }));
    expect(onToggle).toHaveBeenCalledWith('A3');
  });

  it.each([
    ['concert', /stage/i],
    ['theatre', /stage/i],
    ['conference', /screen/i],
    ['sports', /pitch/i],
  ])('draws the right front of house for %s', (category, label) => {
    render(<SeatPicker map={makeSeatMap()} category={category} selected={[]} onToggle={vi.fn()} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  describe('stadium bowl', () => {
    const bowl = makeSeatMap({
      layout: 'bowl',
      rows: [
        { label: 'A', seats: ['A1', 'A2', 'A3', 'A4'] },
        { label: 'B', seats: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6'] },
      ],
      taken: ['B2'],
    });

    it('places every seat around the pitch, with taken seats unavailable', () => {
      render(<SeatPicker map={bowl} category="sports" selected={['A1']} onToggle={vi.fn()} />);

      expect(screen.getAllByRole('button', { name: /^Seat / })).toHaveLength(10);
      expect(screen.getByRole('button', { name: 'Seat B2, taken' })).toHaveAttribute('aria-disabled', 'true');
      expect(screen.getByRole('button', { name: 'Seat A1, selected' })).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByText(/pitch/i)).toBeInTheDocument();
    });

    it('selects seats by click or keyboard, but never a taken one', async () => {
      const onToggle = vi.fn();
      render(<SeatPicker map={bowl} category="sports" selected={[]} onToggle={onToggle} />);

      await userEvent.click(screen.getByRole('button', { name: 'Seat B5' }));
      screen.getByRole('button', { name: 'Seat A3' }).focus();
      await userEvent.keyboard('{Enter}');
      await userEvent.click(screen.getByRole('button', { name: 'Seat B2, taken' }));

      expect(onToggle.mock.calls).toEqual([['B5'], ['A3']]);
    });
  });
});
