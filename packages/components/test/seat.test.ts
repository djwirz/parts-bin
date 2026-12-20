import { describe, expect, it } from 'vitest';
import { accessibleName, knownCount, type SeatFacts } from '../src/seat/seat.ts';

const base: SeatFacts = {
  name: 'Sam',
  you: false,
  partner: false,
  dealer: false,
  acting: false,
  away: false,
  sittingOut: false,
  cards: null,
  status: '',
};
const name = (over: Partial<SeatFacts>): string => accessibleName({ ...base, ...over });

describe('seat accessible name', () => {
  it('is the name alone for a plain seat', () => {
    expect(name({})).toBe('Sam');
  });

  it("follows the brief's order", () => {
    expect(name({ partner: true, dealer: true, cards: 4 })).toBe('Sam, partner, dealer, 4 cards');
    expect(
      name({
        you: true,
        partner: true,
        dealer: true,
        away: true,
        sittingOut: true,
        cards: 1,
        status: 'has the dice',
      }),
    ).toBe('Sam, you, partner, dealer, away, sitting out, 1 card, has the dice');
  });

  it('says whose turn it is', () => {
    expect(name({ acting: true })).toBe('Sam, their turn');
    expect(name({ acting: true, you: true })).toBe('Sam, you, your turn');
  });

  it('calls an empty seat Empty and says nothing else about it', () => {
    expect(name({ name: '', dealer: true, cards: 3 })).toBe('Empty');
    expect(name({ name: '   ' })).toBe('Empty');
  });

  it('keeps a long name whole', () => {
    expect(name({ name: 'A very long name indeed' })).toBe('A very long name indeed');
  });
});

describe('seat card count', () => {
  it('says 0 cards for a known zero', () => {
    expect(name({ cards: 0 })).toBe('Sam, 0 cards');
  });

  it('hides a count that is not known, never drawing it as 0', () => {
    expect(name({ cards: null })).toBe('Sam');
    expect(knownCount(null)).toBe(false);
    expect(knownCount(Number.NaN)).toBe(false);
    expect(knownCount(-1)).toBe(false);
    expect(knownCount(2.5)).toBe(false);
    expect(knownCount(0)).toBe(true);
    expect(knownCount(5)).toBe(true);
  });
});
