import { useState } from 'react';
import type { EventInput } from '../lib/api';
import { toLocalInputValue } from '../lib/format';
import { CATEGORIES, isSuggestedCategory, titleCase, type EventItem } from '../lib/types';
import { Alert, Button, Field, inputClass, labelClass, Modal } from './ui';

const CUSTOM = 'custom';

/** Create or edit an event. Seats are only set on create; afterwards admins use "Add seats". */
export function EventFormDialog({
  event,
  onSubmit,
  onClose,
}: {
  event?: EventItem;
  onSubmit: (input: EventInput) => Promise<void>;
  onClose: () => void;
}) {
  const editing = !!event;
  const [form, setForm] = useState({
    code: event?.code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    // The select holds a suggested category or CUSTOM; customCategory holds the typed label.
    category: event && !isSuggestedCategory(event.category) ? CUSTOM : (event?.category ?? 'concert'),
    customCategory: event && !isSuggestedCategory(event.category) ? event.category : '',
    dateTime: event ? toLocalInputValue(event.dateTime) : '',
    ticketPrice: event ? String(event.ticketPrice) : '',
    seatsAvailable: event ? String(event.seatsAvailable) : '100',
    description: event?.description ?? '',
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        code: form.code.trim(),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: form.category === CUSTOM ? form.customCategory.trim() : form.category,
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        seatsAvailable: Number(form.seatsAvailable),
        description: form.description.trim() || undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the event');
      setSaving(false);
    }
  }

  return (
    <Modal title={editing ? `Edit ${event.name}` : 'Create a new event'} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Event code" value={form.code} onChange={set('code')} required placeholder="e.g. ROCK-2027" hint="Unique. Letters, numbers, - and _" />
        <div>
          <label htmlFor="event-category" className={labelClass}>
            Category
          </label>
          <select id="event-category" value={form.category} onChange={set('category')} className={inputClass}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {titleCase(c)}
              </option>
            ))}
            <option value={CUSTOM}>Custom…</option>
          </select>
        </div>
        {form.category === CUSTOM && (
          <Field
            label="Custom category"
            value={form.customCategory}
            onChange={set('customCategory')}
            required
            maxLength={40}
            pattern="[A-Za-z0-9][A-Za-z0-9 &'\-]*"
            title="Letters, numbers, spaces, &, - and '"
            placeholder="e.g. Comedy, Workshop, Festival"
            hint="Shown as its own category and filter."
            className="sm:col-span-2"
            autoFocus
          />
        )}
        <Field label="Name" value={form.name} onChange={set('name')} required className="sm:col-span-2" />
        <Field label="Venue" value={form.venue} onChange={set('venue')} required className="sm:col-span-2" />
        <Field label="Date & time" type="datetime-local" value={form.dateTime} onChange={set('dateTime')} required />
        <Field label="Ticket price (₹)" type="number" min={0} step="0.01" value={form.ticketPrice} onChange={set('ticketPrice')} required />
        {!editing && (
          <Field label="Seats available" type="number" min={0} step={1} value={form.seatsAvailable} onChange={set('seatsAvailable')} required />
        )}
        <label className="block sm:col-span-2">
          <span className={labelClass}>Description</span>
          <textarea value={form.description} onChange={set('description')} rows={3} className={inputClass} placeholder="Optional" />
        </label>
        {error && (
          <div className="sm:col-span-2">
            <Alert>{error}</Alert>
          </div>
        )}
        <div className="flex justify-end gap-3 sm:col-span-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={saving}>
            {editing ? 'Save changes' : 'Create event'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
