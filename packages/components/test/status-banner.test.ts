import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { STATES } from '../src/state-pill/states.ts';
import { STATUSES } from '../src/status-banner/statuses.ts';

const entries = Object.entries(STATUSES);

describe('status banner vocabulary', () => {
  it('matches the table in the brief', () => {
    const brief = readFileSync(new URL('../briefs/status-banner.md', import.meta.url), 'utf8');
    const rows = [
      ...brief.matchAll(/^\| `([a-z]+)` \| "([^"]+)" \| (none|"[^"]+") \| [^|]+ \| ([^|]+) \|$/gm),
    ].map((m) => [m[1], m[2], m[3] === 'none' ? undefined : m[3]?.slice(1, -1), m[4]?.trim()]);
    const code = entries.map(([key, def]) => [
      key,
      def.words,
      def.action,
      def.closeCode === undefined ? '(not a close)' : String(def.closeCode),
    ]);
    // `missing` has no Crapless status, so its row says so; the other columns still match.
    expect(code).toEqual(rows);
  });

  it('has six statuses, with missing for euchre close 4004', () => {
    expect(entries).toHaveLength(6);
    expect(STATUSES.missing.closeCode).toBe(4004);
  });

  it('gives every status its own glyph and a real pill glyph', () => {
    const glyphs = entries.map(([, def]) => def.glyph);
    expect(new Set(glyphs).size).toBe(glyphs.length);
    for (const glyph of glyphs) expect(STATES).toHaveProperty(glyph);
  });

  it('gives every status its own words', () => {
    const words = entries.map(([, def]) => def.words);
    expect(new Set(words).size).toBe(words.length);
  });

  it('offers an action for every status but connecting', () => {
    for (const [key, def] of entries) {
      expect(def.action === undefined).toBe(key === 'connecting');
    }
  });

  it('never gives two statuses the same euchre close code', () => {
    const codes = entries.flatMap(([, def]) =>
      def.closeCode === undefined ? [] : [def.closeCode],
    );
    expect(new Set(codes).size).toBe(codes.length);
  });
});
