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

/** A theme that defines any `color.card.*` defines all of them, in each mode it has (ADR 0013). */
export const REQUIRED_CARD = [
  'color.card.surface',
  'color.card.ink',
  'color.card.suit-red',
  'color.card.suit-black',
  'color.card.edge',
  'color.card.back',
] as const;

/** Categorical seat colours, in the order a game server numbers its seats (ADR 0013). */
export const SEATS = 8;
export const REQUIRED_SEAT = Array.from({ length: SEATS }, (_, i) => `color.seat.${String(i + 1)}`);

export type Mode = 'light' | 'dark';

/** Prefix on every CSS variable this package defines. */
export const PREFIX = 'pb';

export const cssName = (path: string): string => `--${PREFIX}-${path.replaceAll('.', '-')}`;
