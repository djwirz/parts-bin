import { describe, expect, it } from 'vitest';
import { LOW_AT, clampRemaining, dashOffset, toneOf } from '../src/ring/rules.ts';

describe('clampRemaining', () => {
  it('keeps a share in [0, 1]', () => {
    expect(clampRemaining(0.4)).toBe(0.4);
    expect(clampRemaining(-2)).toBe(0);
    expect(clampRemaining(3)).toBe(1);
  });
  it('treats missing and non-numeric values as not running', () => {
    expect(clampRemaining(null)).toBeNull();
    expect(clampRemaining(undefined)).toBeNull();
    expect(clampRemaining(Number.NaN)).toBeNull();
    expect(clampRemaining(Infinity)).toBeNull();
  });
});

describe('toneOf', () => {
  it('is neutral above the low line, low under it, out at zero', () => {
    expect(toneOf(1)).toBe('neutral');
    expect(toneOf(LOW_AT)).toBe('neutral');
    expect(toneOf(LOW_AT - 0.001)).toBe('low');
    expect(toneOf(0.01)).toBe('low');
    expect(toneOf(0)).toBe('out');
  });
  it('is neutral when not running', () => {
    expect(toneOf(null)).toBe('neutral');
  });
  it('lets an explicit tone win and the low line move', () => {
    expect(toneOf(1, 'out')).toBe('out');
    expect(toneOf(0, 'neutral')).toBe('neutral');
    expect(toneOf(0.3, 'auto', 0.5)).toBe('low');
  });
});

describe('dashOffset', () => {
  it('leaves the share drawn on a path of length 100', () => {
    expect(dashOffset(1)).toBe(0);
    expect(dashOffset(0)).toBe(100);
    expect(dashOffset(0.25)).toBe(75);
  });
});
