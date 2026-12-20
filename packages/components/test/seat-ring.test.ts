import { describe, expect, it } from 'vitest';
import {
  areaName,
  cleanActing,
  cleanPlayer,
  cleanSeats,
  isPartner,
  readingOrder,
  relativeSeat,
} from '../src/seat-ring/layout.ts';

describe('partners', () => {
  it('is the seat across at four, whoever you are', () => {
    for (const you of [0, 1, 2, 3]) {
      const partners = [0, 1, 2, 3].filter((s) => isPartner(s, you, 4));
      expect(partners).toEqual([(you + 2) % 4]);
    }
  });
  it('alternates at six, never you', () => {
    for (const you of [0, 1, 4]) {
      const partners = [0, 1, 2, 3, 4, 5].filter((s) => isPartner(s, you, 6)).sort();
      expect(partners).toEqual([(you + 2) % 6, (you + 4) % 6].sort());
      expect(isPartner(you, you, 6)).toBe(false);
    }
  });
});

describe('places', () => {
  it('counts clockwise from you and reads you first', () => {
    expect(relativeSeat(1, 3, 4)).toBe(2);
    expect(readingOrder(2, 4)).toEqual([2, 3, 0, 1]);
    expect(readingOrder(4, 6)).toEqual([4, 5, 0, 1, 2, 3]);
  });
  it('gives each seat its own area', () => {
    for (const seats of [4, 6]) {
      const areas = Array.from({ length: seats }, (_, r) => areaName(r, seats));
      expect(new Set(areas).size).toBe(seats);
      expect(areas[0]).toBe('b');
    }
    expect(areaName(2, 4)).toBe('t');
    expect(areaName(3, 6)).toBe('t');
  });
  it('takes only 4 or 6 seats', () => {
    expect(cleanSeats(6)).toBe(6);
    expect(cleanSeats(3)).toBe(4);
  });
});

describe('players and acting', () => {
  it('reads the protocol entry, null being an empty seat', () => {
    expect(
      cleanPlayer({ name: 'Sam', away: true, cards: 5, sitting_out: false, dealer: true }),
    ).toEqual({
      name: 'Sam',
      away: true,
      sittingOut: false,
      dealer: true,
      cards: 5,
    });
    expect(cleanPlayer(null).name).toBe('');
    expect(cleanPlayer({ name: null, cards: -1 })).toMatchObject({ name: '', cards: null });
  });
  it('keeps real, distinct seats in acting', () => {
    expect(cleanActing([0, 3, 3, 9, 'x'], 4)).toEqual([0, 3]);
    expect(cleanActing(undefined, 4)).toEqual([]);
  });
});
