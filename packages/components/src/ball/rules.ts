/** The three suits. Anything else is drawn as `plain`. */
export type BallSuit = 'plain' | 'solid' | 'stripe';

export const BALL_SUITS: readonly BallSuit[] = ['plain', 'solid', 'stripe'];

/** A suit from whatever the app passed: an unknown value is `plain`. */
export function suitOf(value: unknown): BallSuit {
  return value === 'solid' || value === 'stripe' ? value : 'plain';
}

/**
 * What a reader sees as one character. Uses `Intl.Segmenter`, so a family emoji or a letter with a
 * combining accent counts once. Falls back to code points where `Intl.Segmenter` is missing.
 */
export function graphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    return Array.from(
      new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text),
      (s) => s.segment,
    );
  }
  return Array.from(text);
}

export function graphemeCount(text: string): number {
  return graphemes(text).length;
}

/** The name as drawn: trimmed, runs of white space made one space. */
export function displayName(name: string): string {
  return name.replace(/\s+/g, ' ').trim();
}

export interface BallFit {
  /** Font size in the 100-unit box. */
  fontSize: number;
  /** Width of the patch in the 100-unit box. */
  patchWidth: number;
  /** The text is squeezed (`textLength`) to this width instead of shrinking further. */
  squeezeTo: number | null;
}

export const PATCH_MIN = 56;
export const PATCH_MAX = 88;
export const FONT_MIN = 7;

/**
 * Size of the name and width of the patch for a name of `count` characters (graphemes).
 * Up to two characters get 28, three or more at most 22, and longer names shrink to a floor of 7.
 * The size never grows as a name gets longer. Past twelve characters the text is squeezed to the
 * patch. No count (an empty name) means no patch: the widths are 0.
 */
export function fitName(count: number): BallFit {
  if (!Number.isFinite(count) || count <= 0) return { fontSize: 0, patchWidth: 0, squeezeTo: null };
  const fontSize =
    count <= 2 ? 28 : Math.max(FONT_MIN, Math.min(22, Math.floor(70 / (count * 0.6))));
  const patchWidth = count <= 2 ? PATCH_MIN : count === 3 ? 64 : count === 4 ? 72 : 88;
  return { fontSize, patchWidth, squeezeTo: count > 12 ? patchWidth - 14 : null };
}

/** The accessible name: the app's own name and the suit in words ("DJW, solid"). */
export function ballAccessibleName(name: string, suit: BallSuit): string {
  const given = name.trim();
  return given === '' ? `Ball, ${suit}` : `${given}, ${suit}`;
}
