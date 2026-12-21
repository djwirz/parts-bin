/**
 * Which bids the server listed, and what a choice may be. The rules of bidding are not here: every
 * answer comes from the entries of `legal`. Ported from the euchre page's `bidding.ts`, with one
 * change: alone is part of the choice, so a number where only alone bids are legal (after a plain
 * 10) still has trumps to pick.
 */

export type Trump = 'C' | 'D' | 'H' | 'S' | null;

export interface Bid {
  tricks: number;
  trump: Trump;
  alone: boolean;
}

/** One entry of the server's `legal`, as sent. Only `kind` and `bid` are read here. */
export interface LegalMove {
  kind: string;
  bid?: Bid | null;
  card?: unknown;
  count?: number | null;
}

export interface BidOptions {
  canPass: boolean;
  /** Every legal bid, as the server listed it. */
  bids: Bid[];
}

/** The order the trumps are shown in. */
export const TRUMPS: readonly Trump[] = ['C', 'D', 'H', 'S', null];

export function bidOptions(legal: readonly LegalMove[] | null | undefined): BidOptions {
  const entries = legal ?? [];
  return {
    canPass: entries.some((entry) => entry.kind === 'pass'),
    bids: entries.flatMap((entry) => (entry.kind === 'bid' && entry.bid ? [entry.bid] : [])),
  };
}

/** The numbers that have at least one legal bid, lowest first. */
export function openNumbers(options: BidOptions): number[] {
  return [...new Set(options.bids.map((bid) => bid.tricks))].sort((a, b) => a - b);
}

export type AloneKind = 'none' | 'optional' | 'only';

/** Whether alone is not offered at this number, may be switched, or is the only kind there. */
export function aloneAt(options: BidOptions, tricks: number): AloneKind {
  const at = options.bids.filter((bid) => bid.tricks === tricks);
  const alone = at.some((bid) => bid.alone);
  const plain = at.some((bid) => !bid.alone);
  if (alone && plain) return 'optional';
  return alone ? 'only' : 'none';
}

/** The trumps legal at this number and alone setting, in display order. */
export function trumpsAt(options: BidOptions, tricks: number, alone: boolean): Trump[] {
  return TRUMPS.filter((trump) =>
    options.bids.some((bid) => bid.tricks === tricks && bid.alone === alone && bid.trump === trump),
  );
}

/** The legal bid the choice names, or null if it names none (so nothing can be sent). */
export function findBid(
  options: BidOptions,
  tricks: number | null,
  alone: boolean,
  trump: Trump | undefined,
): Bid | null {
  if (tricks === null || trump === undefined) return null;
  return (
    options.bids.find(
      (bid) => bid.tricks === tricks && bid.alone === alone && bid.trump === trump,
    ) ?? null
  );
}

/** The open number a choice becomes when `legal` changes: the lowest open one at or above it. */
export function settleNumber(numbers: readonly number[], wanted: number | null): number | null {
  if (numbers.length === 0) return null;
  if (wanted === null) return numbers[0] ?? null;
  return numbers.find((n) => n >= wanted) ?? numbers[0] ?? null;
}

const SUIT_WORD = { C: 'clubs', D: 'diamonds', H: 'hearts', S: 'spades' } as const;
export const SUIT_GLYPH = { C: '\u2663', D: '\u2666', H: '\u2665', S: '\u2660' } as const;

export const trumpWord = (trump: Trump): string => (trump === null ? 'no-trump' : SUIT_WORD[trump]);

export function bidWords(bid: Bid): string {
  return `${String(bid.tricks)} ${trumpWord(bid.trump)}${bid.alone ? ' alone' : ''}`;
}

/** What is open, in words: "Open: 7 to 10", "Open: 7, 9 and 10", "Only 10 is open". */
export function openRange(numbers: readonly number[]): string {
  const first = numbers[0];
  const last = numbers[numbers.length - 1];
  if (first === undefined || last === undefined) return '';
  if (numbers.length === 1) return `Only ${String(first)} is open`;
  if (last - first + 1 === numbers.length) return `Open: ${String(first)} to ${String(last)}`;
  return `Open: ${numbers.slice(0, -1).join(', ')} and ${String(last)}`;
}
