import { describe, expect, it } from 'vitest';
import {
  changeWords,
  plain,
  progress,
  signed,
  spoken,
  valueText,
  valueWords,
} from '../src/score-row/format.ts';

describe('score row text', () => {
  it('uses a real minus sign (U+2212), never a hyphen', () => {
    expect(plain(-3)).toBe('\u22123');
    expect(plain(-3)).not.toContain('-');
    expect(signed(-4)).toBe('\u22124');
    expect(signed(6)).toBe('+6');
  });

  it('draws a zero change as plus-or-minus zero', () => {
    expect(signed(0)).toBe('\u00b10');
    expect(changeWords(0)).toBe('no change');
  });

  it('draws an unknown value as an en dash and says not known, never 0', () => {
    expect(valueText(null, '')).toBe('\u2013');
    expect(valueText(Number.NaN, '')).toBe('\u2013');
    expect(valueWords(null, '')).toBe('not known');
    expect(valueText(0, '')).toBe('0');
    expect(valueWords(0, '')).toBe('0');
  });

  it("lets the app's own text replace the number", () => {
    expect(valueText(24, '$24.00')).toBe('$24.00');
    expect(valueWords(24, '$24.00')).toBe('$24.00');
    expect(valueText(null, '  ')).toBe('\u2013');
  });

  it('keeps a negative value negative', () => {
    expect(valueText(-3, '')).toBe('\u22123');
    expect(valueWords(-3, '')).toBe('minus 3');
  });

  it('says a row as label, value, change', () => {
    expect(spoken('Team 1', 24, 6, '')).toBe('Team 1, 24, plus 6');
    expect(spoken('Team 2', -3, -4, '')).toBe('Team 2, minus 3, minus 4');
    expect(spoken('Sam', null, null, '')).toBe('Sam, not known');
    expect(spoken('Alex', 120, 0, '')).toBe('Alex, 120, no change');
  });
});

describe('score row progress', () => {
  it('is the share of the target, held between 0 and 1', () => {
    expect(progress(20, 40)).toBe(0.5);
    expect(progress(-3, 40)).toBe(0);
    expect(progress(55, 40)).toBe(1);
  });

  it('is none when the value or the target is not known, or the target is not above 0', () => {
    expect(progress(null, 40)).toBeUndefined();
    expect(progress(20, null)).toBeUndefined();
    expect(progress(20, 0)).toBeUndefined();
  });
});
