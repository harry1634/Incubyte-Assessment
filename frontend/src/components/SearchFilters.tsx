import type { EventFilters } from '../lib/api';
import { SearchIcon, SlidersIcon } from './icons';
import { CATEGORIES } from '../lib/types';
import { categoryStyles, inputClass } from './ui';

export const emptyFilters: EventFilters = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };
export const hasActiveFilters = (f: EventFilters) => Object.values(f).some(Boolean);

/** Search box, category chips and an expandable panel for venue, date and price filters. */
export function SearchFilters({
  value,
  onChange,
  showAdvanced,
  onToggleAdvanced,
}: {
  value: EventFilters;
  onChange: (next: EventFilters) => void;
  showAdvanced: boolean;
  onToggleAdvanced: () => void;
}) {
  const set = (key: keyof EventFilters) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...value, [key]: e.target.value });
  const activeCount = (['venue', 'from', 'to', 'minPrice', 'maxPrice'] as const).filter((k) => value[k]).length;

  return (
    <div className="rounded-3xl border border-white/10 bg-ink-800/60 p-4 backdrop-blur sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="search"
            aria-label="Search events by name"
            placeholder="Search events…"
            value={value.name}
            onChange={set('name')}
            className={`${inputClass} pl-10`}
          />
        </div>
        <button
          type="button"
          onClick={onToggleAdvanced}
          aria-expanded={showAdvanced}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ring-1 transition ${showAdvanced ? 'bg-white/10 text-white ring-white/20' : 'text-zinc-300 ring-white/10 hover:bg-white/5'}`}
        >
          <SlidersIcon className="size-4" />
          Filters{activeCount > 0 && <span className="ml-1.5 rounded-full bg-violet-500 px-1.5 text-xs text-white">{activeCount}</span>}
        </button>
        {hasActiveFilters(value) && (
          <button type="button" onClick={() => onChange(emptyFilters)} className="rounded-xl px-3 py-2.5 text-sm font-semibold text-zinc-400 hover:text-white">
            Clear all
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <Chip active={!value.category} onClick={() => onChange({ ...value, category: '' })}>
          All
        </Chip>
        {CATEGORIES.map((c) => (
          <Chip key={c} active={value.category === c} onClick={() => onChange({ ...value, category: value.category === c ? '' : c })}>
            <span aria-hidden>{categoryStyles[c].icon}</span> <span className="capitalize">{c}</span>
          </Chip>
        ))}
      </div>

      {showAdvanced && (
        <div className="mt-4 grid animate-fade-up gap-3 border-t border-white/5 pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <LabeledInput label="Venue" placeholder="Any venue" value={value.venue ?? ''} onChange={set('venue')} />
          <LabeledInput label="From" type="datetime-local" value={value.from ?? ''} onChange={set('from')} />
          <LabeledInput label="To" type="datetime-local" value={value.to ?? ''} onChange={set('to')} />
          <LabeledInput label="Min price (₹)" type="number" min={0} value={value.minPrice ?? ''} onChange={set('minPrice')} />
          <LabeledInput label="Max price (₹)" type="number" min={0} value={value.maxPrice ?? ''} onChange={set('maxPrice')} />
        </div>
      )}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${active ? 'bg-white text-ink-950' : 'bg-white/5 text-zinc-300 hover:bg-white/10'}`}
    >
      {children}
    </button>
  );
}

function LabeledInput({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-zinc-500">{label}</span>
      <input {...props} className={inputClass} />
    </label>
  );
}
