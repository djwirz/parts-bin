/**
 * What the + and − buttons ask for, within the step and limits a server sent. Ported from
 * Crapless's `web/src/amounts.ts` (`raised` and `lowered`) with the same tests, so the rules are
 * one thing in both places. Pure: no DOM, no state.
 */
export interface AmountSpot {
  /** What is there now. */
  amount: number;
  /** Every total is a multiple of this (a bet that pays evenly). */
  step: number;
  /** The least a non-zero amount may be, or none when changes are closed. */
  low: number | null;
  /** The most it may be, or none when changes are closed. */
  high: number | null;
  /** Whether it may be taken down to 0. */
  removable: boolean;
}

/** A step must be a positive number, or the rounding below would divide by 0. */
const usable = (step: number): boolean => Number.isFinite(step) && step > 0;

/**
 * The new total after adding a chip, or null if nothing can be added. It rounds up to the next
 * step, then holds the total between `low` and `high`, and answers null if that is not above the
 * current amount.
 */
export function raise(spot: AmountSpot, chip: number): number | null {
  const { amount, step, low, high } = spot;
  if (low === null || high === null || !usable(step)) return null;
  const wanted = Math.ceil((amount + chip) / step) * step;
  const next = Math.min(Math.max(wanted, low), high);
  return next > amount ? next : null;
}

/**
 * The new total after taking a chip off, or null if nothing can be taken. It rounds down to a
 * step. Below `low` it goes to 0 when the amount is `removable`. When it is not, it stops at `low`
 * and never reaches 0: null once it is there (or when changes are closed).
 */
export function lower(spot: AmountSpot, chip: number): number | null {
  const { amount, step, low, removable } = spot;
  if (!usable(step)) return null;
  const next = Math.floor((amount - chip) / step) * step;
  if (removable) return low === null || next < low ? 0 : next;
  if (low === null) return null;
  const held = Math.max(next, low);
  return held < amount ? held : null;
}
