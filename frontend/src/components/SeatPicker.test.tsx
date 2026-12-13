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
});
