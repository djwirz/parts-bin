import { describe, expect, it } from 'vitest';
import {
  canGiveRack,
  cleanScore,
  cleanSides,
  indexOfSide,
  layoutOf,
  resultScore,
  shownName,
  spokenSummary,
  statusOf,
} from '../src/match-table/rules.ts';

const sam = { id: 's', name: 'Sam' };
const dan = { id: 'd', name: 'Dan' };

describe('reading what the host gave', () => {
  it('reads anything but the two later statuses as in progress', () => {
    expect(statusOf('provisional')).toBe('provisional');
    expect(statusOf('confirmed')).toBe('confirmed');
    expect(statusOf('inProgress')).toBe('inProgress');
    expect(statusOf('done')).toBe('inProgress');
    expect(statusOf(undefined)).toBe('inProgress');
  });
  it('reads an unknown layout as auto', () => {
    expect(layoutOf('portrait')).toBe('portrait');
    expect(layoutOf('landscape')).toBe('landscape');
    expect(layoutOf('sideways')).toBe('auto');
  });
  it('keeps scores to whole, non-negative racks', () => {
    expect(cleanScore(3)).toBe(3);
    expect(cleanScore(3.9)).toBe(3);
    expect(cleanScore(-1)).toBe(0);
    expect(cleanScore(Number.NaN)).toBe(0);
    expect(cleanScore('4')).toBe(0);
  });
  it('always has two sides, with ids, whatever was set', () => {
    expect(cleanSides(undefined).map((s) => s.name)).toEqual(['', '']);
    expect(cleanSides([sam]).map((s) => s.id)).toEqual(['s', 'side-2']);
    expect(cleanSides([{ id: 'a', name: '  Al  ' }, dan])[0].name).toBe('Al');
  });
  it('finds a side by id', () => {
    expect(indexOfSide([sam, dan], 'd')).toBe(1);
    expect(indexOfSide([sam, dan], 'x')).toBe(-1);
    expect(indexOfSide([sam, dan], null)).toBe(-1);
  });
  it('names an empty side so a button never reads " won the rack"', () => {
    expect(shownName({ id: 'a', name: '' }, 1)).toBe('Player 2');
    expect(shownName(sam, 0)).toBe('Sam');
  });
});

describe('who may give a rack', () => {
  it('needs the host to allow the side, the match to be on, and the host not busy', () => {
    expect(canGiveRack(sam, ['s'], 'inProgress', false)).toBe(true);
    expect(canGiveRack(sam, ['d'], 'inProgress', false)).toBe(false);
    expect(canGiveRack(sam, [], 'inProgress', false)).toBe(false);
    expect(canGiveRack(sam, ['s'], 'provisional', false)).toBe(false);
    expect(canGiveRack(sam, ['s'], 'confirmed', false)).toBe(false);
    expect(canGiveRack(sam, ['s'], 'inProgress', true)).toBe(false);
  });
});

describe('what is said', () => {
  it('writes the winner first in a result', () => {
    expect(resultScore([3, 7], 1)).toBe('7–3');
    expect(resultScore([7, 3], 0)).toBe('7–3');
  });
  it('says the whole score and the race while the match is on', () => {
    const args = {
      names: ['Sam', 'Dan'] as const,
      score: [3, 2] as const,
      raceTo: 7,
      status: 'inProgress' as const,
      winnerIndex: -1,
    };
    expect(spokenSummary(args)).toBe('Sam 3, Dan 2. Race to 7.');
    expect(spokenSummary({ ...args, raceTo: 0 })).toBe('Sam 3, Dan 2.');
  });
  it('says a provisional and a final result with the winner first', () => {
    const base = {
      names: ['Sam', 'Dan'] as const,
      score: [3, 7] as const,
      raceTo: 7,
      winnerIndex: 1,
    };
    expect(spokenSummary({ ...base, status: 'provisional' })).toBe(
      'Provisional result: Dan wins 7 to 3.',
    );
    expect(spokenSummary({ ...base, status: 'confirmed' })).toBe('Final result: Dan wins 7 to 3.');
  });
  it('falls back to the score line if the host names no winner', () => {
    expect(
      spokenSummary({
        names: ['Sam', 'Dan'],
        score: [7, 3],
        raceTo: 7,
        status: 'provisional',
        winnerIndex: -1,
      }),
    ).toBe('Sam 7, Dan 3. Race to 7.');
  });
});
