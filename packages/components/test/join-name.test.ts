import { describe, expect, it } from 'vitest';
import { NAME_MAX, isValidName } from '../src/join-form/name.ts';

describe('isValidName', () => {
  it('accepts 1 to 12 characters', () => {
    expect(isValidName('S')).toBe(true);
    expect(isValidName('Sam')).toBe(true);
    expect(isValidName('abcdefghijkl')).toBe(true);
    expect(NAME_MAX).toBe(12);
  });

  it('rejects an empty or blank name', () => {
    expect(isValidName('')).toBe(false);
    expect(isValidName('   ')).toBe(false);
    expect(isValidName('\u00a0')).toBe(false);
  });

  it('counts after trimming', () => {
    expect(isValidName('  Sam  ')).toBe(true);
    expect(isValidName('  abcdefghijkl  ')).toBe(true);
    expect(isValidName('abcdefghijklm')).toBe(false);
    expect(isValidName('  abcdefghijklm  ')).toBe(false);
  });

  it('counts a code point once, so an emoji is one character', () => {
    expect(isValidName('🎲'.repeat(12))).toBe(true);
    expect(isValidName('🎲'.repeat(13))).toBe(false);
  });

  it('rejects control characters anywhere inside', () => {
    expect(isValidName('Sa\u0000m')).toBe(false);
    expect(isValidName('Sa\tm')).toBe(false);
    expect(isValidName('Sa\nm')).toBe(false);
    expect(isValidName('Sa\u007fm')).toBe(false);
    expect(isValidName('Sa\u0085m')).toBe(false);
  });

  it('keeps ordinary spaces and punctuation inside a name', () => {
    expect(isValidName('Mary Ann')).toBe(true);
    expect(isValidName("O'Neil-Ng")).toBe(true);
  });
});
