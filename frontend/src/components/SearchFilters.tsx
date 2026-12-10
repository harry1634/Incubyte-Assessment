import type { EventFilters } from '../lib/api';
import { CATEGORIES } from '../lib/types';
import { GridIcon, SearchIcon, SlidersIcon } from './icons';
import { categoryStyle, inputClass } from './ui';

export const emptyFilters: EventFilters = { name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '' };
export const hasActiveFilters = (f: EventFilters) => Object.values(f).some(Boolean);

/** Search box, category chips and an expandable panel for venue, date and price filters. */
export function SearchFilters({
  value,
  onChange,
  showAdvanced,
  onToggleAdvanced,
  categories = [...CATEGORIES],
}: {
  categories?: string[];
  value: EventFilters;
  onChange: (next: EventFilters) => void;
  showAdvanced: boolean;
  onToggleAdvanced: () => void;
}) {
  const set = (key: keyof EventFilters) => (e: React.ChangeEvent<HTMLInputElement>) => onChange({ ...value, [key]: e.target.value });
  const activeCount = (['venue', 'from', 'to', 'minPrice', 'maxPrice'] as const).filter((k) => value[k]).length;

  return (
    <div className="rounded-3xl border border-zinc-200/80 bg-white p-4 shadow-xl shadow-zinc-900/5 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            aria-label="Search events by name"
            placeholder="Search events…"
            value={value.name}
            onChange={set('name')}
            className="w-full rounded-2xl border border-zinc-200 bg-zinc-50/60 py-3.5 pl-12 pr-4 text-[15px] text-zinc-900 placeholder:text-zinc-400 transition focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-violet-500/10"
          />
        </div>
        <button
          type="button"
          onClick={onToggleAdvanced}
          aria-expanded={showAdvanced}
          className={`inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-[15px] font-semibold ring-1 transition ${
            showAdvanced ? 'bg-violet-50 text-violet-700 ring-violet-200' : 'bg-white text-zinc-800 ring-zinc-200 hover:bg-zinc-50'
          }`}
        >
          <SlidersIcon className="size-5" />
          Filters
          {activeCount > 0 && <span className="rounded-full bg-violet-600 px-1.5 text-xs text-white">{activeCount}</span>}
        </button>
        {hasActiveFilters(value) && (
          <button type="button" onClick={() => onChange(emptyFilters)} className="rounded-2xl px-3 py-3 text-sm font-semibold text-zinc-500 hover:text-zinc-900">
            Clear all
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        <Chip active={!value.category} onClick={() => onChange({ ...value, category: '' })}>
          <GridIcon className="size-4" />
          All
        </Chip>
        {categories.map((c) => {
          const { icon: Icon, label } = categoryStyle(c);
          return (
            <Chip key={c} active={value.category === c} onClick={() => onChange({ ...value, category: value.category === c ? '' : c })}>
              <Icon className="size-4" />
              {label}
            </Chip>
          );
        })}
      </div>

      {showAdvanced && (
        <div className="mt-4 grid animate-fade-up gap-3 border-t border-zinc-100 pt-4 sm:grid-cols-2 lg:grid-cols-5">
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
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
        active ? 'bg-violet-100 text-violet-700 ring-1 ring-violet-200' : 'bg-white text-zinc-700 ring-1 ring-zinc-200 hover:bg-zinc-50 hover:ring-zinc-300'
      }`}
    >
      {children}
    </button>
  );
}

function LabeledInput({ label, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-zinc-500">{label}</span>
      <input {...props} className={inputClass} />
    </label>
  );
}
