import { describe, expect, it } from 'vitest';
import {
  ageWords,
  announcement,
  freshnessCaption,
  effectiveState,
  formatAge,
  isOld,
} from '../src/freshness/rules.ts';
import { parseInstant } from '../src/countdown/rules.ts';

const MIN = 60_000;
const HOUR = 60 * MIN;

describe('formatAge', () => {
  it('is coarse words, never seconds', () => {
    expect(formatAge(0)).toBe('less than a minute ago');
    expect(formatAge(59_000)).toBe('less than a minute ago');
    expect(formatAge(MIN)).toBe('1 minute ago');
    expect(formatAge(5 * MIN + 40_000)).toBe('5 minutes ago');
    expect(formatAge(HOUR)).toBe('1 hour ago');
    expect(formatAge(3 * HOUR + 59 * MIN)).toBe('3 hours ago');
    expect(formatAge(24 * HOUR)).toBe('1 day ago');
    expect(formatAge(3 * 24 * HOUR)).toBe('3 days ago');
  });
  it('reads a clock that is ahead as just now, never a negative age', () => {
    expect(formatAge(-5 * MIN)).toBe('less than a minute ago');
  });
  it('changes about once a minute', () => {
    expect(formatAge(2 * MIN)).toBe(formatAge(2 * MIN + 59_000));
  });
});

describe('parseInstant', () => {
  it('reads ISO text and milliseconds, and nothing else', () => {
    expect(parseInstant('2026-12-21T12:00:00Z')).toBe(Date.UTC(2026, 11, 21, 12));
    expect(parseInstant(1000)).toBe(1000);
    expect(parseInstant('1000')).toBe(1000);
  });
  it('is not known, never 0, for missing or invalid input', () => {
    for (const bad of [null, undefined, '', ' ', 'yesterday', Number.NaN]) {
      expect(parseInstant(bad)).toBeNull();
    }
  });
});

describe('effectiveState', () => {
  it('turns fresh into stale once older than stale-after', () => {
    expect(effectiveState('fresh', 4 * MIN, 300)).toBe('fresh');
    expect(effectiveState('fresh', 300_000, 300)).toBe('fresh');
    expect(effectiveState('fresh', 300_001, 300)).toBe('stale');
  });
  it('makes no claim without an age or without a limit', () => {
    expect(effectiveState('fresh', null, 300)).toBe('fresh');
    expect(effectiveState('fresh', 9 * HOUR, null)).toBe('fresh');
    expect(effectiveState('fresh', 9 * HOUR, 0)).toBe('fresh');
  });
  it('keeps the app’s other states as given, whatever the age', () => {
    for (const state of ['connecting', 'stale', 'reconnecting', 'offline'] as const) {
      expect(effectiveState(state, 0, 300)).toBe(state);
    }
  });
});

describe('ageWords', () => {
  it('uses the app’s words as given, with no client clock', () => {
    expect(ageWords('about 5 minutes ago', null)).toBe('about 5 minutes ago');
    expect(ageWords(' 5 minutes ago ', 99 * HOUR)).toBe('5 minutes ago');
  });
  it('falls back to the clock, then to not known', () => {
    expect(ageWords('', 3 * HOUR)).toBe('3 hours ago');
    expect(ageWords('', null)).toBeNull();
  });
});

describe('freshnessCaption', () => {
  it('says nothing for fresh unless asked', () => {
    expect(freshnessCaption('fresh', 'Last known', '4 minutes ago', false)).toBeNull();
    expect(freshnessCaption('fresh', 'Last known', '4 minutes ago', true)).toBe(
      'As of 4 minutes ago',
    );
  });
  it('says not known, never “0 seconds ago”, with no age', () => {
    expect(freshnessCaption('fresh', 'Last known', null, true)).toBe(
      'Not known when this was last updated',
    );
    expect(freshnessCaption('stale', 'Last known', null, false)).toBe('Last known, age not known');
  });
  it('puts the old states in words', () => {
    expect(freshnessCaption('stale', 'Last known', '3 days ago', false)).toBe(
      'Last known, as of 3 days ago',
    );
    expect(freshnessCaption('reconnecting', 'Last known', null, false)).toBe(
      'Last known, reconnecting',
    );
    expect(freshnessCaption('offline', 'Last known', '5 minutes ago', false)).toBe(
      'Last known, as of 5 minutes ago, offline',
    );
    expect(freshnessCaption('connecting', 'Last known', null, false)).toBe('Connecting\u2026');
  });
  it('uses the app’s lead words, and the default when blank', () => {
    expect(freshnessCaption('stale', 'Last sync', '2 days ago', false)).toBe(
      'Last sync, as of 2 days ago',
    );
    expect(freshnessCaption('stale', '  ', '2 days ago', false)).toBe(
      'Last known, as of 2 days ago',
    );
  });
  it('never draws a number of zero', () => {
    for (const state of ['connecting', 'fresh', 'stale', 'reconnecting', 'offline'] as const) {
      expect(freshnessCaption(state, 'Last known', null, true) ?? '').not.toMatch(/\b0\b/);
    }
  });
});

describe('isOld', () => {
  it('is old for stale, reconnecting and offline only', () => {
    expect(isOld('stale')).toBe(true);
    expect(isOld('reconnecting')).toBe(true);
    expect(isOld('offline')).toBe(true);
    expect(isOld('fresh')).toBe(false);
    expect(isOld('connecting')).toBe(false);
  });
});

describe('announcement', () => {
  it('says a change of state once', () => {
    expect(announcement('fresh', 'stale')).toBe('This may be out of date');
    expect(announcement('fresh', 'reconnecting')).toBe('Reconnecting: this may be out of date');
    expect(announcement('reconnecting', 'fresh')).toBe('Up to date');
  });
  it('says nothing on the first look or when the state is unchanged', () => {
    expect(announcement(null, 'stale')).toBeNull();
    expect(announcement('stale', 'stale')).toBeNull();
  });
  it('says nothing for a first connection', () => {
    expect(announcement('connecting', 'fresh')).toBeNull();
    expect(announcement('fresh', 'connecting')).toBeNull();
  });
});
