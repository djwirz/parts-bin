import { describe, expect, it } from 'vitest';
import {
  cleanRows,
  rowIndex,
  signature,
  spokenHand,
  valueWidth,
  type BoardRow,
} from '../src/score-board/format.ts';

const row = (label: string, value: number | null, change: number | null = null): BoardRow => ({
  label,
  value,
  change,
  target: null,
});

describe('score board rows', () => {
  it('keeps what is a row and leaves out what is not', () => {
    expect(cleanRows([{ label: 'A', value: 3, change: -2 }, null, 7, 'x'])).toEqual([
      { label: 'A', value: 3, change: -2, target: null },
    ]);
    expect(cleanRows('nope')).toEqual([]);
    expect(cleanRows(undefined)).toEqual([]);
  });

  it('never turns a missing or bad number into 0', () => {
    const [first] = cleanRows([{ label: 'A', value: '24', change: Number.NaN }]);
    expect(first?.value).toBeNull();
    expect(first?.change).toBeNull();
    expect(cleanRows([{ label: 'A', value: 0 }])[0]?.value).toBe(0);
  });

  it('points a row index only at a row', () => {
    const rows = [row('A', 1), row('B', 2)];
    expect(rowIndex(0, rows)).toBe(0);
    expect(rowIndex(1, rows)).toBe(1);
    expect(rowIndex(2, rows)).toBeNull();
    expect(rowIndex(-1, rows)).toBeNull();
    expect(rowIndex(null, rows)).toBeNull();
    expect(rowIndex(0.5, rows)).toBeNull();
  });
});

describe('what the board says', () => {
  it('says the whole hand as one sentence, rows in the order given', () => {
    expect(spokenHand([row('Your team', 24, 6), row('Them', 18, 2)], null)).toBe(
      'Your team, 24, plus 6. Them, 18, plus 2.',
    );
  });

  it('says negative scores and changes in words, and a throw-in as no change', () => {
    expect(spokenHand([row('Your team', -3, -20), row('Them', 18, 0)], null)).toBe(
      'Your team, minus 3, minus 20. Them, 18, no change.',
    );
  });

  it('says an unknown value as not known, not 0', () => {
    expect(spokenHand([row('Your team', null)], null)).toBe('Your team, not known.');
  });

  it("adds the server's winner and does not choose one", () => {
    const rows = [row('Your team', 42, 6), row('Them', 18, 2)];
    expect(spokenHand(rows, 0)).toBe('Your team, 42, plus 6. Them, 18, plus 2. Your team won.');
    expect(spokenHand(rows, null)).not.toContain('won');
  });
});

describe('change detection', () => {
  it('treats the same facts as the same, and a change of any as news', () => {
    const a = [row('Your team', 24, 6)];
    expect(signature(a, null)).toBe(signature([row('Your team', 24, 6)], null));
    expect(signature(a, null)).not.toBe(signature([row('Your team', 24, 7)], null));
    expect(signature(a, null)).not.toBe(signature(a, 0));
  });
});

describe('column width', () => {
  it('fits the longest value, and the target when there is one', () => {
    expect(valueWidth([row('A', 5), row('B', 24)], null)).toBe(2);
    expect(valueWidth([row('A', -13)], null)).toBe(3);
    expect(valueWidth([row('A', 5), row('B', 24)], 40)).toBe(2 + ' of 40'.length);
  });
});
