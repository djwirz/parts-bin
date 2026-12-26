import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  DARK_LEVEL,
  SHADE,
  accessibleName,
  chooseLayout,
  cleanCells,
  edge,
  markText,
  move,
  readingOrder,
  shadeLevel,
  tabStop,
  type GridCell,
} from '../src/grid/layout.ts';

// Two weeks, Monday first: row is the weekday, column the week. Week 0 has no Monday to Wednesday
// (the record starts on a Thursday).
const raw = [
  ...[3, 4, 5, 6].map((row) => ({
    key: `w0-${String(row)}`,
    row,
    column: 0,
    state: 'not-known',
    label: 'a',
  })),
  ...[0, 1, 2, 3, 4, 5, 6].map((row) => ({
    key: `w1-${String(row)}`,
    row,
    column: 1,
    state: row === 6 ? 'provisional' : 'confirmed',
    mark: String(row),
    level: row,
    label: 'b',
  })),
];
const cells = cleanCells(raw);
const get = (key: string): GridCell => {
  const c = cells.find((x) => x.key === key);
  if (!c) throw new Error(key);
  return c;
};

describe('cleaning cells', () => {
  it('drops what is not a cell and keeps the first at a place', () => {
    const out = cleanCells([
      null,
      { key: '', row: 0, column: 0 },
      { key: 'a', row: -1, column: 0 },
      { key: 'b', row: 0, column: 0, state: 'confirmed', label: 'b' },
      { key: 'c', row: 0, column: 0, state: 'confirmed', label: 'c' },
      { key: 'b', row: 1, column: 0, state: 'confirmed', label: 'b again' },
    ]);
    expect(out.map((c) => c.key)).toEqual(['b']);
    expect(cleanCells('nope')).toEqual([]);
  });
  it('never makes a cell look proven by mistake: an unknown state is not known', () => {
    const [c] = cleanCells([
      { key: 'a', row: 0, column: 0, state: 'sure', mark: '9', level: 4, label: 'a' },
    ]);
    expect(c?.state).toBe('not-known');
  });
  it('clamps the shade to 0 to 4', () => {
    const out = cleanCells([
      { key: 'a', row: 0, column: 0, state: 'confirmed', level: 9, label: 'a' },
      { key: 'b', row: 1, column: 0, state: 'confirmed', level: -3, label: 'b' },
    ]);
    expect(out.map((c) => c.level)).toEqual([4, 0]);
  });
});

describe('not known is never zero', () => {
  const sent = cleanCells([
    { key: 'a', row: 0, column: 0, state: 'not-known', mark: '0', level: 4, label: 'a' },
  ]);
  it('says a question mark whatever the app sent, and has no shade', () => {
    expect(markText(sent[0] as GridCell)).toBe('?');
    expect(markText(sent[0] as GridCell)).not.toMatch(/\d/);
    expect(shadeLevel(sent[0] as GridCell)).toBe(0);
  });
  it('lets a confirmed cell say 0, and a provisional one without a count say so', () => {
    const [zero, soon] = cleanCells([
      { key: 'z', row: 0, column: 0, state: 'confirmed', mark: '0', label: 'z' },
      { key: 'p', row: 1, column: 0, state: 'provisional', label: 'p' },
    ]);
    expect(markText(zero as GridCell)).toBe('0');
    expect(markText(soon as GridCell)).toBe('…');
  });
  it('shades only a confirmed cell', () => {
    expect(shadeLevel(get('w1-3'))).toBe(3);
    expect(shadeLevel(get('w1-6'))).toBe(0);
  });
  it('says the state in the accessible name when the app left it out', () => {
    expect(accessibleName(get('w0-3'))).toBe('a. not known.');
    const said = cleanCells([
      { key: 'a', row: 0, column: 0, state: 'provisional', label: 'Mon: Provisional, at least 2' },
    ]);
    expect(accessibleName(said[0] as GridCell)).toBe('Mon: Provisional, at least 2');
  });
});

describe('arrow keys', () => {
  it('moves along the row axis and skips places with no cell', () => {
    expect(move(cells, get('w1-0'), 'row', 1, false).key).toBe('w1-1');
    expect(move(cells, get('w1-6'), 'row', 1, false).key).toBe('w1-6');
  });
  it('moves across weeks, skipping a missing Monday', () => {
    expect(move(cells, get('w0-3'), 'column', 1, false).key).toBe('w1-3');
    // Row 0 of week 0 does not exist: going left from week 1 finds nothing and stays.
    expect(move(cells, get('w1-0'), 'column', -1, false).key).toBe('w1-0');
  });
  it('stays at an edge', () => {
    expect(move(cells, get('w0-3'), 'row', -1, false).key).toBe('w0-3');
    expect(move(cells, get('w1-4'), 'column', 1, false).key).toBe('w1-4');
  });
  it('with wrap reads days in time order across weeks', () => {
    expect(move(cells, get('w0-6'), 'row', 1, true).key).toBe('w1-0');
    expect(move(cells, get('w1-0'), 'row', -1, true).key).toBe('w0-6');
    expect(move(cells, get('w1-6'), 'row', 1, true).key).toBe('w1-6');
  });
});

describe('home, end and the corners', () => {
  it('goes to the ends of a drawn row: a weekday across, a week down', () => {
    expect(edge(cells, get('w1-4'), 'across', 'rowStart').key).toBe('w0-4');
    expect(edge(cells, get('w0-4'), 'across', 'rowEnd').key).toBe('w1-4');
    expect(edge(cells, get('w1-4'), 'down', 'rowStart').key).toBe('w1-0');
    expect(edge(cells, get('w1-4'), 'down', 'rowEnd').key).toBe('w1-6');
  });
  it('goes to the first and last cell in the drawn reading order', () => {
    expect(edge(cells, get('w1-4'), 'across', 'first').key).toBe('w1-0');
    expect(edge(cells, get('w1-4'), 'across', 'last').key).toBe('w1-6');
    expect(edge(cells, get('w1-4'), 'down', 'first').key).toBe('w0-3');
    expect(edge(cells, get('w0-3'), 'down', 'last').key).toBe('w1-6');
  });
  it('reads row by row across and week by week down', () => {
    expect(
      readingOrder(cells, 'across')
        .slice(0, 3)
        .map((c) => c.key),
    ).toEqual(['w1-0', 'w1-1', 'w1-2']);
    expect(readingOrder(cells, 'down')[0]?.key).toBe('w0-3');
  });
});

describe('the one tab stop', () => {
  it('is the selected cell, else the first one drawn', () => {
    expect(tabStop(cells, 'w1-2', 'across')).toBe('w1-2');
    expect(tabStop(cells, 'gone', 'across')).toBe('w1-0');
    expect(tabStop(cells, null, 'down')).toBe('w0-3');
    expect(tabStop([], null, 'across')).toBeNull();
  });
});

describe('weeks across or down', () => {
  it('goes across only when every week fits, so 360 px never scrolls sideways', () => {
    expect(chooseLayout(360, 13)).toBe('down');
    expect(chooseLayout(900, 13)).toBe('across');
    expect(chooseLayout(360, 5)).toBe('across');
    expect(chooseLayout(0, 13)).toBe('across');
  });
});

// The mark must stay readable on every shade, in every theme and mode (briefs/grid.md, Rules).
const channel = (v: number): number => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const rgb = (hex: string): [number, number, number] =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
const luminance = (c: [number, number, number]): number =>
  0.2126 * channel(c[0]) + 0.7152 * channel(c[1]) + 0.0722 * channel(c[2]);
const contrast = (a: [number, number, number], b: [number, number, number]): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};
// color-mix(in srgb, a p%, b) mixes the gamma-encoded channels, like this.
const mix = (
  a: [number, number, number],
  b: [number, number, number],
  p: number,
): [number, number, number] =>
  [0, 1, 2].map((i) => (a[i] as number) * (p / 100) + (b[i] as number) * (1 - p / 100)) as [
    number,
    number,
    number,
  ];

const themes: [string, string][] = [
  ['holdfast', 'light'],
  ['holdfast', 'dark'],
  ['crapless', 'dark'],
  ['felt-night', 'dark'],
  ['respiratory', 'light'],
  ['respiratory', 'dark'],
];
describe.each(themes)('%s %s', (theme, mode) => {
  const tokens = JSON.parse(
    readFileSync(
      new URL(`../../tokens/src/themes/${theme}/${mode}.tokens.json`, import.meta.url),
      'utf8',
    ),
  ) as { color: Record<string, { $value: { hex: string } }> };
  const c = (name: string): [number, number, number] =>
    rgb(tokens.color[name]?.$value.hex ?? '#000000');

  it.each(SHADE.map((p, level) => [level, p] as const))(
    'reads at 4.5:1 on shade %i',
    (level, percent) => {
      const ground = mix(c('accent'), c('surface'), percent);
      const ink = level >= DARK_LEVEL ? c('accent-text') : c('text');
      expect(contrast(ink, ground)).toBeGreaterThanOrEqual(4.5);
    },
  );
  it('draws the state border (muted) at 3:1 on the cell and on the page', () => {
    expect(contrast(c('muted'), c('surface'))).toBeGreaterThanOrEqual(3);
    expect(contrast(c('muted'), c('bg'))).toBeGreaterThanOrEqual(3);
  });
  it('reads a not-known question mark (muted) at 4.5:1', () => {
    expect(contrast(c('muted'), c('surface'))).toBeGreaterThanOrEqual(4.5);
  });
});
