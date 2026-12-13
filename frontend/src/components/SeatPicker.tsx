import type { SeatMap } from '../lib/types';

type Front = 'stage' | 'screen' | 'pitch' | 'curtain';

const frontFor = (category: string): Front =>
  category === 'conference' ? 'screen' : category === 'sports' ? 'pitch' : category === 'theatre' ? 'curtain' : 'stage';

/**
 * Splits a row into blocks separated by aisles, like a real hall. Block size comes
 * from the full row width, so a shorter last row keeps its aisles in line.
 */
function blocks(seats: string[], perRow: number): string[][] {
  const size = perRow >= 14 ? Math.ceil(perRow / 3) : perRow >= 8 ? Math.ceil(perRow / 2) : perRow;
  const out: string[][] = [];
  for (let i = 0; i < seats.length; i += size) out.push(seats.slice(i, i + size));
  return out;
}

/**
 * The seat map: a stage, screen or pitch at the front, then rows A, B, C… of
 * seats split by aisles. Taken seats are disabled; selected seats are pressed.
 */
export function SeatPicker({
  map,
  category,
  selected,
  onToggle,
}: {
  map: SeatMap;
  category: string;
  selected: string[];
  onToggle: (seat: string) => void;
}) {
  const taken = new Set(map.taken);
  const chosen = new Set(selected);
  const front = frontFor(category);
  const perRow = map.rows[0]?.seats.length ?? 0;
  // Wide halls get slightly smaller seats so a whole row fits without scrolling.
  const seatSize = perRow > 24 ? 'size-5 text-[8px]' : perRow > 20 ? 'size-6 text-[9px]' : 'size-7 text-[10px]';
  const seatGap = perRow > 24 ? 'gap-0.5' : 'gap-1';

  return (
    <div className="rounded-3xl bg-zinc-50 p-4 ring-1 ring-zinc-200/70 sm:p-6">
      <FrontOfHouse kind={front} />

      <div className="mt-6 max-h-[42vh] overflow-auto pb-2">
        <div className="mx-auto w-max space-y-1.5 px-1">
          {map.rows.map((row) => (
            <div key={row.label} className="flex items-center gap-3">
              <span className="w-6 text-right text-[11px] font-bold text-zinc-400">{row.label}</span>
              <div className="flex gap-3">
                {blocks(row.seats, perRow).map((block, b) => (
                  <div key={b} className={`flex ${seatGap}`}>
                    {block.map((seat) => {
                      const isTaken = taken.has(seat);
                      const isChosen = chosen.has(seat);
                      const number = seat.slice(row.label.length);
                      return (
                        <button
                          key={seat}
                          type="button"
                          disabled={isTaken}
                          aria-pressed={isChosen}
                          aria-label={`Seat ${seat}${isTaken ? ', taken' : isChosen ? ', selected' : ''}`}
                          title={isTaken ? `${seat} is taken` : seat}
                          onClick={() => onToggle(seat)}
                          className={`grid ${seatSize} place-items-center rounded-t-lg rounded-b-sm font-bold transition ${
                            isTaken
                              ? 'cursor-not-allowed bg-zinc-200 text-zinc-400'
                              : isChosen
                                ? 'scale-110 bg-violet-600 text-white shadow-md shadow-violet-600/40'
                                : 'bg-white text-zinc-500 ring-1 ring-violet-300 hover:-translate-y-0.5 hover:bg-violet-100 hover:text-violet-700'
                          }`}
                        >
                          {isTaken ? '×' : number}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
              <span className="w-6 text-[11px] font-bold text-zinc-400">{row.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-zinc-500">
        <Legend className="bg-white ring-1 ring-violet-300" label="Available" />
        <Legend className="bg-violet-600" label="Your pick" />
        <Legend className="bg-zinc-200" label="Taken" />
        <span>
          {map.seatsAvailable.toLocaleString('en-IN')} of {map.totalSeats.toLocaleString('en-IN')} free
        </span>
      </div>
    </div>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`size-3.5 rounded-t-md rounded-b-sm ${className}`} aria-hidden />
      {label}
    </span>
  );
}

/** What the audience faces. Colours are fixed so it reads the same in both themes. */
function FrontOfHouse({ kind }: { kind: Front }) {
  if (kind === 'pitch') {
    return (
      <div className="mx-auto max-w-md text-center">
        <div className="relative h-20 w-full overflow-hidden rounded-2xl bg-[repeating-linear-gradient(90deg,#16a34a_0_28px,#15803d_28px_56px)] ring-4 ring-[#bbf7d0]/60" aria-hidden>
          <div className="absolute inset-2 rounded-lg border-2 border-[#fff]/70" />
          <div className="absolute inset-y-2 left-1/2 border-l-2 border-[#fff]/70" />
          <div className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#fff]/70" />
        </div>
        <span className="mt-2 block text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400">Pitch</span>
      </div>
    );
  }
  if (kind === 'screen') {
    return (
      <div className="mx-auto max-w-md text-center">
        <div className="h-3 rounded-[50%] bg-gradient-to-r from-[#a5b4fc] via-[#e0e7ff] to-[#a5b4fc] shadow-[0_14px_30px_-6px_rgb(129_140_248/0.7)]" />
        <span className="mt-3 block text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-400">Screen</span>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-md">
      <div
        className={`relative h-14 rounded-b-[50%] shadow-lg ${
          kind === 'curtain'
            ? 'bg-[repeating-linear-gradient(90deg,#9f1239_0_10px,#be123c_10px_20px)] shadow-[#9f1239]/30'
            : 'bg-gradient-to-b from-[#7c3aed] to-[#4c1d95] shadow-[#7c3aed]/40'
        }`}
      >
        <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-[11px] font-bold uppercase tracking-[0.35em] text-[#fff]">
          Stage
        </span>
      </div>
    </div>
  );
}
