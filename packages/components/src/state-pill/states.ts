/**
 * The pill's closed vocabulary (packages/components/briefs/state-pill.md). Plain data, so tests can
 * check it without a browser. Every state has its own glyph shape and a word: state is never
 * carried by colour alone.
 */
export type Tone = 'neutral' | 'positive' | 'caution' | 'negative' | 'pending';

export interface StateDef {
  label: string;
  tone: Tone;
  /** Inner markup of a 12 by 12 SVG, drawn in `currentColor`. */
  glyph: string;
}

const ring =
  '<circle cx="6" cy="6" r="4.25" fill="none" stroke="currentColor" stroke-width="1.5" />';
const stroke = (d: string): string =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />`;

export const STATES = {
  // Connection
  connecting: {
    label: 'Connecting',
    tone: 'pending',
    glyph:
      '<circle cx="6" cy="6" r="4.25" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2.2" />',
  },
  live: {
    label: 'Live',
    tone: 'positive',
    glyph: '<circle cx="6" cy="6" r="4" fill="currentColor" />',
  },
  reconnecting: {
    label: 'Reconnecting',
    tone: 'pending',
    glyph: stroke('M10 6A4 4 0 1 1 6 2'),
  },
  offline: { label: 'Offline', tone: 'negative', glyph: `${ring}${stroke('M3 9 9 3')}` },
  // Lifecycle
  scheduled: {
    label: 'Scheduled',
    tone: 'pending',
    glyph: `${ring}${stroke('M6 3.75V6l1.5 1')}`,
  },
  open: { label: 'Open', tone: 'positive', glyph: ring },
  settled: {
    label: 'Settled',
    tone: 'neutral',
    glyph: '<rect x="2" y="2" width="8" height="8" fill="currentColor" />',
  },
  closed: {
    label: 'Closed',
    tone: 'neutral',
    glyph:
      '<rect x="2.75" y="2.75" width="6.5" height="6.5" fill="none" stroke="currentColor" stroke-width="1.5" />',
  },
  // Confidence
  confirmed: { label: 'Confirmed', tone: 'positive', glyph: stroke('M2 6.5 5 9.5 10 3') },
  provisional: {
    label: 'Provisional',
    tone: 'caution',
    glyph: `${ring}<path d="M6 1.75a4.25 4.25 0 0 0 0 8.5Z" fill="currentColor" />`,
  },
  'not-known': { label: 'Not known', tone: 'neutral', glyph: stroke('M2.5 6h7') },
  // Health
  healthy: { label: 'Healthy', tone: 'positive', glyph: stroke('M1 6h2l1.5-3.5 2 7L8 6h3') },
  attention: {
    label: 'Needs attention',
    tone: 'caution',
    glyph: `${stroke('M6 1.5 11 10.5H1Z')}${stroke('M6 4.75v2.5')}<circle cx="6" cy="8.75" r=".75" fill="currentColor" />`,
  },
  failed: { label: 'Failed', tone: 'negative', glyph: stroke('M2.5 2.5 9.5 9.5M9.5 2.5 2.5 9.5') },
  // Neutral: the app may set the label.
  info: {
    label: 'Info',
    tone: 'neutral',
    glyph: `${ring}${stroke('M6 5.5v3')}<circle cx="6" cy="3.75" r=".75" fill="currentColor" />`,
  },
} as const satisfies Record<string, StateDef>;

export type PillState = keyof typeof STATES;

export const isKnown = (value: unknown): value is PillState =>
  typeof value === 'string' && Object.hasOwn(STATES, value);
