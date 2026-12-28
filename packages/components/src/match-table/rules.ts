/** Pure helpers for the match table (briefs/match-table.md). No rules of the game live here. */
export type MatchStatus = 'inProgress' | 'provisional' | 'confirmed';
export type MatchLayout = 'auto' | 'landscape' | 'portrait';

export interface MatchSide {
  id: string;
  name: string;
}

/** Anything but the two later words reads as in progress. */
export function statusOf(value: unknown): MatchStatus {
  return value === 'provisional' || value === 'confirmed' ? value : 'inProgress';
}

export function layoutOf(value: unknown): MatchLayout {
  return value === 'landscape' || value === 'portrait' ? value : 'auto';
}

/** A score is a whole number of racks, never negative; anything else is 0. */
export function cleanScore(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

/** Both scores from whatever was set: a missing or short list reads as 0–0. */
export function cleanScores(value: unknown): [number, number] {
  const list: unknown[] = Array.isArray(value) ? value : [];
  return [cleanScore(list[0]), cleanScore(list[1])];
}

/** The ids the host allows, from whatever was set. */
export function cleanIds(value: unknown): string[] {
  return Array.isArray(value) ? value.map((id: unknown) => String(id)) : [];
}

function textOf(value: unknown, fallback: string): string {
  return typeof value === 'string' || typeof value === 'number' ? String(value) : fallback;
}

/** Two sides, always: a missing side is an empty one, so the table never throws on half-set props. */
export function cleanSides(value: unknown): [MatchSide, MatchSide] {
  const list = Array.isArray(value) ? (value as Partial<Record<keyof MatchSide, unknown>>[]) : [];
  const side = (i: number): MatchSide => ({
    id: textOf(list[i]?.id, `side-${String(i + 1)}`),
    name: textOf(list[i]?.name, '').trim(),
  });
  return [side(0), side(1)];
}

/** The index of the side with this id, or -1. */
export function indexOfSide(sides: readonly MatchSide[], id: string | null | undefined): number {
  return id === null || id === undefined ? -1 : sides.findIndex((side) => side.id === id);
}

/** A side's button is live when the host allows it, the match is on and the host is not busy. */
export function canGiveRack(
  side: MatchSide,
  allowed: readonly string[],
  status: MatchStatus,
  busy: boolean,
): boolean {
  return status === 'inProgress' && !busy && allowed.includes(side.id);
}

/** The name shown for a side: a placeholder for an empty one, so a button never reads " won". */
export function shownName(side: MatchSide, index: number): string {
  return side.name === '' ? `Player ${String(index + 1)}` : side.name;
}

/** "7–3": the winner's racks first. */
export function resultScore(score: readonly [number, number], winnerIndex: number): string {
  const won = score[winnerIndex === 1 ? 1 : 0];
  const lost = score[winnerIndex === 1 ? 0 : 1];
  return `${String(won)}–${String(lost)}`;
}

/** What the live region says: the whole line each time, so a late listener loses nothing. */
export function spokenSummary(args: {
  names: readonly [string, string];
  score: readonly [number, number];
  raceTo: number;
  status: MatchStatus;
  winnerIndex: number;
}): string {
  const { names, score, raceTo, status, winnerIndex } = args;
  const line = `${names[0]} ${String(score[0])}, ${names[1]} ${String(score[1])}.`;
  if (status === 'inProgress' || winnerIndex < 0) {
    return raceTo > 0 ? `${line} Race to ${String(raceTo)}.` : line;
  }
  const won = score[winnerIndex === 1 ? 1 : 0];
  const lost = score[winnerIndex === 1 ? 0 : 1];
  const head = status === 'provisional' ? 'Provisional result' : 'Final result';
  return `${head}: ${names[winnerIndex === 1 ? 1 : 0]} wins ${String(won)} to ${String(lost)}.`;
}
