/** The semantic layer: every theme defines all of these, in every mode it has (ADR 0007). */
export const REQUIRED = [
  'color.bg',
  'color.surface',
  'color.text',
  'color.muted',
  'color.line',
  'color.accent',
  'color.accent-text',
  'color.ok',
  'color.bad',
  'color.warn',
  'color.focus',
] as const;

export type Mode = 'light' | 'dark';

/** Prefix on every CSS variable this package defines. */
export const PREFIX = 'pb';

export const cssName = (path: string): string => `--${PREFIX}-${path.replaceAll('.', '-')}`;
