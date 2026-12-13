import type { ComponentType, ReactNode, SVGProps } from 'react';
import { eventImage } from '../lib/eventImages';
import { greeting } from '../lib/dashboard';
import { dateParts } from '../lib/format';
import type { EventItem } from '../lib/types';
import { MapPinIcon } from './icons';
import { Button, CategoryBadge } from './ui';

export type Kpi = {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  tone: string;
  label: string;
  /** undefined while loading. */
  value?: string;
  hint: string;
  /** Long values such as an event name get a smaller type size. */
  compact?: boolean;
};

/**
 * The shared dashboard header, so users and admins see the same layout:
 * a greeting with actions, the next event on sale, then a row of numbers.
 * It is compact on purpose, so the event list starts above the fold.
 */
export function DashboardHero({
  eyebrow,
  firstName,
  subtitle,
  actions,
  featured,
  kpis,
}: {
  eyebrow: ReactNode;
  firstName?: string;
  subtitle: ReactNode;
  actions: ReactNode;
  featured: ReactNode;
  kpis: Kpi[];
}) {
  return (
    <section className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden bg-gradient-to-b from-white to-zinc-50">
      <div className="pointer-events-none absolute -right-40 -top-48 size-[36rem] rounded-full bg-violet-200/40 blur-3xl" aria-hidden />

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
          <div className="animate-fade-up">
            {eyebrow}
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl">
              {greeting()}
              {firstName ? `, ${firstName}` : ''}
            </h1>
            <p className="mt-1.5 text-base text-zinc-700">{subtitle}</p>
            <div className="mt-5 flex flex-wrap gap-2.5">{actions}</div>
          </div>
          {featured}
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 [&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1">
          {kpis.map((k) => (
            <KpiTile key={k.label} {...k} />
          ))}
        </dl>
      </div>
    </section>
  );
}

function KpiTile({ icon: Icon, tone, label, value, hint, compact }: Kpi) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-zinc-200/80 sm:p-4">
      <span className={`hidden size-10 shrink-0 place-items-center rounded-xl sm:grid ${tone}`} aria-hidden>
        <Icon className="size-5" />
      </span>
      {/* Label first in the DOM for screen readers; the value is shown on top. */}
      <div className="flex min-w-0 flex-col">
        <dt className="order-2 text-sm font-medium text-zinc-700">{label}</dt>
        <dd className={`order-1 truncate font-extrabold tracking-tight text-zinc-950 ${compact ? 'py-0.5 text-lg' : 'text-2xl'}`}>
          {value ?? <span className="my-1 block h-6 w-16 animate-pulse rounded bg-zinc-100" />}
        </dd>
        <dd className="order-3 truncate text-xs text-zinc-600">{hint}</dd>
      </div>
    </div>
  );
}

/** The next event on sale, with its own category's photo. */
export function FeaturedEvent({ event, onBook }: { event: EventItem; onBook: (event: EventItem) => void }) {
  const { day, month, time, weekday } = dateParts(event.dateTime);
  return (
    <article className="flex animate-pop gap-4 rounded-3xl bg-white p-3 shadow-lg shadow-violet-900/10 ring-1 ring-zinc-200/80">
      <img src={eventImage(event)} alt={event.name} className="h-32 w-28 shrink-0 rounded-2xl object-cover" />
      <div className="flex min-w-0 flex-1 flex-col py-1 pr-1">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-violet-700">Next up</span>
          <CategoryBadge category={event.category} />
        </div>
        <h2 className="mt-1.5 truncate text-lg font-extrabold text-zinc-950">{event.name}</h2>
        <p className="mt-0.5 flex items-center gap-1.5 truncate text-[15px] text-zinc-700">
          <MapPinIcon className="size-4 shrink-0" />
          <span className="truncate">{event.venue}</span>
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <p className="text-sm font-semibold text-zinc-700">
            {weekday}, {month.charAt(0) + month.slice(1).toLowerCase()} {day} · {time}
          </p>
          <Button onClick={() => onBook(event)} className="shrink-0 px-4 py-2 text-sm">
            Book now
          </Button>
        </div>
      </div>
    </article>
  );
}

export function NoEventOnSale({ hint }: { hint: string }) {
  return (
    <div className="rounded-3xl border-2 border-dashed border-zinc-300 p-6 text-center">
      <p className="font-bold text-zinc-900">No events on sale right now</p>
      <p className="mt-1 text-sm text-zinc-700">{hint}</p>
    </div>
  );
}
