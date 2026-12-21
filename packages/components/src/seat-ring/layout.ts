/**
 * What the ring works out so apps need not: who is whose partner, and which grid cell each seat
 * takes. Plain data so tests can check it without a browser (briefs/seat-ring.md).
 */
export interface Player {
  name: string;
  away: boolean;
  sittingOut: boolean;
  dealer: boolean;
  cards: number | null;
}

export const cleanSeats = (seats: unknown): 4 | 6 => (seats === 6 ? 6 : 4);

/** A seat that is a seat at this table, or none. */
export const seatOrNone = (value: unknown, seats: number): number | null =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < seats
    ? value
    : null;

/** How many places clockwise from `you`: 0 is you, at the bottom. */
export const relativeSeat = (seat: number, you: number, seats: number): number =>
  (((seat - you) % seats) + seats) % seats;

/** Partners sit an even number of places from you, never you: across at four, alternating at six. */
export const isPartner = (seat: number, you: number, seats: number): boolean => {
  const r = relativeSeat(seat, you, seats);
  return r !== 0 && r % 2 === 0;
};

/**
 * The grid area of a seat, by places clockwise from you. Four seats make a cross; six put two on
 * each side. The same names are used by the stylesheet.
 */
export function areaName(relative: number, seats: number): string {
  if (seats === 6) return ['b', 'll', 'ul', 't', 'ur', 'lr'][relative] ?? 'b';
  return ['b', 'l', 't', 'r'][relative] ?? 'b';
}

const str = (v: unknown): string => (typeof v === 'string' ? v : '');
const flag = (v: unknown): boolean => v === true;

/** One entry of the protocol's `players`; null or missing is an empty seat. */
export function cleanPlayer(input: unknown): Player {
  if (typeof input !== 'object' || input === null) {
    return { name: '', away: false, sittingOut: false, dealer: false, cards: null };
  }
  const p = input as Record<string, unknown>;
  const cards = p.cards;
  return {
    name: str(p.name),
    away: flag(p.away),
    sittingOut: flag(p.sitting_out),
    dealer: flag(p.dealer),
    cards: typeof cards === 'number' && Number.isInteger(cards) && cards >= 0 ? cards : null,
  };
}

/** `acting` is a list of seats; anything else in it is dropped. */
export function cleanActing(input: unknown, seats: number): number[] {
  if (!Array.isArray(input)) return [];
  const out: number[] = [];
  for (const v of input as unknown[]) {
    const s = seatOrNone(v, seats);
    if (s !== null && !out.includes(s)) out.push(s);
  }
  return out;
}

/** Seats in the order a screen reader meets them: you first, then clockwise. */
export const readingOrder = (you: number, seats: number): number[] =>
  Array.from({ length: seats }, (_, i) => (you + i) % seats);
