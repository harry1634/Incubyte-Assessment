import { Link } from 'react-router-dom';
import { eventImage } from '../lib/eventImages';
import { bookability, LOW_STOCK_THRESHOLD } from '../lib/eventRules';
import { dateParts, formatPrice } from '../lib/format';
import type { EventItem } from '../lib/types';
import { ArrowRightIcon, BoltIcon, TicketIcon } from './icons';
import { Button } from './ui';

/**
 * Dashboard hero. Everything shown is live data: the stats, the "next up" card
 * (which opens the booking dialog) and the "selling fast" alert.
 */
export function Hero({
  firstName,
  events,
  onExplore,
  onBook,
}: {
  firstName?: string;
  events: EventItem[] | null;
  onExplore: () => void;
  onBook: (event: EventItem) => void;
}) {
  const bookable = (events ?? []).filter((e) => bookability(e).canBook);
  const nextUp = bookable[0];
  const sellingFast = bookable.find((e) => e.seatsAvailable <= LOW_STOCK_THRESHOLD);
  const stats = events && [
    { value: String(events.length), label: 'Upcoming events' },
    { value: events.reduce((n, e) => n + e.seatsAvailable, 0).toLocaleString('en-IN'), label: 'Seats open now' },
    { value: String(new Set(events.map((e) => e.category)).size), label: 'Categories' },
  ];

  return (
    <section className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden bg-gradient-to-b from-white via-white to-zinc-50">
      {/* Soft background glows and a dot grid, kept faint so the photo stays the focus */}
      <div className="pointer-events-none absolute -right-40 -top-40 size-[42rem] rounded-full bg-violet-200/50 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -left-32 top-40 size-[28rem] rounded-full bg-fuchsia-100/60 blur-3xl" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgb(124_58_237/0.12)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-14 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-10 lg:px-8 lg:pb-20">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-3.5 py-1.5 text-sm font-semibold text-violet-700 shadow-sm backdrop-blur">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            {events ? `${bookable.length} events open for booking` : 'Live seat availability'}
          </span>

          <p className="mt-6 text-lg font-semibold text-zinc-700">Hey {firstName} 👋</p>
          <h1 className="mt-2 text-[2.6rem] font-extrabold leading-[1.02] tracking-tight text-zinc-950 sm:text-6xl xl:text-[4.25rem]">
            Find your next <span className="text-gradient">live moment</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-zinc-600">
            Concerts, conferences, matches and shows, all in one place. Seats update live, so grab yours while they last.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={onExplore} className="px-6 py-3.5 text-base">
              Explore events <ArrowRightIcon className="size-5" />
            </Button>
            <Link
              to="/bookings"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-base font-semibold text-zinc-800 ring-1 ring-zinc-300 transition hover:ring-zinc-400"
            >
              <TicketIcon className="size-5" />
              My bookings
            </Link>
          </div>

          <dl className="mt-10 grid max-w-md grid-cols-3 divide-x divide-zinc-200 border-t border-zinc-200 pt-6">
            {(stats ?? Array.from({ length: 3 }, () => null)).map((s, i) => (
              <div key={i} className={i === 0 ? 'pr-4' : 'px-4'}>
                {s ? (
                  // Label first in the DOM (dt before dd) for screen readers, value shown on top visually.
                  <div className="flex flex-col-reverse">
                    <dt className="mt-0.5 text-xs font-medium text-zinc-500 sm:text-sm">{s.label}</dt>
                    <dd className="text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">{s.value}</dd>
                  </div>
                ) : (
                  <div className="h-12 animate-pulse rounded-lg bg-zinc-100" />
                )}
              </div>
            ))}
          </dl>
        </div>

        <HeroVisual nextUp={nextUp} sellingFast={sellingFast} onBook={onBook} />
      </div>
    </section>
  );
}

function HeroVisual({
  nextUp,
  sellingFast,
  onBook,
}: {
  nextUp?: EventItem;
  sellingFast?: EventItem;
  onBook: (event: EventItem) => void;
}) {
  return (
    <div className="relative mx-auto w-full max-w-xl animate-fade-up lg:max-w-none">
      <div className="absolute -inset-4 -z-0 rotate-3 rounded-[2.5rem] bg-gradient-to-br from-violet-500/20 via-fuchsia-400/10 to-transparent" aria-hidden />

      <div className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-violet-900/25 ring-1 ring-black/5">
        <img src="/images/hero.jpg" alt="A crowd cheering at a concert under pink and blue stage lights" className="aspect-[5/4] w-full object-cover sm:aspect-[6/5]" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" aria-hidden />
      </div>

      {/* Accent photo */}
      <img
        src="/images/hero-2.jpg"
        alt=""
        aria-hidden
        className="absolute -left-6 -top-6 hidden size-28 -rotate-6 rounded-3xl border-[5px] border-white object-cover shadow-xl shadow-violet-900/20 sm:block lg:-left-10 lg:size-32"
      />

      {/* Selling fast alert */}
      {sellingFast && (
        <div className="absolute -right-3 top-8 hidden max-w-[15rem] animate-pop items-center gap-3 rounded-2xl border border-white/60 bg-white/90 p-3 pr-4 shadow-xl shadow-zinc-900/10 backdrop-blur-md sm:flex lg:-right-6">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-600">
            <BoltIcon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-amber-700">Selling fast</p>
            <p className="truncate text-sm font-bold text-zinc-900">
              {sellingFast.name}: {sellingFast.seatsAvailable} left
            </p>
          </div>
        </div>
      )}

      {/* Next up card */}
      {nextUp && <NextUpCard event={nextUp} onBook={onBook} />}
    </div>
  );
}

function NextUpCard({ event, onBook }: { event: EventItem; onBook: (event: EventItem) => void }) {
  const { day, month, time } = dateParts(event.dateTime);
  return (
    <div className="relative mx-3 -mt-14 flex animate-pop items-center gap-4 rounded-3xl border border-white/70 bg-white/95 p-3 pr-4 shadow-2xl shadow-zinc-900/15 backdrop-blur-md sm:absolute sm:-bottom-8 sm:left-6 sm:mx-0 sm:mt-0 sm:w-[24rem]">
      <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl">
        <img src={eventImage(event)} alt="" className="size-full object-cover" />
        <div className="absolute inset-0 grid place-items-center bg-black/35 text-center leading-none text-white">
          <span>
            <span className="block text-[10px] font-bold tracking-widest text-amber-300">{month}</span>
            <span className="block text-xl font-extrabold">{day}</span>
          </span>
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">Next up</p>
        <p className="truncate font-bold text-zinc-900">{event.name}</p>
        <p className="truncate text-xs text-zinc-500">
          {time} · from {formatPrice(event.ticketPrice)}
        </p>
      </div>
      <Button onClick={() => onBook(event)} className="shrink-0 px-3.5 py-2">
        Book now
      </Button>
    </div>
  );
}
