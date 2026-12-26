// The rules behind pb-ring (briefs/ring.md): pure, so they are tested without a page.

export type RingTone = 'auto' | 'neutral' | 'low' | 'out';
export type ShownTone = 'neutral' | 'low' | 'out';

/** The share left below which `auto` turns the ring to the low tone (rack-clock's 17%). */
export const LOW_AT = 0.17;

/** A share left in [0, 1], or null for "not running". A missing or non-numeric value is null. */
export function clampRemaining(remaining: number | null | undefined): number | null {
  if (remaining === null || remaining === undefined || !Number.isFinite(remaining)) return null;
  return Math.min(1, Math.max(0, remaining));
}

/** The tone drawn: an explicit tone wins; `auto` is out at zero, low under `lowAt`, else neutral. */
export function toneOf(
  remaining: number | null,
  tone: RingTone = 'auto',
  lowAt: number = LOW_AT,
): ShownTone {
  if (tone !== 'auto') return tone === 'low' || tone === 'out' ? tone : 'neutral';
  if (remaining === null) return 'neutral';
  if (remaining <= 0) return 'out';
  return remaining < lowAt ? 'low' : 'neutral';
}

/** The stroke-dashoffset (on a path of length 100) that leaves `remaining` of the ring drawn. */
export function dashOffset(remaining: number): number {
  return 100 * (1 - remaining);
}
