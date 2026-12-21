import { describe, expect, it } from 'vitest';
import {
  cleanPlays,
  cleanSeats,
  playSentence,
  relativeSeat,
  seatName,
  seatOrNone,
  slotPosition,
  tableHeight,
  wonSentence,
} from '../src/trick/layout.ts';

const play = (seat: number, rank: number, suit: string) => ({ seat, card: { rank, suit } });

describe('where a seat sits', () => {
  it('counts places clockwise from you', () => {
    expect(relativeSeat(0, 0, 4)).toBe(0);
    expect(relativeSeat(1, 0, 4)).toBe(1);
    expect(relativeSeat(0, 2, 4)).toBe(2);
    expect(relativeSeat(1, 3, 4)).toBe(2);
    expect(relativeSeat(5, 1, 6)).toBe(4);
  });

  it('makes a cross at four seats: you bottom, then left, top, right', () => {
    expect(slotPosition(0, 4)).toEqual({ x: 0.5, y: 0.78 });
    expect(slotPosition(1, 4)).toEqual({ x: 0.2, y: 0.5 });
    expect(slotPosition(2, 4)).toEqual({ x: 0.5, y: 0.22 });
    expect(slotPosition(3, 4)).toEqual({ x: 0.8, y: 0.5 });
  });

  it('puts your partner across, whoever you are', () => {
    for (const you of [0, 1, 2, 3]) {
      const partner = (you + 2) % 4;
      expect(slotPosition(relativeSeat(partner, you, 4), 4)).toEqual({ x: 0.5, y: 0.22 });
    }
  });

  it('keeps cards, names and marks apart at four and six seats', () => {
    // Widths in card widths. A card is 1 wide and 1.4 tall, and its name above and "Winner" or
    // "Lead" below need about 0.7 more, so stacked slots need 2.1 between centres.
    // 3.8 and 4.4 are the narrower tables pb-seat-ring asks for at four and six seats.
    for (const [seats, w] of [
      [4, 5.9],
      [6, 5.9],
      [4, 3.8],
      [6, 4.4],
    ] as const) {
      const h = tableHeight(seats);
      const spots = Array.from({ length: seats }, (_, r) => slotPosition(r, seats));
      for (let a = 0; a < seats; a += 1) {
        for (let b = a + 1; b < seats; b += 1) {
          const dx = Math.abs(((spots[a]?.x ?? 0) - (spots[b]?.x ?? 0)) * w);
          const dy = Math.abs(((spots[a]?.y ?? 0) - (spots[b]?.y ?? 0)) * h);
          expect(dx >= 1.05 || dy >= 2.1).toBe(true);
        }
      }
    }
  });

  it('keeps every slot inside the table', () => {
    for (const seats of [4, 6]) {
      for (let r = 0; r < seats; r += 1) {
        const { x, y } = slotPosition(r, seats);
        expect(x).toBeGreaterThan(0.1);
        expect(x).toBeLessThan(0.9);
        expect(y).toBeGreaterThan(0.1);
        expect(y).toBeLessThan(0.9);
      }
    }
  });

  it('takes only 4 or 6 seats, and a seat only if it is one', () => {
    expect(cleanSeats(6)).toBe(6);
    expect(cleanSeats(5)).toBe(4);
    expect(cleanSeats(undefined)).toBe(4);
    expect(seatOrNone(3, 4)).toBe(3);
    expect(seatOrNone(4, 4)).toBeNull();
    expect(seatOrNone(-1, 4)).toBeNull();
    expect(seatOrNone(null, 4)).toBeNull();
  });
});

describe('plays', () => {
  it('keeps the order given and leaves out what is not a play', () => {
    const plays = cleanPlays(
      [
        play(1, 11, 'H'),
        null,
        { seat: 9, card: { rank: 11, suit: 'H' } },
        play(2, 6, 'H'),
        play(3, 14, 'S'),
      ],
      4,
    );
    expect(plays.map((p) => p.seat)).toEqual([1, 3]);
  });

  it('keeps the first play of a seat only', () => {
    expect(cleanPlays([play(1, 11, 'H'), play(1, 12, 'H')], 4)).toHaveLength(1);
  });

  it('allows the same card from two seats (a double deck)', () => {
    expect(cleanPlays([play(0, 10, 'D'), play(1, 10, 'D')], 4)).toHaveLength(2);
  });
});

describe('what is said', () => {
  it('says who played what, and who led or won', () => {
    expect(playSentence('Sam', { rank: 11, suit: 'H' }, true, false)).toBe(
      'Sam played the jack of hearts, led.',
    );
    expect(playSentence('Pat', { rank: 14, suit: 'H' }, false, true)).toBe(
      'Pat played the ace of hearts, won the trick.',
    );
    expect(playSentence('Lee', { rank: 10, suit: 'C' }, false, false)).toBe(
      'Lee played the 10 of clubs.',
    );
    expect(playSentence('Sam', { rank: 14, suit: 'S' }, true, true)).toBe(
      'Sam played the ace of spades, led, won the trick.',
    );
  });

  it('says the winner once, in one sentence', () => {
    expect(wonSentence('Pat', { rank: 14, suit: 'H' })).toBe(
      'Pat won the trick with the ace of hearts.',
    );
    expect(wonSentence('Pat', undefined)).toBe('Pat won the trick.');
  });

  it('names a seat from the app, else you, else the seat number', () => {
    expect(seatName({ 1: 'Sam' }, 1, 0)).toBe('Sam');
    expect(seatName({ 1: '  ' }, 1, 0)).toBe('Seat 2');
    expect(seatName({}, 0, 0)).toBe('You');
    expect(seatName(undefined, 3, 0)).toBe('Seat 4');
  });
});
