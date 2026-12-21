// The rules behind pb-freshness (briefs/freshness.md): pure, so they are tested without a page.
// Reading an instant (an ISO string or milliseconds) is `parseInstant` from the countdown.

/** What the app says about its content. `fresh` is the default and makes no claim. */
export type FreshnessState = 'connecting' | 'fresh' | 'stale' | 'reconnecting' | 'offline';

const plural = (n: number, unit: string): string => `${String(n)} ${unit}${n === 1 ? '' : 's'}`;

/**
 * An age in coarse words: "less than a minute ago", "5 minutes ago", "3 hours ago", "2 days ago".
 * Rounded down, never a count of seconds, and a clock that is ahead (a negative age) reads as
 * "less than a minute ago". It changes about once a minute at most.
 */
export function formatAge(ms: number): string {
  const minutes = Math.floor(Math.max(ms, 0) / 60_000);
  if (minutes < 1) return 'less than a minute ago';
  if (minutes < 60) return `${plural(minutes, 'minute')} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${plural(hours, 'hour')} ago`;
  return `${plural(Math.floor(hours / 24), 'day')} ago`;
}

/**
 * The state that is drawn. `fresh` becomes `stale` by itself once the content is older than
 * `staleAfter` seconds; the app's own other states are kept as given. No age or no limit means no
 * claim is made.
 */
export function effectiveState(
  state: FreshnessState,
  ageMs: number | null,
  staleAfter: number | null,
): FreshnessState {
  if (state !== 'fresh') return state;
  if (ageMs === null || staleAfter === null || !(staleAfter > 0)) return 'fresh';
  return ageMs > staleAfter * 1000 ? 'stale' : 'fresh';
}

/** How the age is phrased: the app's own words as given, else the client clock, else not at all. */
export function ageWords(ageText: string, ageMs: number | null): string | null {
  const given = ageText.trim();
  if (given !== '') return given;
  return ageMs === null ? null : formatAge(ageMs);
}

/** The caption bar's words. `null` means no bar: a fresh region that was not asked to show its age. */
export function freshnessCaption(
  state: FreshnessState,
  label: string,
  age: string | null,
  showAge: boolean,
): string | null {
  const lead = label.trim() === '' ? 'Last known' : label.trim();
  const asOf = age === null ? '' : `, as of ${age}`;
  switch (state) {
    case 'connecting':
      return 'Connecting\u2026';
    case 'fresh':
      if (!showAge) return null;
      return age === null ? 'Not known when this was last updated' : `As of ${age}`;
    case 'stale':
      return age === null ? `${lead}, age not known` : `${lead}${asOf}`;
    case 'reconnecting':
      return `${lead}${asOf}, reconnecting`;
    case 'offline':
      return `${lead}${asOf}, offline`;
  }
}

/** Does the state make a claim that the content may be old? Drawn dashed, with a mark. */
export function isOld(state: FreshnessState): boolean {
  return state === 'stale' || state === 'reconnecting' || state === 'offline';
}

/**
 * What to say when the state changes, or null. Said once per change, never for the first look and
 * never while connecting (a first connection is not news); a tick that changes only the age says
 * nothing.
 */
export function announcement(previous: FreshnessState | null, next: FreshnessState): string | null {
  if (previous === null || previous === next) return null;
  if (previous === 'connecting' || next === 'connecting') return null;
  switch (next) {
    case 'stale':
      return 'This may be out of date';
    case 'reconnecting':
      return 'Reconnecting: this may be out of date';
    case 'offline':
      return 'Offline: this may be out of date';
    case 'fresh':
      return 'Up to date';
    default:
      return null;
  }
}
