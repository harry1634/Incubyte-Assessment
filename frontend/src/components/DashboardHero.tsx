import type { ComponentType, ReactNode, SVGProps } from 'react';
import { greeting } from '../lib/dashboard';
import { eventImage } from '../lib/eventImages';
import { dateParts, formatPrice } from '../lib/format';
import type { EventItem } from '../lib/types';
import { Button, Sparks } from './ui';

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

export type Kpi = {
  icon: Icon;
  tone: string;
  label: string;
  /** undefined while loading. */
  value?: string;
  hint: string;
};

/**
 * The shared dashboard header, so users and admins get the same premium
 * layout with role-specific content: a headline and actions beside a large
 * photo of the next event, floating accent photos and cards, then a row of
 * numbers. The bottom padding is kept short so the next section peeks in.
 */
export function DashboardHero({
  eyebrow,
  firstName,
  headline,
  subtitle,
  actions,
  kpis,
  featured,
  accents,
  chip,
  onBook,
  emptyHint,
  footer,
  loading = false,
}: {
  eyebrow: ReactNode;
  firstName?: string;
  headline: ReactNode;
  subtitle: ReactNode;
  actions: ReactNode;
  kpis: Kpi[];
  /** The next event on sale; undefined when nothing is. */
  featured?: EventItem;
  /** Photos for the two floating accents (other categories than the main photo). */
  accents: string[];
  /** A small floating card at the top right of the photo. */
  chip?: ReactNode;
  onBook: (event: EventItem) => void;
  emptyHint: string;
  /** Optional extra under the actions, e.g. the admin sell-through meter. */
  footer?: ReactNode;
  /** True while events are loading: shows a placeholder card, not "nothing on sale". */
  loading?: boolean;
}) {
  return (
    <section className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden bg-gradient-to-b from-white via-white to-zinc-50">
      {/* Soft glows and a faint dot grid, so the photo stays the focus */}
      <div className="pointer-events-none absolute -right-40 -top-40 size-[42rem] rounded-full bg-violet-200/50 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -left-32 top-40 size-[28rem] rounded-full bg-fuchsia-100/60 blur-3xl" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgb(124_58_237/0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
        aria-hidden
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-6 sm:pt-10 lg:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="animate-fade-up lg:pr-8">
            {eyebrow}
            <p className="mt-4 text-lg font-semibold text-zinc-800">
              {greeting()}
              {firstName ? `, ${firstName}` : ''} <span aria-hidden>👋</span>
            </p>
            <h1 className="mt-2 text-[2.4rem] font-extrabold leading-[1.05] tracking-tight text-zinc-950 sm:text-5xl xl:text-[3.6rem]">{headline}</h1>
            <p className="mt-5 max-w-lg text-balance text-lg leading-relaxed text-zinc-700">{subtitle}</p>
            <div className="mt-7 flex flex-wrap gap-3">{actions}</div>
            {footer}
          </div>

          <HeroVisual featured={featured} accents={accents} chip={chip} onBook={onBook} emptyHint={emptyHint} loading={loading} />
        </div>

        <dl className="relative mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 [&>*:last-child]:col-span-2 sm:[&>*:last-child]:col-span-1">
          {kpis.map((k) => (
            <KpiTile key={k.label} {...k} />
          ))}
        </dl>
      </div>
    </section>
  );
}

/** "Lead words" on the first line, then the gradient words with a hand-drawn underline. */
export function Headline({ lead, accent }: { lead: string; accent: string }) {
  return (
    <>
      {lead} <br className="hidden sm:inline" />
      <span className="relative inline-block whitespace-nowrap">
        <span className="text-gradient">{accent}</span>
        <svg viewBox="0 0 200 12" className="absolute -bottom-2.5 left-[10%] w-[80%] text-violet-500" fill="none" aria-hidden>
          <path d="M3 9c50-6 120-8 194-4" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </span>
    </>
  );
}

function HeroVisual({
  featured,
  accents,
  chip,
  onBook,
  emptyHint,
  loading,
}: {
  loading: boolean;
  featured?: EventItem;
  accents: string[];
  chip?: ReactNode;
  onBook: (event: EventItem) => void;
  emptyHint: string;
}) {
  const [first, second] = accents;
  return (
    <div className="relative mx-auto w-full max-w-xl animate-fade-up pb-6 sm:pb-14 lg:max-w-none">
      {/* Tilted violet blob behind the photo */}
      <div className="absolute -inset-x-6 -bottom-2 top-6 -rotate-6 rounded-[3rem] bg-gradient-to-br from-violet-200/80 via-fuchsia-100/70 to-violet-100/40" aria-hidden />

      {/* Main photo: the featured event's own category */}
      <div className="relative overflow-hidden rounded-[2.25rem] border-[6px] border-white shadow-2xl shadow-violet-900/25 [transform:perspective(1400px)_rotateY(-6deg)_rotate(1.5deg)]">
        <img
          src={featured ? eventImage(featured) : '/images/crowd.jpg'}
          alt={featured ? featured.name : 'A crowd at a live event'}
          className="aspect-[5/4] max-h-[21rem] w-full object-cover sm:aspect-[16/10]"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-500/20 via-violet-600/15 to-indigo-500/25 mix-blend-screen" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-t from-violet-950/35 via-transparent to-transparent" aria-hidden />
      </div>

      {/* Floating accent photos from other categories */}
      <Sparks className="absolute -left-12 -top-6 hidden w-10 -rotate-12 text-violet-500 sm:block" />
      {first && (
        <div className="absolute -left-6 -top-4 hidden animate-float-slow sm:block">
          <img src={first} alt="" className="size-28 -rotate-[10deg] rounded-3xl border-[5px] border-white object-cover shadow-xl shadow-violet-900/25 lg:size-32" />
        </div>
      )}
      {second && (
        <div className="absolute -right-5 top-[42%] hidden animate-float sm:block">
          <img src={second} alt="" className="size-24 rotate-[8deg] rounded-3xl border-[5px] border-white object-cover shadow-xl shadow-violet-900/25 lg:size-28" />
        </div>
      )}

      {chip && <div className="absolute -right-2 -top-3 hidden animate-float sm:block lg:-right-4">{chip}</div>}

      {featured ? (
        <NextUpCard event={featured} onBook={onBook} />
      ) : loading ? (
        <div className="relative mx-3 -mt-12 h-24 animate-pulse rounded-3xl bg-white shadow-2xl shadow-violet-900/20 ring-1 ring-black/5 sm:absolute sm:bottom-0 sm:left-8 sm:right-8 sm:mx-0 sm:mt-0" aria-hidden />
      ) : (
        <div className="relative mx-3 -mt-12 rounded-3xl bg-white p-5 text-center shadow-2xl shadow-violet-900/20 ring-1 ring-black/5 sm:absolute sm:bottom-0 sm:left-8 sm:right-8 sm:mx-0 sm:mt-0">
          <p className="font-bold text-zinc-900">No events on sale right now</p>
          <p className="mt-1 text-sm text-zinc-700">{emptyHint}</p>
        </div>
      )}
    </div>
  );
}

/** Ticket-shaped "next up" card: a violet date stub, a perforation, then the details. */
function NextUpCard({ event, onBook }: { event: EventItem; onBook: (event: EventItem) => void }) {
  const { day, month, time } = dateParts(event.dateTime);
  return (
    <div className="relative mx-3 -mt-12 flex animate-pop items-stretch overflow-hidden rounded-3xl bg-white shadow-2xl shadow-violet-900/20 ring-1 ring-black/5 sm:absolute sm:bottom-0 sm:left-8 sm:right-8 sm:mx-0 sm:mt-0">
      <div className="grid w-20 shrink-0 place-items-center bg-gradient-to-b from-violet-600 to-indigo-700 text-center leading-none text-white sm:w-24">
        <span>
          <span className="block text-sm font-bold tracking-widest text-violet-100">{month}</span>
          <span className="mt-1 block text-4xl font-extrabold">{day}</span>
        </span>
      </div>
      <div className="w-px border-l-2 border-dashed border-violet-200" aria-hidden />
      <div className="flex min-w-0 flex-1 items-center gap-3 p-4">
        <div className="min-w-0 flex-1">
          <span className="rounded-md bg-violet-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-violet-700">Next up</span>
          <p className="mt-1.5 line-clamp-2 text-lg font-extrabold leading-tight text-zinc-950 sm:truncate">{event.name}</p>
          <p className="truncate text-[15px] text-zinc-700">
            {event.venue} · {time}
            <span className="hidden sm:inline"> · {formatPrice(event.ticketPrice)}</span>
          </p>
        </div>
        <Button onClick={() => onBook(event)} className="shrink-0 px-3.5 py-2.5 sm:px-5 sm:py-3">
          Book now
        </Button>
      </div>
    </div>
  );
}

/** A small floating card beside the photo, e.g. "Selling fast". Pass onClick to make it a button. */
export function FloatingChip({
  icon: Icon,
  tone,
  title,
  text,
  onClick,
}: {
  icon: Icon;
  tone: string;
  title: string;
  text: string;
  onClick?: () => void;
}) {
  const body = (
    <>
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`} aria-hidden>
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 text-left">
        <span className="block text-xs font-bold text-zinc-700">{title}</span>
        <span className="block max-w-[12rem] truncate text-sm font-bold text-zinc-950">{text}</span>
      </span>
    </>
  );
  const style = 'flex items-center gap-3 rounded-2xl bg-white/95 p-3 pr-4 shadow-xl shadow-zinc-900/10 ring-1 ring-black/5 backdrop-blur-md';
  return onClick ? (
    <button type="button" onClick={onClick} className={`${style} transition hover:-translate-y-0.5`}>
      {body}
    </button>
  ) : (
    <div className={style}>{body}</div>
  );
}

function KpiTile({ icon: Icon, tone, label, value, hint }: Kpi) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-white/90 p-3.5 shadow-sm ring-1 ring-zinc-200/80 backdrop-blur transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-violet-900/10 sm:p-4">
      <span className={`hidden size-11 shrink-0 place-items-center rounded-xl sm:grid ${tone}`} aria-hidden>
        <Icon className="size-5" />
      </span>
      {/* Label first in the DOM for screen readers; the value is shown on top. */}
      <div className="flex min-w-0 flex-col">
        <dt className="order-2 text-sm font-medium text-zinc-700">{label}</dt>
        <dd className="order-1 truncate text-2xl font-extrabold tracking-tight text-zinc-950">
          {value ?? <span className="my-1 block h-6 w-16 animate-pulse rounded bg-zinc-100" />}
        </dd>
        <dd className="order-3 truncate text-xs text-zinc-600">{hint}</dd>
      </div>
    </div>
  );
}
