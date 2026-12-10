import { Link } from 'react-router-dom';
import { eventImage } from '../lib/eventImages';
import { bookability, LOW_STOCK_THRESHOLD } from '../lib/eventRules';
import { dateParts, formatPrice } from '../lib/format';
import type { EventItem } from '../lib/types';
import { ArrowRightIcon, BoltIcon, CalendarIcon, GridIcon, MapPinIcon, SeatIcon, TicketIcon } from './icons';
import { Button, CategoryBadge, Sparks } from './ui';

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
    { icon: CalendarIcon, value: String(events.length), label: 'Upcoming events' },
    { icon: SeatIcon, value: events.reduce((n, e) => n + e.seatsAvailable, 0).toLocaleString('en-IN'), label: 'Seats open now' },
    { icon: GridIcon, value: String(new Set(events.map((e) => e.category)).size), label: 'Categories' },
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

      <div className="relative mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-12 px-4 pb-14 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-10 lg:px-8 lg:pb-10">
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
            Find your next <span className="text-gradient">live</span>{' '}
            <span className="relative inline-block">
              <span className="text-gradient">moment</span>
              <svg viewBox="0 0 200 12" className="absolute -bottom-2.5 left-[12%] w-[80%] text-violet-500" fill="none" aria-hidden>
                <path d="M3 9c50-6 120-8 194-4" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-7 max-w-lg text-lg leading-relaxed text-zinc-600">
            Concerts, conferences, matches and shows, all in one place. Seats update live, so grab yours while they last.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={onExplore} className="px-6 py-3.5 text-base">
              Explore events <ArrowRightIcon className="size-5" />
            </Button>
            <Link
              to="/bookings"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-base font-semibold text-zinc-800 ring-1 ring-violet-200 transition hover:bg-violet-50 hover:ring-violet-300"
            >
              <TicketIcon className="size-5" />
              My bookings
            </Link>
          </div>

          <dl className="mt-10 grid max-w-xl grid-cols-3 gap-3 divide-zinc-200 sm:flex sm:gap-0 sm:divide-x">
            {(stats ?? Array.from({ length: 3 }, () => null)).map((s, i) => (
              <div key={i} className={`flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3 ${i === 0 ? 'sm:pr-5' : 'sm:px-5'}`}>
                {s ? (
                  <>
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-violet-100 text-violet-600">
                      <s.icon className="size-5" />
                    </span>
                    {/* Label first in the DOM (dt before dd) for screen readers, value shown on top visually. */}
                    <div className="flex flex-col-reverse">
                      <dt className="whitespace-nowrap text-xs font-medium text-zinc-500 sm:text-sm">{s.label}</dt>
                      <dd className="text-2xl font-extrabold tracking-tight text-zinc-900">{s.value}</dd>
                    </div>
                  </>
                ) : (
                  <div className="h-12 w-full animate-pulse rounded-lg bg-zinc-100 sm:w-32" />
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
    <div className="relative mx-auto w-full max-w-xl animate-fade-up pb-6 sm:pb-16 lg:max-w-none">
      {/* Tilted violet blob behind the photo */}
      <div className="absolute -inset-x-6 -bottom-2 top-6 -z-0 -rotate-6 rounded-[3rem] bg-gradient-to-br from-violet-200/80 via-fuchsia-100/70 to-violet-100/40" aria-hidden />

      <div className="relative overflow-hidden rounded-[2.25rem] border-[6px] border-white shadow-2xl shadow-violet-900/25 [transform:perspective(1400px)_rotateY(-6deg)_rotate(1.5deg)]">
        <img src="/images/crowd.jpg" alt="A crowd raising their hands at a concert under violet stage lights" className="aspect-[5/4] w-full object-cover object-[50%_60%] sm:aspect-[16/11]" />
        <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-500/30 via-violet-600/25 to-indigo-500/30 mix-blend-screen" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-t from-violet-950/30 via-transparent to-transparent" aria-hidden />
      </div>

      {/* Accent photo with sparks */}
      <Sparks className="absolute -left-14 -top-10 hidden w-10 -rotate-12 text-violet-500 sm:block" />
      <img
        src="/images/hero-2.jpg"
        alt=""
        aria-hidden
        className="absolute -left-4 -top-8 hidden size-32 -rotate-[10deg] rounded-3xl border-[6px] border-white object-cover shadow-xl shadow-violet-900/25 sm:block lg:size-40"
      />

      {/* Selling fast alert */}
      {sellingFast && (
        <a
          href="#events"
          onClick={(e) => {
            e.preventDefault();
            onBook(sellingFast);
          }}
          className="absolute -right-2 top-8 hidden max-w-[17rem] animate-pop items-center gap-3 rounded-2xl bg-white/95 p-3 pr-3.5 shadow-xl shadow-zinc-900/10 ring-1 ring-black/5 backdrop-blur-md transition hover:-translate-y-0.5 sm:flex lg:-right-4"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-500">
            <BoltIcon className="size-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-xs font-bold text-amber-600">Selling fast · {sellingFast.seatsAvailable} left</span>
            <span className="block truncate text-sm font-bold text-zinc-900">{sellingFast.name}</span>
          </span>
          <ArrowRightIcon className="size-4 shrink-0 text-zinc-500" />
        </a>
      )}

      {nextUp && <NextUpCard event={nextUp} onBook={onBook} />}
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
          <p className="mt-1.5 truncate text-lg font-extrabold text-zinc-900">{event.name}</p>
          <p className="truncate text-sm text-zinc-500">
            {event.venue} · {time} · {formatPrice(event.ticketPrice)}
          </p>
        </div>
        <Button onClick={() => onBook(event)} className="shrink-0 px-5 py-3">
          Book now
        </Button>
      </div>
    </div>
  );
}

/** Compact horizontal cards for the three events most worth a look right now. */
export function TrendingEvents({
  events,
  onBook,
  onViewAll,
}: {
  events: EventItem[] | null;
  onBook: (event: EventItem) => void;
  onViewAll: () => void;
}) {
  const trending = (events ?? []).filter((e) => bookability(e).canBook).slice(0, 3);
  if (events && trending.length === 0) return null;
  return (
    <section aria-labelledby="trending-heading">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 id="trending-heading" className="text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl">
          <span aria-hidden>🔥</span> Trending events
        </h2>
        <button onClick={onViewAll} className="inline-flex items-center gap-1.5 text-sm font-bold text-violet-700 hover:text-violet-800">
          View all <ArrowRightIcon className="size-4" />
        </button>
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {events
          ? trending.map((e) => <TrendingCard key={e.id} event={e} onBook={onBook} />)
          : Array.from({ length: 3 }, (_, i) => <div key={i} className="h-44 animate-pulse rounded-3xl bg-zinc-100" />)}
      </div>
    </section>
  );
}

function TrendingCard({ event, onBook }: { event: EventItem; onBook: (event: EventItem) => void }) {
  const { day, month, time, weekday } = dateParts(event.dateTime);
  const low = event.seatsAvailable <= LOW_STOCK_THRESHOLD;
  return (
    <article className="flex gap-4 rounded-3xl bg-white p-3 shadow-sm ring-1 ring-zinc-200/70 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-violet-900/10">
      <img src={eventImage(event)} alt="" className="h-40 w-32 shrink-0 rounded-2xl object-cover sm:w-36" />
      <div className="flex min-w-0 flex-1 flex-col py-1 pr-1">
        <div>
          <CategoryBadge category={event.category} />
        </div>
        <h3 className="mt-2 truncate text-lg font-extrabold text-zinc-900">{event.name}</h3>
        <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-zinc-500">
          <MapPinIcon className="size-4 shrink-0" />
          <span className="truncate">{event.venue}</span>
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-zinc-500">
          <CalendarIcon className="size-4 shrink-0" />
          {month.charAt(0) + month.slice(1).toLowerCase()} {day}, {weekday} · {time}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <p className="text-xl font-extrabold text-zinc-900">{formatPrice(event.ticketPrice)}</p>
            <p className={`flex items-center gap-1.5 text-xs font-semibold ${low ? 'text-rose-600' : 'text-emerald-600'}`}>
              <span className={`size-1.5 rounded-full ${low ? 'bg-rose-500' : 'bg-emerald-500'}`} />
              {low ? `Almost sold out · ${event.seatsAvailable} left` : `${event.seatsAvailable.toLocaleString('en-IN')} seats available`}
            </p>
          </div>
          <button
            onClick={() => onBook(event)}
            aria-label={`Book ${event.name}`}
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-600 text-white shadow-md shadow-violet-600/30 transition hover:bg-violet-700"
          >
            <ArrowRightIcon className="size-5" />
          </button>
        </div>
      </div>
    </article>
  );
}
