/**
 * What a card says and where its marks sit, as plain data so tests can check it without a browser
 * (briefs/card.md). A card is the protocol's own `{rank, suit}`: rank 7 to 14 (11 jack, 12 queen,
 * 13 king, 14 ace) and suit `C`, `D`, `H` or `S`.
 */
export type Suit = 'C' | 'D' | 'H' | 'S';
export type Size = 'hand' | 'trick' | 'mini';
export type Mark = 'none' | 'winner' | 'lead';

export const SUITS: readonly Suit[] = ['C', 'D', 'H', 'S'];

const SUIT_WORD: Record<Suit, string> = {
  C: 'clubs',
  D: 'diamonds',
  H: 'hearts',
  S: 'spades',
};
const RANK_LABEL: Record<number, string> = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
const RANK_WORD: Record<number, string> = { 11: 'Jack', 12: 'Queen', 13: 'King', 14: 'Ace' };

export const isSuit = (value: unknown): value is Suit =>
  typeof value === 'string' && (SUITS as readonly string[]).includes(value);

export const isRank = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 7 && value <= 14;

/** What is drawn in the corner: 7 to 10 as the numeral, 11 to 14 as J, Q, K, A. */
export const rankLabel = (rank: number): string => RANK_LABEL[rank] ?? String(rank);

export const suitWord = (suit: Suit): string => SUIT_WORD[suit];

export interface CardFacts {
  rank: unknown;
  suit: unknown;
  down: boolean;
  selected: boolean;
  disabled: boolean;
  mark: Mark;
}

/** "Jack of hearts", "10 of clubs", "Card, face down"; state follows in words. */
export function cardName(card: CardFacts): string {
  if (card.down) return 'Card, face down';
  if (!isRank(card.rank) || !isSuit(card.suit)) return 'Unknown card';
  const parts = [`${RANK_WORD[card.rank] ?? String(card.rank)} of ${suitWord(card.suit)}`];
  if (card.selected) parts.push('selected');
  if (card.disabled) parts.push('not playable');
  if (card.mark === 'winner') parts.push('won the trick');
  if (card.mark === 'lead') parts.push('led the trick');
  return parts.join(', ');
}

/** Marks are drawn on a 50 by 70 board; the SVG scales it to the card's width. */
export const BOARD = { width: 50, height: 70 } as const;

export interface Place {
  x: number;
  y: number;
  /** Font size in board units (text) or scale of the 24-unit suit shape (marks). */
  size: number;
}
export interface Layout {
  /** Where the rank sits (and, unless `single`, its upside-down twin). */
  rank: Place;
  /** The large suit mark. */
  suit: Place;
  /** At mini there is one index only: no second corner. */
  single: boolean;
}

/**
 * Look B, the large-suit face. At `hand` and `trick` the rank is small in two opposite corners;
 * at `mini` it is one larger index over the suit, and a 10 gets a smaller font so it does not clip.
 */
export function layout(size: Size, rank: number): Layout {
  const long = rankLabel(rank).length > 1;
  if (size === 'mini') {
    return {
      rank: { x: 25, y: 15, size: long ? 19 : 22 },
      suit: { x: 25, y: 46, size: 1.35 },
      single: true,
    };
  }
  return {
    rank: { x: 9.5, y: 12, size: long ? 11 : 12 },
    suit: { x: 25, y: 40, size: 1.5 },
    single: false,
  };
}

/** Suit shapes in a 24 by 24 box. One outline each, so a suit never rests on colour. */
export const SUIT_PATH: Record<Suit, string> = {
  S: 'M12 2C12 2 3.5 8.5 3.5 14.3C3.5 17.2 5.6 19 8 19C9.6 19 10.9 18.3 11.5 17.2C11.4 19.4 10.6 20.9 9 22H15C13.4 20.9 12.6 19.4 12.5 17.2C13.1 18.3 14.4 19 16 19C18.4 19 20.5 17.2 20.5 14.3C20.5 8.5 12 2 12 2Z',
  H: 'M12 21.5C12 21.5 2.8 15 2.8 8.7C2.8 5.7 5 3.7 7.6 3.7C9.5 3.7 11.1 4.7 12 6.3C12.9 4.7 14.5 3.7 16.4 3.7C19 3.7 21.2 5.7 21.2 8.7C21.2 15 12 21.5 12 21.5Z',
  D: 'M12 1.8L20 12L12 22.2L4 12Z',
  C: 'M12 2.8a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9ZM6.9 9.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9ZM17.1 9.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0-9ZM10.8 13L9 22H15L13.2 13Z',
};
