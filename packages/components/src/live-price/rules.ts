// The rules behind pb-live-price (briefs/live-price.md): pure, so they are tested without a page.
import type { CountdownConnection } from '../countdown/rules.ts';

/** The connection states the price understands (the same words as the state pill). */
export type PriceConnection = CountdownConnection;

/** At most one spoken change this often: a bid war says the latest, not every bid. */
export const MIN_GAP_MS = 1000;

/** How long the change cue stays. */
export const CUE_MS = 1000;

export type PriceView = 'price' | 'empty' | 'unknown';

/**
 * What the element shows. A number is a price. Known and empty ("no bids yet") is the app's words.
 * Anything else is not known, drawn as a dash and "Not known": never `$0.00`, never 0.
 */
export function priceView(value: number | null, empty: boolean): PriceView {
  if (typeof value === 'number' && Number.isFinite(value)) return 'price';
  return empty ? 'empty' : 'unknown';
}

/** The caption under a price that may be out of date, or the empty string when it is fresh. */
export function captionFor(state: PriceConnection, final: boolean): string {
  if (final) return '';
  switch (state) {
    case 'reconnecting':
      return 'Last known, reconnecting';
    case 'offline':
      return 'Last known, offline';
    case 'connecting':
      return 'Connecting\u2026';
    default:
      return '';
  }
}

/** Whether the price should be drawn as possibly out of date (muted, not faded). */
export const isStale = (state: PriceConnection, final: boolean): boolean =>
  !final && (state === 'reconnecting' || state === 'offline');

/** Whether a change may be spoken now: not while the connection is in doubt, nor once final. */
export const maySpeak = (state: PriceConnection, final: boolean): boolean =>
  !final && state === 'live';

/** Milliseconds to wait before speaking, given when something was last spoken. 0 means now. */
export function waitBeforeSpeaking(lastSpokenAt: number | null, now: number): number {
  if (lastSpokenAt === null) return 0;
  return Math.max(0, lastSpokenAt + MIN_GAP_MS - now);
}

/** What is said for a change: the app's sentence, or "label, price". Empty says nothing. */
export function spokenText(announcement: string, label: string, display: string): string {
  const sentence = announcement.trim();
  if (sentence !== '') return sentence;
  const price = display.trim();
  if (price === '') return '';
  const name = label.trim();
  return name === '' ? price : `${name}, ${price}`;
}
