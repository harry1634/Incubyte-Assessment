/** Placeholder with the same shape as EventCard, shown while events load. */
export function EventCardSkeleton() {
  return (
    <div className="flex animate-pulse flex-col overflow-hidden rounded-3xl border border-zinc-200/80 bg-white sm:flex-row" aria-hidden>
      <div className="h-44 bg-zinc-200 sm:h-auto sm:w-48" />
      <div className="flex-1 space-y-3 p-6">
        <div className="flex justify-between">
          <div className="h-6 w-24 rounded-lg bg-zinc-100" />
          <div className="h-6 w-28 rounded-lg bg-zinc-100" />
        </div>
        <div className="h-6 w-3/4 rounded-lg bg-zinc-200" />
        <div className="h-4 w-1/2 rounded bg-zinc-100" />
        <div className="h-4 w-full rounded bg-zinc-100" />
        <div className="flex items-end justify-between pt-4">
          <div className="h-8 w-24 rounded-lg bg-zinc-200" />
          <div className="h-11 w-36 rounded-xl bg-zinc-200" />
        </div>
      </div>
    </div>
  );
}
