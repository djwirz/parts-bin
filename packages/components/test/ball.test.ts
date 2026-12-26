import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  FONT_MIN,
  PATCH_MAX,
  PATCH_MIN,
  ballAccessibleName,
  displayName,
  fitName,
  graphemeCount,
  graphemes,
  suitOf,
} from '../src/ball/rules.ts';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('graphemes', () => {
  it('counts plain characters', () => {
    expect(graphemeCount('DJW')).toBe(3);
    expect(graphemeCount('')).toBe(0);
  });

  it('counts an emoji sequence and a combining accent as one', () => {
    expect(graphemeCount('👨‍👩‍👧‍👦')).toBe(1);
    expect(graphemeCount('e\u0301')).toBe(1);
    expect(graphemeCount('Zoe\u0308')).toBe(3);
    expect(graphemes('A👍🏽B')).toEqual(['A', '👍🏽', 'B']);
  });

  it('falls back to code points where Intl.Segmenter is missing', () => {
    vi.stubGlobal('Intl', { ...Intl, Segmenter: undefined });
    expect(graphemeCount('Sam')).toBe(3);
    expect(graphemes('A😀')).toEqual(['A', '😀']);
  });
});

describe('displayName', () => {
  it('trims and collapses white space', () => {
    expect(displayName('  Sam \n  W ')).toBe('Sam W');
  });
});

describe('fitName', () => {
  it('draws no patch for no characters', () => {
    expect(fitName(0)).toEqual({ fontSize: 0, patchWidth: 0, squeezeTo: null });
    expect(fitName(Number.NaN).patchWidth).toBe(0);
  });

  it('uses the large size up to two characters, a smaller one from three', () => {
    expect(fitName(1).fontSize).toBe(28);
    expect(fitName(2).fontSize).toBe(28);
    expect(fitName(3)).toEqual({ fontSize: 22, patchWidth: 64, squeezeTo: null });
  });

  it('never grows the text as the name gets longer', () => {
    let last = Infinity;
    for (let n = 1; n <= 60; n += 1) {
      const { fontSize } = fitName(n);
      expect(fontSize).toBeLessThanOrEqual(last);
      last = fontSize;
    }
  });

  it('keeps the patch between its limits and never narrower for a longer name', () => {
    let last = 0;
    for (let n = 1; n <= 60; n += 1) {
      const { patchWidth } = fitName(n);
      expect(patchWidth).toBeGreaterThanOrEqual(PATCH_MIN);
      expect(patchWidth).toBeLessThanOrEqual(PATCH_MAX);
      expect(patchWidth).toBeGreaterThanOrEqual(last);
      last = patchWidth;
    }
  });

  it('stops shrinking at the floor, and squeezes the text past twelve characters', () => {
    expect(fitName(12).squeezeTo).toBeNull();
    const long = fitName(13);
    expect(long.squeezeTo).toBe(long.patchWidth - 14);
    expect(fitName(200).fontSize).toBe(FONT_MIN);
  });

  it('fits the text in the patch for names up to twelve characters', () => {
    for (let n = 1; n <= 12; n += 1) {
      const { fontSize, patchWidth } = fitName(n);
      expect(n * fontSize * 0.62).toBeLessThanOrEqual(patchWidth - 4);
    }
  });
});

describe('suitOf', () => {
  it('keeps the known suits and makes anything else plain', () => {
    expect(suitOf('solid')).toBe('solid');
    expect(suitOf('stripe')).toBe('stripe');
    expect(suitOf('plain')).toBe('plain');
    expect(suitOf('striped')).toBe('plain');
    expect(suitOf(undefined)).toBe('plain');
  });
});

describe('ballAccessibleName', () => {
  it('says the name and the suit', () => {
    expect(ballAccessibleName('DJW', 'solid')).toBe('DJW, solid');
    expect(ballAccessibleName('Sam W', 'stripe')).toBe('Sam W, stripe');
  });

  it('never gives an empty label', () => {
    expect(ballAccessibleName('', 'plain')).toBe('Ball, plain');
    expect(ballAccessibleName('   ', 'solid')).toBe('Ball, solid');
  });
});
