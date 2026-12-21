import { describe, expect, it } from 'vitest';
import {
  aloneAt,
  bidOptions,
  bidWords,
  findBid,
  openNumbers,
  openRange,
  settleNumber,
  trumpsAt,
  type Bid,
  type LegalMove,
  type Trump,
} from '../src/bid-picker/bids.ts';

const SUITS: Trump[] = ['C', 'D', 'H', 'S', null];
const bid = (tricks: number, trump: Trump, alone = false): LegalMove => ({
  kind: 'bid',
  bid: { tricks, trump, alone },
  card: null,
  count: null,
});
const pass: LegalMove = { kind: 'pass', bid: null, card: null, count: null };

/** What the server lists at the opening, with the default settings: 1 to 10, and alone at 10. */
const opening = (): LegalMove[] => [
  pass,
  ...Array.from({ length: 10 }, (_, i) => SUITS.map((t) => bid(i + 1, t))).flat(),
  ...SUITS.map((t) => bid(10, t, true)),
];
/** After a plain 10 (alone outranks it): only alone bids at 10. */
const afterPlainTen = (): LegalMove[] => [pass, ...SUITS.map((t) => bid(10, t, true))];
/** After 6 hearts: 7 to 10, and alone at 10. */
const afterSix = (): LegalMove[] =>
  opening().filter((e) => e.kind === 'pass' || (e.bid?.tricks ?? 0) > 6);

describe('what is legal', () => {
  it('reads only the listed entries', () => {
    const o = bidOptions(afterSix());
    expect(o.canPass).toBe(true);
    expect(openNumbers(o)).toEqual([7, 8, 9, 10]);
  });
  it('is nothing for null (not known) and [] (not your turn)', () => {
    for (const legal of [null, undefined, []]) {
      const o = bidOptions(legal);
      expect(o).toEqual({ canPass: false, bids: [] });
      expect(openNumbers(o)).toEqual([]);
    }
  });
  it('can be pass only', () => {
    const o = bidOptions([pass]);
    expect(o.canPass).toBe(true);
    expect(openNumbers(o)).toEqual([]);
  });
});

describe('alone', () => {
  it('is not offered below 10, optional at 10 at the opening', () => {
    const o = bidOptions(opening());
    expect(aloneAt(o, 7)).toBe('none');
    expect(aloneAt(o, 10)).toBe('optional');
  });
  it('is the only kind at 10 after a plain 10, and the trumps are still there to choose', () => {
    const o = bidOptions(afterPlainTen());
    expect(openNumbers(o)).toEqual([10]);
    expect(aloneAt(o, 10)).toBe('only');
    expect(trumpsAt(o, 10, true)).toEqual(SUITS);
    // The page's picker looked here for plain bids and found none.
    expect(trumpsAt(o, 10, false)).toEqual([]);
  });
  it('is not offered where it is not listed (alone_outranks_ten off, after a plain 10)', () => {
    const o = bidOptions([pass]);
    expect(aloneAt(o, 10)).toBe('none');
  });
});

describe('trumps and the bid', () => {
  it('lists only trumps with a legal bid at that number and alone setting, in display order', () => {
    const o = bidOptions([pass, bid(8, 'H'), bid(8, null), bid(8, 'C')]);
    expect(trumpsAt(o, 8, false)).toEqual(['C', 'H', null]);
    expect(trumpsAt(o, 9, false)).toEqual([]);
  });
  it('finds the listed bid or nothing, never builds one', () => {
    const o = bidOptions(afterPlainTen());
    expect(findBid(o, 10, true, 'S')).toEqual<Bid>({ tricks: 10, trump: 'S', alone: true });
    expect(findBid(o, 10, false, 'S')).toBeNull();
    expect(findBid(o, 9, false, 'S')).toBeNull();
    expect(findBid(o, 10, true, undefined)).toBeNull();
    expect(findBid(o, null, true, 'S')).toBeNull();
    expect(findBid(o, 10, true, null)).toEqual<Bid>({ tricks: 10, trump: null, alone: true });
  });
});

describe('settling a choice when legal changes', () => {
  it('starts at the lowest open number', () => {
    expect(settleNumber([7, 8, 9, 10], null)).toBe(7);
  });
  it('keeps an open number, or moves up to the next open one', () => {
    expect(settleNumber([7, 8, 9, 10], 8)).toBe(8);
    expect(settleNumber([7, 8, 9, 10], 4)).toBe(7);
    expect(settleNumber([10], 8)).toBe(10);
  });
  it('falls back to the lowest when nothing is above, and to null when nothing is open', () => {
    expect(settleNumber([3, 4], 9)).toBe(3);
    expect(settleNumber([], 5)).toBeNull();
  });
});

describe('words', () => {
  it('says a bid', () => {
    expect(bidWords({ tricks: 7, trump: 'H', alone: false })).toBe('7 hearts');
    expect(bidWords({ tricks: 8, trump: null, alone: false })).toBe('8 no-trump');
    expect(bidWords({ tricks: 10, trump: 'S', alone: true })).toBe('10 spades alone');
  });
  it('says what is open', () => {
    expect(openRange([7, 8, 9, 10])).toBe('Open: 7 to 10');
    expect(openRange([10])).toBe('Only 10 is open');
    expect(openRange([7, 9, 10])).toBe('Open: 7, 9 and 10');
    expect(openRange([])).toBe('');
  });
});
