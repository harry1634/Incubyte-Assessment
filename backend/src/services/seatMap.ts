/**
 * Seat maps are derived, not stored: an event with N seats in total is laid
 * out as rows A, B, C… of up to 30 seats, roughly twice as wide as deep.
 * Only seats that are actually held are stored (BookedSeat), so adding seats
 * to an event simply grows the map.
 */

/** Above this many seats a map stops being useful, so the event is general admission. */
export const GENERAL_ADMISSION_THRESHOLD = 1500;

export interface SeatRow {
  label: string;
  seats: string[];
}

/** A, B, …, Z, AA, AB, … */
export function rowLabel(index: number): string {
  let label = '';
  for (let n = index; n >= 0; n = Math.floor(n / 26) - 1) label = String.fromCharCode(65 + (n % 26)) + label;
  return label;
}

export function buildRows(totalSeats: number): SeatRow[] {
  if (totalSeats <= 0) return [];
  const perRow = Math.min(30, Math.max(6, Math.ceil(Math.sqrt(totalSeats * 2))));
  const rows: SeatRow[] = [];
  for (let start = 0, r = 0; start < totalSeats; start += perRow, r += 1) {
    const label = rowLabel(r);
    const count = Math.min(perRow, totalSeats - start);
    rows.push({ label, seats: Array.from({ length: count }, (_, i) => `${label}${i + 1}`) });
  }
  return rows;
}

export const isGeneralAdmission = (totalSeats: number) => totalSeats > GENERAL_ADMISSION_THRESHOLD;
