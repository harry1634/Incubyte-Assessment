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

  const legend = (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-zinc-500">
      <Legend className="bg-white ring-1 ring-violet-300" label="Available" />
      <Legend className="bg-violet-600" label="Your pick" />
      <Legend className="bg-zinc-200" label="Taken" />
      <span>
        {map.seatsAvailable.toLocaleString('en-IN')} of {map.totalSeats.toLocaleString('en-IN')} free
      </span>
    </div>
  );

  if (map.layout === 'bowl') {
    return (
      <div className="rounded-3xl bg-zinc-50 p-3 ring-1 ring-zinc-200/70 sm:p-5">
        <StadiumBowl map={map} taken={taken} chosen={chosen} onToggle={onToggle} />
        {legend}
      </div>
    );
  }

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

      {legend}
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

/* ---------- Stadium bowl ---------- */

const PITCH_RX = 185;
const PITCH_RY = 118;
// Rings step out further sideways than up and down, so a big bowl uses the
// dialog's width instead of being squeezed by its height.
const STEP_X = 20;
const STEP_Y = 15;
const GANGWAY = (9 * Math.PI) / 180;
const STANDS = ['North stand', 'East stand', 'South stand', 'West stand'];

/**
 * Where each seat sits: ring r is an ellipse around the pitch, split into four
 * stands (north, east, south, west) by gangways at the corners. Seat 1 starts
 * at the west end of the north stand and numbering runs clockwise.
 */
function bowlPositions(rows: SeatMap['rows']) {
  const out: { seat: string; x: number; y: number }[] = [];
  rows.forEach((row, r) => {
    const rx = PITCH_RX + r * STEP_X;
    const ry = PITCH_RY + r * STEP_Y;
    const n = row.seats.length;
    for (let stand = 0; stand < 4; stand += 1) {
      const from = Math.round((stand * n) / 4);
      const to = Math.round(((stand + 1) * n) / 4);
      const m = to - from;
      const centre = -Math.PI / 2 + (stand * Math.PI) / 2;
      const start = centre - Math.PI / 4 + GANGWAY / 2;
      const span = Math.PI / 2 - GANGWAY;
      for (let j = 0; j < m; j += 1) {
        const angle = start + ((j + 0.5) * span) / m;
        out.push({ seat: row.seats[from + j], x: rx * Math.cos(angle), y: ry * Math.sin(angle) });
      }
    }
  });
  return out;
}

function StadiumBowl({
  map,
  taken,
  chosen,
  onToggle,
}: {
  map: SeatMap;
  taken: Set<string>;
  chosen: Set<string>;
  onToggle: (seat: string) => void;
}) {
  const rings = map.rows.length;
  const lastRx = PITCH_RX + (rings - 1) * STEP_X;
  const lastRy = PITCH_RY + (rings - 1) * STEP_Y;
  // Text is sized against the drawing, so it stays legible however far the
  // SVG is scaled down to fit a big bowl.
  const font = Math.max(10, lastRy / 16);
  const bowlRx = lastRx + 16;
  const bowlRy = lastRy + 16;
  const margin = font * 2.2;
  const seats = bowlPositions(map.rows);
  // Ring letters sit in the north-west gangway; on big bowls every other one.
  const labelAngle = (-3 * Math.PI) / 4;
  const ringLabelEvery = rings > 12 ? 2 : 1;
  const ringFont = Math.min(font * 0.8, STEP_Y * 1.1);
  // Sized so its corners clear the first ring at the gangways.
  const pitchW = 232;
  const pitchH = 140;
  const line = { fill: 'none', stroke: '#fff', strokeOpacity: 0.8, strokeWidth: 2 };

  return (
    <svg
      viewBox={`${-bowlRx - margin} ${-bowlRy - margin} ${(bowlRx + margin) * 2} ${(bowlRy + margin) * 2}`}
      className="mx-auto block max-h-[56vh] w-full"
      role="group"
      aria-label={`Stadium seating, ${rings} rings around the pitch`}
    >
      {/* Concourse and stands */}
      <ellipse rx={bowlRx} ry={bowlRy} className="fill-zinc-100 stroke-zinc-200" strokeWidth={2} />

      {/* Pitch */}
      <g aria-hidden>
        <defs>
          <pattern id="pitch-stripes" width="36" height="10" patternUnits="userSpaceOnUse">
            <rect width="18" height="10" fill="#16a34a" />
            <rect x="18" width="18" height="10" fill="#15803d" />
          </pattern>
        </defs>
        <rect x={-pitchW / 2 - 8} y={-pitchH / 2 - 8} width={pitchW + 16} height={pitchH + 16} rx={10} fill="url(#pitch-stripes)" />
        <rect x={-pitchW / 2} y={-pitchH / 2} width={pitchW} height={pitchH} {...line} />
        <line x1={0} y1={-pitchH / 2} x2={0} y2={pitchH / 2} {...line} />
        <circle r={pitchH / 4} {...line} />
        <rect x={-pitchW / 2} y={-pitchH / 4} width={pitchW / 7} height={pitchH / 2} {...line} />
        <rect x={pitchW / 2 - pitchW / 7} y={-pitchH / 4} width={pitchW / 7} height={pitchH / 2} {...line} />
      </g>
      <text
        y={pitchH / 2 - 10}
        textAnchor="middle"
        fontSize={font * 0.8}
        className="fill-[#fff] font-bold uppercase tracking-[0.3em]"
      >
        Pitch
      </text>

      {/* Stand names, in the margin outside the bowl */}
      {STANDS.map((name, i) => {
        const a = -Math.PI / 2 + (i * Math.PI) / 2;
        const x = (bowlRx + margin / 2) * Math.cos(a);
        const y = (bowlRy + margin / 2) * Math.sin(a);
        const turn = i === 1 ? 90 : i === 3 ? -90 : 0;
        return (
          <text
            key={name}
            x={x}
            y={y}
            dominantBaseline="central"
            textAnchor="middle"
            fontSize={font}
            transform={turn ? `rotate(${turn} ${x} ${y})` : undefined}
            className="fill-zinc-400 font-bold uppercase tracking-[0.25em]"
            aria-hidden
          >
            {name}
          </text>
        );
      })}

      {/* Ring letters */}
      {map.rows.map((row, r) =>
        r % ringLabelEvery === 0 || r === rings - 1 ? (
          <text
            key={row.label}
            x={(PITCH_RX + r * STEP_X) * Math.cos(labelAngle)}
            y={(PITCH_RY + r * STEP_Y) * Math.sin(labelAngle)}
            dominantBaseline="central"
            textAnchor="middle"
            fontSize={ringFont}
            className="fill-zinc-400 font-bold"
            aria-hidden
          >
            {row.label}
          </text>
        ) : null,
      )}

      {/* Seats */}
      {seats.map(({ seat, x, y }) => {
        const isTaken = taken.has(seat);
        const isChosen = chosen.has(seat);
        const activate = () => !isTaken && onToggle(seat);
        return (
          <circle
            key={seat}
            cx={x}
            cy={y}
            r={isChosen ? 7 : 6}
            role="button"
            tabIndex={isTaken ? -1 : 0}
            aria-label={`Seat ${seat}${isTaken ? ', taken' : isChosen ? ', selected' : ''}`}
            aria-pressed={isChosen}
            aria-disabled={isTaken}
            onClick={activate}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                activate();
              }
            }}
            className={`outline-none transition ${
              isTaken
                ? 'cursor-not-allowed fill-zinc-300 stroke-zinc-300'
                : isChosen
                  ? 'cursor-pointer fill-violet-600 stroke-violet-300'
                  : 'cursor-pointer fill-white stroke-violet-400 hover:fill-violet-200 focus-visible:fill-violet-200 focus-visible:stroke-violet-700'
            }`}
            strokeWidth={isChosen ? 3 : 1.5}
          >
            <title>{isTaken ? `${seat} is taken` : seat}</title>
          </circle>
        );
      })}
    </svg>
  );
}
