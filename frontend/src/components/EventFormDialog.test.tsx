import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { makeEvent } from '../test/factories';
import { EventFormDialog } from './EventFormDialog';

async function fillRequired() {
  await userEvent.type(screen.getByLabelText(/event code/i), 'LAUGH-1');
  await userEvent.type(screen.getByLabelText(/^name$/i), 'Laugh Riot');
  await userEvent.type(screen.getByLabelText(/venue/i), 'Canvas Club');
  await userEvent.type(screen.getByLabelText(/date & time/i), '2099-05-01T20:00');
  await userEvent.type(screen.getByLabelText(/ticket price/i), '499');
}

describe('EventFormDialog category', () => {
  it('offers the suggested categories plus a Custom option', () => {
    render(<EventFormDialog onSubmit={vi.fn()} onClose={vi.fn()} />);
    const options = screen.getAllByRole('option').map((o) => o.textContent);
    expect(options).toEqual(['Concert', 'Conference', 'Sports', 'Theatre', 'Custom…']);
    expect(screen.queryByLabelText(/custom category/i)).not.toBeInTheDocument();
  });

  it('submits a typed custom category', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<EventFormDialog onSubmit={onSubmit} onClose={vi.fn()} />);
    await fillRequired();

    await userEvent.selectOptions(screen.getByLabelText(/^category$/i), 'custom');
    await userEvent.type(screen.getByLabelText(/custom category/i), 'Comedy');
    await userEvent.click(screen.getByRole('button', { name: /create event/i }));

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ category: 'Comedy', code: 'LAUGH-1' }));
  });

  it('opens in Custom mode when editing an event with a custom category', () => {
    render(<EventFormDialog event={makeEvent({ category: 'workshop' })} onSubmit={vi.fn()} onClose={vi.fn()} />);
    expect(screen.getByLabelText(/^category$/i)).toHaveValue('custom');
    expect(screen.getByLabelText(/custom category/i)).toHaveValue('workshop');
  });
});
