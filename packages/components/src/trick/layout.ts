import { cardName, isRank, isSuit, type Suit } from '../card/faces.ts';

/**
 * Where each seat's card sits, and what is said about the trick, as plain data so tests can check
 * it without a browser (briefs/trick.md). The seat arrangement is one function for four and six
 * seats: you at the bottom, then clockwise in seat order.
 */
export interface PlayedCard {
  rank: number;
  suit: Suit;
}
export interface Play {
  seat: number;
  card: PlayedCard;
}

/** Plays as sent: `[{ seat, card: { rank, suit } }]`. What is not a play, or repeats a seat, is left out. */
export function cleanPlays(input: unknown, seats: number): Play[] {
  if (!Array.isArray(input)) return [];
  const out: Play[] = [];
  for (const item of input as unknown[]) {
    if (typeof item !== 'object' || item === null) continue;
    const { seat, card } = item as { seat?: unknown; card?: unknown };
    if (typeof seat !== 'number' || !Number.isInteger(seat) || seat < 0 || seat >= seats) continue;
    if (out.some((p) => p.seat === seat)) continue;
    if (typeof card !== 'object' || card === null) continue;
    const { rank, suit } = card as { rank?: unknown; suit?: unknown };
    if (!isRank(rank) || !isSuit(suit)) continue;
    out.push({ seat, card: { rank, suit } });
  }
  return out;
}

export const cleanSeats = (seats: unknown): 4 | 6 => (seats === 6 ? 6 : 4);

/** A seat index that is a seat at this table, or none. */
export const seatOrNone = (value: unknown, seats: number): number | null =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < seats
    ? value
    : null;

/** How many places clockwise from `you`: 0 is you, at the bottom. */
export const relativeSeat = (seat: number, you: number, seats: number): number =>
  (((seat - you) % seats) + seats) % seats;

/**
 * The centre of a seat's slot as fractions (0 to 1) of the table's width and height, y down.
 * Four seats make a cross (bottom, left, top, right); six spread round the same ellipse.
 */
export function slotPosition(relative: number, seats: number): { x: number; y: number } {
  const angle = (relative * 2 * Math.PI) / seats;
  return {
    x: round(0.5 - 0.3 * Math.sin(angle)),
    y: round(0.5 + (seats === 6 ? 0.3 : 0.28) * Math.cos(angle)),
  };
}

/** The table's height in card widths: taller at six seats so names and marks do not collide. */
export const tableHeight = (seats: number): number => (seats === 6 ? 7.6 : 5.95);
const round = (n: number): number => Math.round(n * 1000) / 1000;

const lower = (name: string): string => name.charAt(0).toLowerCase() + name.slice(1);

/** "Sam played the jack of hearts, led." The name of a seat is the app's, else "Seat 2". */
export function playSentence(name: string, card: PlayedCard, led: boolean, won: boolean): string {
  const words = lower(
    cardName({
      rank: card.rank,
      suit: card.suit,
      down: false,
      selected: false,
      disabled: false,
      mark: 'none',
    }),
  );
  const extra = [led ? 'led' : '', won ? 'won the trick' : ''].filter((x) => x !== '');
  return [`${name} played the ${words}`, ...extra].join(', ') + '.';
}

export const seatName = (names: unknown, seat: number, you: number): string => {
  const given =
    typeof names === 'object' && names !== null
      ? (names as Record<number, unknown>)[seat]
      : undefined;
  if (typeof given === 'string' && given.trim() !== '') return given.trim();
  return seat === you ? 'You' : `Seat ${String(seat + 1)}`;
};

/** Said once when a trick completes: "Pat won the trick with the ace of hearts." */
export function wonSentence(name: string, card: PlayedCard | undefined): string {
  if (!card) return `${name} won the trick.`;
  const words = lower(
    cardName({
      rank: card.rank,
      suit: card.suit,
      down: false,
      selected: false,
      disabled: false,
      mark: 'none',
    }),
  );
  return `${name} won the trick with the ${words}.`;
}
