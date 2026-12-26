export type ChipLook = 'filled' | 'circled' | 'add';
export type StripWrap = 'auto' | 'row' | 'wrap';

export const CHIP_LOOKS: readonly ChipLook[] = ['filled', 'circled', 'add'];
export const STRIP_WRAPS: readonly StripWrap[] = ['auto', 'row', 'wrap'];

/** An unknown value falls back to the default rather than drawing something half-styled. */
export function lookOf(value: string | null | undefined): ChipLook {
  return CHIP_LOOKS.find((look) => look === value) ?? 'filled';
}

export function wrapOf(value: string | null | undefined): StripWrap {
  return STRIP_WRAPS.find((wrap) => wrap === value) ?? 'auto';
}

export interface ChipFacts {
  /** The chip's own text (the default slot). */
  text: string;
  /** The app's accessible name, which replaces everything else. */
  label: string;
  look: ChipLook;
  /** The word added to a circled chip's name. */
  circledText: string;
}

/**
 * The accessible name: the app's `label` if it gave one, else the text, and for a circled chip
 * the text plus ", circled" ("AV, circled"), so the dashed outline is never the only carrier.
 * An empty result means the chip has no name.
 */
export function chipName(facts: ChipFacts): string {
  const label = facts.label.trim();
  if (label !== '') return label;
  const text = facts.text.replace(/\s+/g, ' ').trim();
  if (text === '') return '';
  if (facts.look !== 'circled') return text;
  const word = facts.circledText.trim();
  return word === '' ? text : `${text}, ${word}`;
}

/** What the strip says when it has no chips; the add slot does not count as a chip. */
export function showsEmpty(chipCount: number, emptyText: string): boolean {
  return chipCount === 0 && emptyText.trim() !== '';
}
