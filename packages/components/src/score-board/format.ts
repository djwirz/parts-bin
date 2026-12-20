import { isNumber, plain, spoken, valueText } from '../score-row/format.ts';

/** One side's line, as the app sends it. */
export interface BoardRow {
  label: string;
  value: number | null;
  change: number | null;
  target: number | null;
}

/** Reads what the app passed as `rows`; anything that is not a row is left out, never guessed. */
export function cleanRows(input: unknown): BoardRow[] {
  if (!Array.isArray(input)) return [];
  const rows: BoardRow[] = [];
  for (const item of input as unknown[]) {
    if (typeof item !== 'object' || item === null) continue;
    const row = item as Record<string, unknown>;
    rows.push({
      label: typeof row.label === 'string' ? row.label : '',
      value: isNumber(row.value) ? row.value : null,
      change: isNumber(row.change) ? row.change : null,
      target: isNumber(row.target) ? row.target : null,
    });
  }
  return rows;
}

/** A row index that points at a row, or none. */
export function rowIndex(index: unknown, rows: readonly BoardRow[]): number | null {
  return typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < rows.length
    ? index
    : null;
}

/**
 * One sentence for the whole hand, not one per row: "Your team, 24, plus 6. Them, 18, plus 2.
 * Your team won." The winner is the server's, passed in; nothing is worked out here.
 */
export function spokenHand(rows: readonly BoardRow[], winner: number | null): string {
  const parts = rows.map((row) => `${spoken(row.label, row.value, row.change, '')}.`);
  const won = winner === null ? undefined : rows[winner];
  if (won) parts.push(`${won.label.trim() === '' ? 'A side' : won.label.trim()} won.`);
  return parts.join(' ');
}

/** A change in what is said, or in what is shown, is news; the same facts again are not. */
export const signature = (rows: readonly BoardRow[], winner: number | null): string =>
  JSON.stringify([rows, winner]);

/**
 * The width, in `ch`, that every row's value gets so the numbers end at one edge: the longest
 * value text plus " of 40" when there is a target. Rows are separate elements and share no grid.
 */
export function valueWidth(rows: readonly BoardRow[], target: number | null): number {
  let widest = 1;
  for (const row of rows) {
    const goal = row.target ?? target;
    const text =
      valueText(row.value, '').length + (isNumber(goal) ? ` of ${plain(goal)}`.length : 0);
    widest = Math.max(widest, text);
  }
  return widest;
}
