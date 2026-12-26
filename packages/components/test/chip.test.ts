import { describe, expect, it } from 'vitest';
import { chipName, lookOf, showsEmpty, wrapOf } from '../src/chip/rules.ts';

const base = { text: 'AV', label: '', look: 'filled', circledText: 'circled' } as const;

describe('chip accessible name', () => {
  it('is the text for a filled chip', () => {
    expect(chipName(base)).toBe('AV');
  });
  it('adds ", circled" to a circled chip', () => {
    expect(chipName({ ...base, look: 'circled' })).toBe('AV, circled');
  });
  it('takes the app’s word for circled', () => {
    expect(chipName({ ...base, look: 'circled', circledText: 'marqué' })).toBe('AV, marqué');
  });
  it('leaves the word off when the app gives none', () => {
    expect(chipName({ ...base, look: 'circled', circledText: ' ' })).toBe('AV');
  });
  it('lets a label replace everything', () => {
    expect(chipName({ ...base, look: 'circled', label: 'Add a name' })).toBe('Add a name');
  });
  it('tidies white space and keeps the whole long text', () => {
    expect(chipName({ ...base, text: '  Dominic-Alexander \n Whitfield ' })).toBe(
      'Dominic-Alexander Whitfield',
    );
  });
  it('is empty with no text and no label, including an add chip', () => {
    expect(chipName({ ...base, text: '', look: 'add' })).toBe('');
    expect(chipName({ ...base, text: '', look: 'add', label: 'Add' })).toBe('Add');
  });
});

describe('looks and wraps', () => {
  it('fall back to the default', () => {
    expect(lookOf('circled')).toBe('circled');
    expect(lookOf('bold')).toBe('filled');
    expect(lookOf(null)).toBe('filled');
    expect(wrapOf('row')).toBe('row');
    expect(wrapOf('zigzag')).toBe('auto');
  });
});

describe('empty state', () => {
  it('shows only with no chips and some words', () => {
    expect(showsEmpty(0, 'Nobody waiting')).toBe(true);
    expect(showsEmpty(1, 'Nobody waiting')).toBe(false);
    expect(showsEmpty(0, '  ')).toBe(false);
  });
});
