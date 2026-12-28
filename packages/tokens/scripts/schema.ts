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

/** Optional: a theme whose primary action is not its accent defines both (ADR 0015). */
export const REQUIRED_ACTION = ['color.action', 'color.action-text'] as const;

/** A theme that defines any `color.ball.*` defines all of them (ADR 0015). */
export const REQUIRED_BALL = [
  'color.ball.solid',
  'color.ball.stripe',
  'color.ball.plain',
  'color.ball.patch',
  'color.ball.ink',
  'color.ball.edge',
] as const;

/**
 * A theme that defines any `color.mode.*` defines all of them in its dark file: the defaults a
 * component reads when no `data-mode` is set. An optional `tournament.tokens.json` overrides the
 * same five under `data-mode='tournament'` (ADR 0017).
 */
export const REQUIRED_MODE = [
  'color.mode.accent',
  'color.mode.accent-text',
  'color.mode.band',
  'color.mode.band-text',
  'color.mode.band-edge',
] as const;

/** Categorical seat colours, in the order a game server numbers its seats (ADR 0013). */
export const SEATS = 8;
export const REQUIRED_SEAT = Array.from({ length: SEATS }, (_, i) => `color.seat.${String(i + 1)}`);

export type Mode = 'light' | 'dark';

/** Prefix on every CSS variable this package defines. */
export const PREFIX = 'pb';

export const cssName = (path: string): string => `--${PREFIX}-${path.replaceAll('.', '-')}`;
