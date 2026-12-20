/**
 * The hand's rules as plain data, so tests can check them without a browser (briefs/hand.md).
 * A card is the protocol's `{rank, suit}`; an entry of `legal` is `{ kind, card, count, ... }`, as
 * the server sends it. The hand never decides what is legal: it only reads `legal`.
 */
export interface HandCard {
  rank: number;
  suit: string;
}
export interface LegalEntry {
  kind: string;
  card?: HandCard | null;
  count?: number | null;
}

export const isHandCard = (value: unknown): value is HandCard =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as HandCard).rank === 'number' &&
  typeof (value as HandCard).suit === 'string';

/** Cards as sent; anything that is not a card is left out, never guessed at. */
export const cleanCards = (input: unknown): HandCard[] =>
  Array.isArray(input)
    ? (input as unknown[]).filter(isHandCard).map((c) => ({ rank: c.rank, suit: c.suit }))
    : [];

export const cleanLegal = (input: unknown): LegalEntry[] =>
  Array.isArray(input)
    ? (input as unknown[]).filter(
        (e): e is LegalEntry => typeof e === 'object' && e !== null && 'kind' in e,
      )
    : [];

export const sameCard = (a: HandCard, b: HandCard): boolean =>
  a.rank === b.rank && a.suit === b.suit;

/**
 * The positions in `cards` that may be played: those whose card appears as a `play` entry of
 * `legal`. Two identical cards (a double deck) are both playable when one is, and they stay two
 * positions: a card is identified by its position, and `pb-play` sends the `{rank, suit}`.
 */
export function playable(cards: readonly HandCard[], legal: readonly LegalEntry[]): number[] {
  const plays = legal.filter((e) => e.kind === 'play' && isHandCard(e.card));
  return cards.flatMap((card, i) =>
    plays.some((p) => isHandCard(p.card) && sameCard(p.card, card)) ? [i] : [],
  );
}

/** How many to choose: the app's `choose`, else the `count` of a `give` or `discard` entry. */
export function chooseCount(choose: unknown, legal: readonly LegalEntry[]): number {
  if (typeof choose === 'number' && Number.isInteger(choose) && choose > 0) return choose;
  const entry = legal.find(
    (e) => (e.kind === 'give' || e.kind === 'discard') && typeof e.count === 'number',
  );
  return typeof entry?.count === 'number' && entry.count > 0 ? entry.count : 0;
}

/** Press toggles a position; a card cannot be added once `max` are chosen. Order is kept. */
export function toggle(selected: readonly number[], index: number, max: number): number[] {
  if (selected.includes(index)) return selected.filter((i) => i !== index);
  return selected.length >= max ? [...selected] : [...selected, index].sort((a, b) => a - b);
}

export const countLine = (chosen: number, max: number): string =>
  `${String(chosen)} of ${String(max)} chosen`;

export const handName = (count: number): string =>
  `Your hand, ${String(count)} ${count === 1 ? 'card' : 'cards'}`;

/** Where the next card starts, if the cards are as wide as they can be on `width`. */
export function overlapStep(width: number, count: number, cardWidth: number, gap: number): number {
  if (count <= 1) return cardWidth + gap;
  return Math.min(cardWidth + gap, (width - cardWidth) / (count - 1));
}

/** The part of a card a finger can press is its step. Under this it takes two presses. */
export const TARGET = 44;
export const needsLift = (step: number): boolean => step < TARGET;

/** Arrow, Home and End move along the order given and stop at the ends. */
export function moveFocus(key: string, from: number, count: number): number | null {
  if (count === 0) return null;
  const last = count - 1;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return Math.min(last, from + 1);
    case 'ArrowLeft':
    case 'ArrowUp':
      return Math.max(0, from - 1);
    case 'Home':
      return 0;
    case 'End':
      return last;
    default:
      return null;
  }
}

/** The same cards in the same order? A new `view` with the same hand keeps the choice. */
export const sameHand = (a: readonly HandCard[], b: readonly HandCard[]): boolean =>
  a.length === b.length && a.every((c, i) => b[i] !== undefined && sameCard(c, b[i]));
