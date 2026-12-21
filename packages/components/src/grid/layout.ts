/** What `pb-grid` knows about cells: a place, a state and some text. Nothing about dates or doses. */

export type GridState = 'confirmed' | 'provisional' | 'not-known';

export interface GridCell {
  /** The app's own id for the cell (a date). */
  key: string;
  /** Zero-based places as the app means them (weekday, week). */
  row: number;
  column: number;
  state: GridState;
  /** What is written in the cell. Ignored for `not-known`. */
  mark: string;
  /** Shade, 0 to 4, for a confirmed cell only. */
  level: number;
  /** The whole accessible description, written by the app. */
  label: string;
  amended: boolean;
  updated: boolean;
}

export type Layout = 'across' | 'down';
export type Step = 'rowStart' | 'rowEnd' | 'first' | 'last';

/** How much of the tone each shade level mixes into the surface, in percent (briefs/grid.md). */
export const SHADE = [0, 10, 20, 32, 90] as const;
/** From this level up the mark is drawn in the tone's own text colour instead of the page's. */
export const DARK_LEVEL = 4;

export const STATE_WORDS: Record<GridState, string> = {
  confirmed: 'confirmed',
  provisional: 'provisional',
  'not-known': 'not known',
};

const isIndex = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0;

/**
 * Takes the app's cells and keeps only usable ones. A state the grid does not know becomes
 * `not-known`, never `confirmed`: a cell is never made to look proven by a mistake. The first
 * cell at a place wins.
 */
export function cleanCells(input: unknown): GridCell[] {
  if (!Array.isArray(input)) return [];
  const seenKeys = new Set<string>();
  const seenPlaces = new Set<string>();
  const out: GridCell[] = [];
  for (const item of input as unknown[]) {
    if (typeof item !== 'object' || item === null) continue;
    const c = item as Record<string, unknown>;
    if (
      typeof c['key'] !== 'string' ||
      c['key'] === '' ||
      !isIndex(c['row']) ||
      !isIndex(c['column'])
    )
      continue;
    const place = `${String(c['row'])}:${String(c['column'])}`;
    if (seenKeys.has(c['key']) || seenPlaces.has(place)) continue;
    seenKeys.add(c['key']);
    seenPlaces.add(place);
    const state: GridState =
      c['state'] === 'confirmed' || c['state'] === 'provisional' ? c['state'] : 'not-known';
    const level = typeof c['level'] === 'number' ? Math.round(c['level']) : 0;
    out.push({
      key: c['key'],
      row: c['row'],
      column: c['column'],
      state,
      mark: typeof c['mark'] === 'string' ? c['mark'] : '',
      level: Math.min(SHADE.length - 1, Math.max(0, level)),
      label: typeof c['label'] === 'string' ? c['label'] : c['key'],
      amended: c['amended'] === true,
      updated: c['updated'] === true,
    });
  }
  return out;
}

/** What is written in a cell. Not known is a question mark whatever the app sent: never a number. */
export function markText(cell: GridCell): string {
  if (cell.state === 'not-known') return '?';
  if (cell.state === 'provisional') return cell.mark === '' ? '…' : cell.mark;
  return cell.mark;
}

/** Only a confirmed cell is shaded. */
export function shadeLevel(cell: GridCell): number {
  return cell.state === 'confirmed' ? cell.level : 0;
}

/** The accessible name: the app's description, with the state said if the app left it out. */
export function accessibleName(cell: GridCell): string {
  const word = STATE_WORDS[cell.state];
  return cell.label.toLowerCase().includes(word) ? cell.label : `${cell.label}. ${word}.`;
}

/** The grid's bounds: how many rows and columns the cells reach. */
export function bounds(cells: GridCell[]): { rows: number; columns: number } {
  let rows = 0;
  let columns = 0;
  for (const c of cells) {
    rows = Math.max(rows, c.row + 1);
    columns = Math.max(columns, c.column + 1);
  }
  return { rows, columns };
}

/** Reading order of the drawn grid: across reads row by row, down reads week by week. */
export function readingOrder(cells: GridCell[], layout: Layout): GridCell[] {
  const sorted = [...cells];
  if (layout === 'across') sorted.sort((a, b) => a.row - b.row || a.column - b.column);
  else sorted.sort((a, b) => a.column - b.column || a.row - b.row);
  return sorted;
}

/** The cell with the one tab stop: the selected one, else the first in reading order. */
export function tabStop(cells: GridCell[], selected: string | null, layout: Layout): string | null {
  if (selected !== null && cells.some((c) => c.key === selected)) return selected;
  return readingOrder(cells, layout)[0]?.key ?? null;
}

const at = (cells: GridCell[], row: number, column: number): GridCell | undefined =>
  cells.find((c) => c.row === row && c.column === column);

/**
 * Where an arrow key goes: one step along the row axis (`axis` 'row', a weekday) or the column
 * axis (a week). An absent place is skipped; at an edge the focus stays. With `wrap`, a step along
 * the row axis past the end goes on to the next (or previous) column, so days read in time order.
 */
export function move(
  cells: GridCell[],
  from: GridCell,
  axis: 'row' | 'column',
  delta: 1 | -1,
  wrap: boolean,
): GridCell {
  if (axis === 'row' && wrap) {
    const order = readingOrder(cells, 'down');
    const i = order.findIndex((c) => c.key === from.key);
    return order[i + delta] ?? from;
  }
  const { rows, columns } = bounds(cells);
  let row = from.row;
  let column = from.column;
  for (;;) {
    if (axis === 'row') row += delta;
    else column += delta;
    if (row < 0 || column < 0 || row >= rows || column >= columns) return from;
    const found = at(cells, row, column);
    if (found) return found;
  }
}

/** Home, End and their Ctrl forms, in the drawn layout. */
export function edge(cells: GridCell[], from: GridCell, layout: Layout, step: Step): GridCell {
  if (step === 'first' || step === 'last') {
    const order = readingOrder(cells, layout);
    return (step === 'first' ? order[0] : order[order.length - 1]) ?? from;
  }
  // A drawn row: the same weekday when weeks go across, the same week when they go down.
  const sameRow = cells.filter((c) =>
    layout === 'across' ? c.row === from.row : c.column === from.column,
  );
  const ordered = readingOrder(sameRow, layout);
  return (step === 'rowStart' ? ordered[0] : ordered[ordered.length - 1]) ?? from;
}

/** Cell width (px) and gap used to decide whether weeks fit across, and the width of the labels. */
export const ACROSS_CELL = 40;
export const ACROSS_GAP = 4;
export const ACROSS_LABEL = 40;

/** Weeks go across only when they all fit; otherwise they go down, so nothing scrolls sideways. */
export function chooseLayout(width: number, columns: number): Layout {
  if (width <= 0) return 'across';
  const needed = ACROSS_LABEL + columns * ACROSS_CELL + Math.max(0, columns - 1) * ACROSS_GAP;
  return width >= needed ? 'across' : 'down';
}
