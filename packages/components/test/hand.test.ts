import { describe, expect, it } from 'vitest';
import {
  chooseCount,
  cleanCards,
  cleanLegal,
  countLine,
  handName,
  moveFocus,
  needsLift,
  overlapStep,
  playable,
  sameHand,
  toggle,
} from '../src/hand/choose.ts';

const c = (rank: number, suit: string) => ({ rank, suit });
const play = (rank: number, suit: string) => ({ kind: 'play', card: c(rank, suit) });

describe('what may be played', () => {
  const cards = [c(14, 'S'), c(11, 'H'), c(10, 'D'), c(10, 'D'), c(12, 'C')];

  it('is the cards named by a play entry, and nothing else', () => {
    expect(playable(cards, [play(11, 'H'), play(12, 'C')])).toEqual([1, 4]);
  });

  it('keeps two identical cards as two positions, both playable', () => {
    expect(playable(cards, [play(10, 'D')])).toEqual([2, 3]);
  });

  it('is nothing when it is not your turn (legal is empty)', () => {
    expect(playable(cards, [])).toEqual([]);
  });

  it('ignores entries that are not plays, and cards you do not hold', () => {
    expect(
      playable(cards, [{ kind: 'discard', count: 3 }, { kind: 'pass' }, play(7, 'C')]),
    ).toEqual([]);
  });

  it('does not decide anything from the cards themselves (no trump, no suit to follow)', () => {
    expect(playable(cards, [play(14, 'S')])).toEqual([0]);
  });
});

describe('reading what the app passes', () => {
  it('keeps what is a card and leaves out what is not', () => {
    expect(cleanCards([c(10, 'H'), null, { rank: '10', suit: 'H' }, 5, { rank: 12 }])).toEqual([
      c(10, 'H'),
    ]);
    expect(cleanCards('no')).toEqual([]);
  });

  it('keeps entries with a kind', () => {
    expect(cleanLegal([{ kind: 'play' }, { nope: 1 }, null])).toEqual([{ kind: 'play' }]);
  });

  it('knows a hand of the same cards in the same order', () => {
    expect(sameHand([c(10, 'H'), c(11, 'S')], [c(10, 'H'), c(11, 'S')])).toBe(true);
    expect(sameHand([c(10, 'H'), c(11, 'S')], [c(11, 'S'), c(10, 'H')])).toBe(false);
    expect(sameHand([c(10, 'H')], [c(10, 'H'), c(10, 'H')])).toBe(false);
  });
});

describe('choosing exactly N', () => {
  it('takes N from the app, else from the give or discard entry', () => {
    expect(chooseCount(3, [])).toBe(3);
    expect(chooseCount(0, [{ kind: 'discard', count: 4 }])).toBe(4);
    expect(chooseCount(undefined, [{ kind: 'give', count: 1 }])).toBe(1);
    expect(chooseCount(0, [play(10, 'H')])).toBe(0);
    expect(chooseCount(-2, [])).toBe(0);
  });

  it('toggles a position on and off, keeping order', () => {
    expect(toggle([], 4, 3)).toEqual([4]);
    expect(toggle([4], 1, 3)).toEqual([1, 4]);
    expect(toggle([1, 4], 4, 3)).toEqual([1]);
  });

  it('will not add a card past N', () => {
    expect(toggle([1, 4, 7], 2, 3)).toEqual([1, 4, 7]);
    expect(toggle([1, 4, 7], 4, 3)).toEqual([1, 7]);
  });

  it('says how many are chosen', () => {
    expect(countLine(2, 3)).toBe('2 of 3 chosen');
    expect(countLine(0, 4)).toBe('0 of 4 chosen');
  });
});

describe('names and focus', () => {
  it('names the hand with its size', () => {
    expect(handName(10)).toBe('Your hand, 10 cards');
    expect(handName(14)).toBe('Your hand, 14 cards');
    expect(handName(1)).toBe('Your hand, 1 card');
    expect(handName(0)).toBe('Your hand, 0 cards');
  });

  it('moves along the order given and stops at the ends', () => {
    expect(moveFocus('ArrowRight', 2, 10)).toBe(3);
    expect(moveFocus('ArrowLeft', 2, 10)).toBe(1);
    expect(moveFocus('ArrowRight', 9, 10)).toBe(9);
    expect(moveFocus('ArrowLeft', 0, 10)).toBe(0);
    expect(moveFocus('Home', 5, 10)).toBe(0);
    expect(moveFocus('End', 5, 10)).toBe(9);
    expect(moveFocus('a', 5, 10)).toBeNull();
    expect(moveFocus('ArrowRight', 0, 0)).toBeNull();
  });
});

describe('overlap on a phone (the numbers in the brief)', () => {
  // 360 px phone: 344 px of width, 56 px cards, 4 px gap when there is room.
  it('gives a step of 32 px at 10 cards, under the 44 px target', () => {
    const step = overlapStep(344, 10, 56, 4);
    expect(Math.round(step)).toBe(32);
    expect(needsLift(step)).toBe(true);
  });

  it('gives about 22 px at 14 cards', () => {
    expect(Math.round(overlapStep(344, 14, 56, 4))).toBe(22);
  });

  it('does not overlap, and needs no lift, on a wide screen', () => {
    const step = overlapStep(800, 10, 56, 4);
    expect(step).toBe(60);
    expect(needsLift(step)).toBe(false);
  });

  it('handles one card and none', () => {
    expect(overlapStep(344, 1, 56, 4)).toBe(60);
    expect(overlapStep(344, 0, 56, 4)).toBe(60);
  });
});
