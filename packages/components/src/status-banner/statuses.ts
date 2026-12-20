import { type PillState, type Tone } from '../state-pill/states.ts';

/**
 * The banner's closed vocabulary (briefs/status-banner.md). Plain data, so tests can check it
 * against the brief without a browser. Each status borrows a state pill glyph, so no two read alike
 * without colour, and carries its own words and the one thing to do about it.
 */
export interface StatusDef {
  words: string;
  /** The label of the one action, or none. */
  action: string | undefined;
  tone: Tone;
  /** Which of the pill's glyphs draws it. */
  glyph: PillState;
  /** Euchre's close code, where there is one. */
  closeCode: number | undefined;
}

export const STATUSES = {
  connecting: {
    words: 'Connecting…',
    action: undefined,
    tone: 'pending',
    glyph: 'reconnecting',
    closeCode: undefined,
  },
  elsewhere: {
    words: 'This seat is open somewhere else.',
    action: 'Play here',
    tone: 'neutral',
    glyph: 'info',
    closeCode: 4001,
  },
  outdated: {
    words: 'The game has been updated.',
    action: 'Reload',
    tone: 'caution',
    glyph: 'attention',
    closeCode: 4000,
  },
  full: {
    words: 'That table is full.',
    action: 'Open your own',
    tone: 'negative',
    glyph: 'offline',
    closeCode: 4003,
  },
  left: {
    words: 'You left the table.',
    action: 'Sit down again',
    tone: 'neutral',
    glyph: 'closed',
    closeCode: 4002,
  },
  missing: {
    words: 'No such table. It may have been lost in a restart.',
    action: 'Open a new table',
    tone: 'negative',
    glyph: 'failed',
    closeCode: 4004,
  },
} as const satisfies Record<string, StatusDef>;

export type BannerStatus = keyof typeof STATUSES;

/** Said after `connecting` when the app says the server is a free-tier host that may be asleep. */
export const SLOW_LINE = 'A sleeping server can take about a minute to wake.';

/** What a status the element does not know is drawn as, so a wrong value is never hidden. */
export const UNKNOWN: StatusDef = {
  words: 'Connection status not known.',
  action: undefined,
  tone: 'neutral',
  glyph: 'not-known',
  closeCode: undefined,
};

export const isStatus = (value: unknown): value is BannerStatus =>
  typeof value === 'string' && Object.hasOwn(STATUSES, value);
