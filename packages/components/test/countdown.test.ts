import { describe, expect, it } from 'vitest';
import {
  MAX_GAP_MS,
  coarseRemaining,
  formatRemaining,
  milestoneCrossed,
  milestoneText,
  parseInstant,
  parseMilestones,
  remainingShare,
} from '../src/countdown/rules.ts';

describe('formatRemaining', () => {
  it('counts seconds, minutes and hours, rounding up', () => {
    expect(formatRemaining(42_000)).toBe('42s');
    expect(formatRemaining(41_001)).toBe('42s');
    expect(formatRemaining(60_000)).toBe('1m 0s');
    expect(formatRemaining(252_000)).toBe('4m 12s');
    expect(formatRemaining(3_600_000)).toBe('1h 0m');
    expect(formatRemaining(7_500_000)).toBe('2h 5m');
  });
  it('never goes below zero', () => {
    expect(formatRemaining(-5_000)).toBe('0s');
  });
});

describe('coarseRemaining', () => {
  it('changes about once a minute', () => {
    expect(coarseRemaining(59_000)).toBe('less than a minute');
    expect(coarseRemaining(252_000)).toBe('about 4 minutes');
    expect(coarseRemaining(60_000)).toBe('about 1 minute');
    expect(coarseRemaining(7_500_000)).toBe('about 2 hours');
  });
});

describe('parseInstant', () => {
  it('reads ISO text and milliseconds, and nothing else', () => {
    expect(parseInstant('2026-12-21T12:00:00Z')).toBe(Date.UTC(2026, 11, 21, 12));
    expect(parseInstant(1000)).toBe(1000);
    expect(parseInstant('1000')).toBe(1000);
  });
  it('is not known, never 0, for missing or invalid input', () => {
    for (const bad of [null, undefined, '', '  ', 'soon', Number.NaN]) {
      expect(parseInstant(bad)).toBeNull();
    }
  });
});

describe('milestoneCrossed', () => {
  const marks = [300, 60, 10];
  it('says a milestone once, when it is passed going down', () => {
    expect(milestoneCrossed(301_000, 300_000, marks)).toBe(300);
    expect(milestoneCrossed(300_000, 299_000, marks)).toBeNull();
    expect(milestoneCrossed(61_000, 59_000, marks)).toBe(60);
    expect(milestoneCrossed(11_000, 10_000, marks)).toBe(10);
  });
  it('says exactly the milestones over a two-minute run, one tick a second', () => {
    const said: number[] = [];
    let previous: number | null = null;
    for (let left = 125_000; left >= 0; left -= 1000) {
      const crossed = milestoneCrossed(previous, left, marks);
      if (crossed !== null) said.push(crossed);
      previous = left;
    }
    expect(said).toEqual([60, 10]);
  });
  it('says nothing on the first look, whatever has already passed', () => {
    expect(milestoneCrossed(null, 5_000, marks)).toBeNull();
  });
  it('says nothing after a long gap, and nothing at the end', () => {
    expect(milestoneCrossed(120_000, 30_000, marks)).toBeNull();
    expect(milestoneCrossed(MAX_GAP_MS + 60_000, 59_000, marks)).toBeNull();
    expect(milestoneCrossed(1_000, 0, marks)).toBeNull();
  });
  it('says nothing when the clock goes back', () => {
    expect(milestoneCrossed(30_000, 90_000, marks)).toBeNull();
  });
  it('gives the smallest when two are passed at once', () => {
    expect(milestoneCrossed(61_000, 9_000, [60, 10])).toBeNull(); // a gap this long is not news
    expect(milestoneCrossed(12_000, 8_000, [10, 9])).toBe(9);
  });
});

describe('milestoneText', () => {
  it('uses minutes for whole minutes', () => {
    expect(milestoneText(300, 'ends')).toBe('5 minutes left');
    expect(milestoneText(60, 'ends')).toBe('1 minute left');
    expect(milestoneText(10, 'ends')).toBe('10 seconds left');
    expect(milestoneText(60, 'starts')).toBe('Starts in 1 minute');
  });
});

describe('remainingShare', () => {
  it('is the part of the span still to run', () => {
    expect(remainingShare(0, 1000, 250)).toBe(0.75);
    expect(remainingShare(0, 1000, -50)).toBe(1);
    expect(remainingShare(0, 1000, 2000)).toBe(0);
  });
  it('has nothing to measure without a start, or with an empty span', () => {
    expect(remainingShare(null, 1000, 0)).toBeNull();
    expect(remainingShare(1000, 1000, 0)).toBeNull();
  });
});

describe('parseMilestones', () => {
  it('reads a list, largest first, ignoring what is not a positive whole number', () => {
    expect(parseMilestones('10, 300, 60')).toEqual([300, 60, 10]);
    expect(parseMilestones('0, -5, x, 2.5')).toEqual([]);
    expect(parseMilestones('')).toEqual([]);
  });
});
