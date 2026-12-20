/** True for a number the row can draw: finite. Anything else is "not known". */
export const isNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

/** A number as text, with a real minus sign (U+2212), never a hyphen. */
export function plain(value: number): string {
  return value < 0 ? `\u2212${String(-value)}` : String(value);
}

/** A change as text: a plus, a real minus, or "±0". */
export function signed(change: number): string {
  if (change === 0) return '\u00b10';
  return change > 0 ? `+${String(change)}` : plain(change);
}

/** A change in words, for a screen reader, which reads "+6" and "−4" unevenly. */
export function changeWords(change: number): string {
  if (change === 0) return 'no change';
  return change > 0 ? `plus ${String(change)}` : `minus ${String(-change)}`;
}

/** The text of the value: the app's `display` if it gave one, else the number, else an en dash. */
export function valueText(value: number | null, display: string): string {
  if (display.trim() !== '') return display.trim();
  return isNumber(value) ? plain(value) : '\u2013';
}

/** The value in words: "not known" for an unknown value, never 0. */
export function valueWords(value: number | null, display: string): string {
  if (display.trim() !== '') return display.trim();
  return isNumber(value) ? (value < 0 ? `minus ${String(-value)}` : String(value)) : 'not known';
}

/** What is said when a row changes: "Team 1, 24, plus 6". */
export function spoken(
  label: string,
  value: number | null,
  change: number | null,
  display: string,
): string {
  const parts = [label.trim(), valueWords(value, display)].filter((part) => part !== '');
  if (isNumber(change)) parts.push(changeWords(change));
  return parts.join(', ');
}

/** How far a value is towards a target, 0 to 1. None if either is not known or the target is not above 0. */
export function progress(value: number | null, target: number | null): number | undefined {
  if (!isNumber(value) || !isNumber(target) || target <= 0) return undefined;
  return Math.min(1, Math.max(0, value / target));
}
