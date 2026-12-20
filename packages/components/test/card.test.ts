import { describe, expect, it } from 'vitest';
import {
  SUITS,
  SUIT_PATH,
  cardName,
  isRank,
  isSuit,
  layout,
  rankLabel,
  type CardFacts,
} from '../src/card/faces.ts';

const base: CardFacts = {
  rank: 11,
  suit: 'H',
  down: false,
  selected: false,
  disabled: false,
  mark: 'none',
};
const name = (over: Partial<CardFacts>): string => cardName({ ...base, ...over });

describe('card names', () => {
  it('says rank and suit in words', () => {
    expect(name({})).toBe('Jack of hearts');
    expect(name({ rank: 14, suit: 'S' })).toBe('Ace of spades');
    expect(name({ rank: 10, suit: 'C' })).toBe('10 of clubs');
    expect(name({ rank: 13, suit: 'D' })).toBe('King of diamonds');
    expect(name({ rank: 12 })).toBe('Queen of hearts');
  });

  it('has a distinct name for every card of the 60-card deck', () => {
    const names = new Set<string>();
    for (const suit of SUITS)
      for (let rank = 7; rank <= 14; rank += 1) names.add(name({ rank, suit }));
    expect(names.size).toBe(32);
  });

  it('adds state in words, in a fixed order', () => {
    expect(name({ selected: true })).toBe('Jack of hearts, selected');
    expect(name({ disabled: true })).toBe('Jack of hearts, not playable');
    expect(name({ mark: 'winner' })).toBe('Jack of hearts, won the trick');
    expect(name({ mark: 'lead' })).toBe('Jack of hearts, led the trick');
    expect(name({ selected: true, disabled: true, mark: 'lead' })).toBe(
      'Jack of hearts, selected, not playable, led the trick',
    );
  });

  it('never says what a face-down card is, whatever its props', () => {
    expect(name({ down: true })).toBe('Card, face down');
    expect(name({ down: true, selected: true })).toBe('Card, face down');
  });

  it('does not invent a card from a bad rank or suit', () => {
    expect(name({ rank: 6 })).toBe('Unknown card');
    expect(name({ rank: 15 })).toBe('Unknown card');
    expect(name({ rank: null })).toBe('Unknown card');
    expect(name({ suit: 'X' })).toBe('Unknown card');
    expect(name({ suit: '' })).toBe('Unknown card');
  });
});

describe('card values', () => {
  it('draws 7 to 10 as numerals and 11 to 14 as letters', () => {
    expect([7, 8, 9, 10, 11, 12, 13, 14].map(rankLabel)).toEqual([
      '7',
      '8',
      '9',
      '10',
      'J',
      'Q',
      'K',
      'A',
    ]);
  });

  it('accepts only whole ranks 7 to 14 and the four suits', () => {
    expect(isRank(7)).toBe(true);
    expect(isRank(14)).toBe(true);
    expect(isRank(6)).toBe(false);
    expect(isRank(10.5)).toBe(false);
    expect(isRank('10')).toBe(false);
    expect(SUITS.every(isSuit)).toBe(true);
    expect(isSuit('h')).toBe(false);
  });

  it('gives each suit its own shape', () => {
    expect(new Set(Object.values(SUIT_PATH)).size).toBe(4);
  });
});

describe('card layout', () => {
  it('has two corner indexes at hand and trick size and one at mini', () => {
    expect(layout('hand', 12).single).toBe(false);
    expect(layout('trick', 12).single).toBe(false);
    expect(layout('mini', 12).single).toBe(true);
  });

  it('uses a smaller font for a 10 so two characters do not clip', () => {
    expect(layout('mini', 10).rank.size).toBeLessThan(layout('mini', 9).rank.size);
    expect(layout('hand', 10).rank.size).toBeLessThan(layout('hand', 9).rank.size);
  });

  it('keeps a mini 10 inside the 50 unit board', () => {
    // "10" is about 1.1 em wide in a bold sans face.
    const { x, size } = layout('mini', 10).rank;
    expect(x - size * 0.55).toBeGreaterThan(1.5);
    expect(x + size * 0.55).toBeLessThan(48.5);
  });
});
