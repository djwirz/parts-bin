import { describe, expect, it } from 'vitest';
import { countIsOk, tabStop, targetIndex, type ChoiceState } from '../src/choice-group/rules.ts';

const c = (...flags: boolean[]): ChoiceState[] =>
  flags.map((disabled, i) => ({ value: `v${String(i)}`, disabled }));

describe('targetIndex', () => {
  const four = c(false, false, false, false);
  it('moves forward and back with the arrows, either axis', () => {
    expect(targetIndex('ArrowRight', 0, four)).toBe(1);
    expect(targetIndex('ArrowDown', 1, four)).toBe(2);
    expect(targetIndex('ArrowLeft', 2, four)).toBe(1);
    expect(targetIndex('ArrowUp', 1, four)).toBe(0);
  });
  it('wraps at both ends', () => {
    expect(targetIndex('ArrowRight', 3, four)).toBe(0);
    expect(targetIndex('ArrowLeft', 0, four)).toBe(3);
  });
  it('skips disabled choices', () => {
    expect(targetIndex('ArrowRight', 0, c(false, true, false))).toBe(2);
    expect(targetIndex('ArrowLeft', 0, c(false, true, true))).toBe(0);
  });
  it('goes to the first and last enabled with Home and End', () => {
    const some = c(true, false, false, true);
    expect(targetIndex('Home', 2, some)).toBe(1);
    expect(targetIndex('End', 1, some)).toBe(2);
  });
  it('has no target when nothing is enabled or the key is not the group', () => {
    expect(targetIndex('ArrowRight', 0, c(true, true))).toBeUndefined();
    expect(targetIndex('Home', 0, c(true, true))).toBeUndefined();
    expect(targetIndex('End', 0, c(true, true))).toBeUndefined();
    expect(targetIndex('a', 0, four)).toBeUndefined();
  });
});

describe('tabStop', () => {
  it('is the chosen choice', () => {
    expect(tabStop('v2', c(false, false, false))).toBe(2);
  });
  it('is the first enabled choice when none is chosen or the chosen one is disabled', () => {
    expect(tabStop('', c(true, false, false))).toBe(1);
    expect(tabStop('v0', c(true, false))).toBe(1);
    expect(tabStop('nope', c(false, false))).toBe(0);
  });
  it('is none when all are disabled', () => {
    expect(tabStop('', c(true, true))).toBe(-1);
  });
});

describe('countIsOk', () => {
  it('allows two to four', () => {
    expect([1, 2, 3, 4, 5].map(countIsOk)).toEqual([false, true, true, true, false]);
  });
});
