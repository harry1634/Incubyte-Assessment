import { useState } from 'react';
import type { EventItem } from '../lib/types';
import { Alert, Button, Field, Modal } from './ui';

export function AddSeatsDialog({
  event,
  onSubmit,
  onClose,
}: {
  event: EventItem;
  onSubmit: (seats: number) => Promise<void>;
  onClose: () => void;
}) {
  const [seats, setSeats] = useState('50');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const n = Number(seats);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSubmit(n);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add seats');
      setSaving(false);
    }
  }

  return (
    <Modal title={`Add seats · ${event.name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Seats to add" type="number" min={1} step={1} value={seats} onChange={(e) => setSeats(e.target.value)} required />
        <p className="text-sm text-zinc-500">
          {event.seatsAvailable} available now →{' '}
          <strong className="text-zinc-900">{Number.isInteger(n) && n > 0 ? event.seatsAvailable + n : '—'}</strong> after
        </p>
        {error && <Alert>{error}</Alert>}
        <Button type="submit" loading={saving} className="w-full">
          Add seats
        </Button>
      </form>
    </Modal>
  );
}
