// The rules behind pb-countdown (briefs/countdown.md): pure, so they are tested without a page.
// `formatRemaining` is ported from holdfast-web's `formatDuration` (src/AuctionPage.tsx).

/** The connection states the countdown understands (the same words as the state pill). */
export type CountdownConnection = 'connecting' | 'live' | 'reconnecting' | 'offline';

/** Under this many milliseconds left, the countdown says "soon" (and shows it in words). */
export const SOON_MS = 60_000;

/** A jump bigger than this between two looks (a hidden tab, sleep, a clock change) says nothing. */
export const MAX_GAP_MS = 5_000;

/** The milestones said by default, in seconds left. */
export const DEFAULT_MILESTONES: readonly number[] = [300, 60, 10];

/** An ISO string or milliseconds as milliseconds, or null when it is neither (that is not known). */
export function parseInstant(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const text = value.trim();
  if (text === '') return null;
  const parsed = /^\d+$/.test(text) ? Number(text) : Date.parse(text);
  return Number.isFinite(parsed) ? parsed : null;
}

/** "42s", "4m 12s", "2h 5m": whole seconds rounded up, so it never says 0s before the end. */
export function formatRemaining(ms: number): string {
  const s = Math.ceil(Math.max(ms, 0) / 1000);
  if (s < 60) return `${String(s)}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${String(m)}m ${String(s % 60)}s`;
  return `${String(Math.floor(m / 60))}h ${String(m % 60)}m`;
}

const plural = (n: number, unit: string): string => `${String(n)} ${unit}${n === 1 ? '' : 's'}`;

/** A coarse reading for the accessible name, which changes about once a minute, not each second. */
export function coarseRemaining(ms: number): string {
  const s = Math.ceil(Math.max(ms, 0) / 1000);
  if (s < 60) return 'less than a minute';
  const minutes = Math.round(s / 60);
  if (minutes < 60) return `about ${plural(minutes, 'minute')}`;
  return `about ${plural(Math.round(minutes / 60), 'hour')}`;
}

/**
 * The milestone (in seconds) passed between two looks, or null. `previous` and `current` are the
 * milliseconds left. Counting down only; at most one is returned, the smallest passed; none when
 * the looks are far apart (the news would be old), or when nothing is left.
 */
export function milestoneCrossed(
  previous: number | null,
  current: number,
  milestones: readonly number[],
): number | null {
  if (previous === null || current <= 0 || previous - current > MAX_GAP_MS) return null;
  let found: number | null = null;
  for (const seconds of milestones) {
    const edge = seconds * 1000;
    if (previous > edge && current <= edge && (found === null || seconds < found)) found = seconds;
  }
  return found;
}

/** What a milestone sounds like. */
export function milestoneText(seconds: number, mode: 'ends' | 'starts'): string {
  const span = seconds % 60 === 0 ? plural(seconds / 60, 'minute') : plural(seconds, 'second');
  return mode === 'ends' ? `${span} left` : `Starts in ${span}`;
}

/** The share of the whole span still to run, 0 to 1, or null when there is no span to measure. */
export function remainingShare(from: number | null, target: number, now: number): number | null {
  if (from === null || target <= from) return null;
  return Math.min(1, Math.max(0, (target - now) / (target - from)));
}

/** `announce-at="300, 60, 10"` as a list of positive whole seconds, largest first. */
export function parseMilestones(value: string | null): number[] {
  return (value ?? '')
    .split(',')
    .map((part) => Number(part.trim()))
    .filter((n) => Number.isInteger(n) && n > 0)
    .sort((a, b) => b - a);
}
