import { describe, expect, it } from 'vitest';
import { lower, raise, type AmountSpot } from '../src/amount-stepper/amounts.ts';

// Ported from Crapless's web/src/amounts.test.ts (`raised` is `raise`, `lowered` is `lower`),
// with the spots reduced to the fields these rules read. The first group is the same cases;
// the second is added for the guards the port makes.
const spot = (change: Partial<AmountSpot>): AmountSpot => ({
  amount: 0,
  step: 6,
  low: 6,
  high: 498,
  removable: false,
  ...change,
});

describe('the + and − buttons', () => {
  it('round up to a multiple that pays evenly', () => {
    expect(raise(spot({}), 1)).toBe(6);
    expect(raise(spot({}), 25)).toBe(30);
    expect(raise(spot({ amount: 12 }), 5)).toBe(18);
  });

  it('put the pedantic minimum down with the 1 chip, and a step more with the 5', () => {
    const three = spot({ step: 4, low: 4 });
    expect(raise(three, 1)).toBe(4);
    expect(raise(three, 5)).toBe(8);
    expect(lower({ ...three, amount: 8, removable: true }, 1)).toBe(4);
  });

  it('take a small bet left from pedantic mode down, or raise it to the usual minimum', () => {
    const left = spot({ step: 4, low: 8, amount: 4 });
    expect(raise(left, 1)).toBe(8);
    expect(lower({ ...left, removable: true }, 1)).toBe(0);
  });

  it('stay inside the limits', () => {
    expect(raise(spot({ amount: 480 }), 100)).toBe(498);
    expect(raise(spot({ amount: 498 }), 5)).toBeNull();
    expect(raise(spot({ low: null, high: null }), 5)).toBeNull();
  });

  it('take a bet down when what is left would be too small', () => {
    expect(lower(spot({ amount: 30, removable: true }), 5)).toBe(24);
    expect(lower(spot({ amount: 6, removable: true }), 1)).toBe(0);
  });
});

// Added when a non-removable amount learned to go down (the shot clock: 30 s to 5 min).
describe('an amount that is not removable', () => {
  const clock = spot({ step: 15, low: 30, high: 300, amount: 60 });

  it('goes down to the minimum and stops there, never to 0', () => {
    expect(lower(clock, 15)).toBe(45);
    expect(lower({ ...clock, amount: 45 }, 15)).toBe(30);
    expect(lower({ ...clock, amount: 30 }, 15)).toBeNull();
  });

  it('holds a big chip at the minimum', () => {
    expect(lower(clock, 100)).toBe(30);
    expect(lower(spot({ amount: 30 }), 5)).toBe(24);
  });

  it('answers null when changes are closed or it already sits below the minimum', () => {
    expect(lower({ ...clock, low: null, high: null }, 15)).toBeNull();
    expect(lower({ ...clock, amount: 0 }, 15)).toBeNull();
  });

  it('still raises to the maximum and stops', () => {
    expect(raise({ ...clock, amount: 285 }, 15)).toBe(300);
    expect(raise({ ...clock, amount: 300 }, 15)).toBeNull();
  });
});

describe('an amount that is removable (unchanged)', () => {
  it('goes to 0 below the minimum', () => {
    const clock = spot({ step: 15, low: 30, high: 300, removable: true });
    expect(lower({ ...clock, amount: 30 }, 15)).toBe(0);
    expect(lower({ ...clock, amount: 60 }, 15)).toBe(45);
    expect(lower({ ...clock, amount: 0 }, 15)).toBe(0);
  });
});

describe('guards the port adds', () => {
  it('never divides by a step that is not a positive number', () => {
    for (const step of [0, -6, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(raise(spot({ step, amount: 6 }), 1)).toBeNull();
      expect(lower(spot({ step, amount: 6, removable: true }), 1)).toBeNull();
    }
  });

  it('never raises past a high that sits below the current amount', () => {
    expect(raise(spot({ amount: 500, high: 498 }), 5)).toBeNull();
  });
});
