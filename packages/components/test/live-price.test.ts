import { describe, expect, it } from 'vitest';
import {
  MIN_GAP_MS,
  captionFor,
  isStale,
  maySpeak,
  priceView,
  spokenText,
  waitBeforeSpeaking,
} from '../src/live-price/rules.ts';

describe('priceView', () => {
  it('shows a number as a price', () => {
    expect(priceView(1200, false)).toBe('price');
    expect(priceView(1200, true)).toBe('price');
  });
  it('is the app’s words when known and empty', () => {
    expect(priceView(null, true)).toBe('empty');
  });
  it('is not known, never a price, for anything else', () => {
    expect(priceView(null, false)).toBe('unknown');
    expect(priceView(Number.NaN, false)).toBe('unknown');
    expect(priceView(undefined as unknown as null, false)).toBe('unknown');
  });
});

describe('the connection', () => {
  it('captions a price that may be out of date, in words', () => {
    expect(captionFor('reconnecting', false)).toBe('Last known, reconnecting');
    expect(captionFor('offline', false)).toBe('Last known, offline');
    expect(captionFor('connecting', false)).toBe('Connecting\u2026');
    expect(captionFor('live', false)).toBe('');
  });
  it('has no live cue once final', () => {
    for (const state of ['connecting', 'live', 'reconnecting', 'offline'] as const) {
      expect(captionFor(state, true)).toBe('');
      expect(isStale(state, true)).toBe(false);
      expect(maySpeak(state, true)).toBe(false);
    }
  });
  it('is stale only when reconnecting or offline', () => {
    expect(isStale('reconnecting', false)).toBe(true);
    expect(isStale('offline', false)).toBe(true);
    expect(isStale('connecting', false)).toBe(false);
    expect(isStale('live', false)).toBe(false);
  });
  it('speaks only while live', () => {
    expect(maySpeak('live', false)).toBe(true);
    expect(maySpeak('reconnecting', false)).toBe(false);
    expect(maySpeak('connecting', false)).toBe(false);
  });
});

describe('waitBeforeSpeaking', () => {
  it('speaks at once the first time, then at most once a second', () => {
    expect(waitBeforeSpeaking(null, 5000)).toBe(0);
    expect(waitBeforeSpeaking(5000, 5000)).toBe(MIN_GAP_MS);
    expect(waitBeforeSpeaking(5000, 5400)).toBe(600);
    expect(waitBeforeSpeaking(5000, 6000)).toBe(0);
    expect(waitBeforeSpeaking(5000, 9000)).toBe(0);
  });
});

describe('spokenText', () => {
  it('prefers the app’s sentence', () => {
    expect(spokenText('New high bid $12.00 by Bidder 3f9a.', 'Current high bid', '$12.00')).toBe(
      'New high bid $12.00 by Bidder 3f9a.',
    );
  });
  it('falls back to label and price, or the price alone', () => {
    expect(spokenText('', 'Current high bid', '$12.00')).toBe('Current high bid, $12.00');
    expect(spokenText('  ', '', '$12.00')).toBe('$12.00');
  });
  it('says nothing when there is nothing to say', () => {
    expect(spokenText('', 'Current high bid', '  ')).toBe('');
  });
});
