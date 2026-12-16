import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { STATES } from '../src/state-pill/states.ts';

const entries = Object.entries(STATES);

describe('state pill vocabulary', () => {
  it('matches the approved table in the brief', () => {
    const brief = readFileSync(new URL('../briefs/state-pill.md', import.meta.url), 'utf8');
    const rows = [...brief.matchAll(/^\|[^|]*\| `([a-z-]+)` \| ([^|]+) \| ([a-z]+) \|$/gm)].map(
      (m) => [m[1], m[2]?.trim(), m[3]],
    );
    const code = entries.map(([key, def]) => [
      key,
      key === 'info' ? '(set by the app)' : def.label,
      def.tone,
    ]);
    expect(code).toEqual(rows);
  });

  it('gives every state its own glyph, so no two read alike without colour', () => {
    const glyphs = entries.map(([, def]) => def.glyph);
    expect(new Set(glyphs).size).toBe(glyphs.length);
  });

  it('gives every state its own word', () => {
    const labels = entries.map(([, def]) => def.label);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('never draws "not known" as a number', () => {
    expect(STATES['not-known'].label).not.toMatch(/\d/);
    expect(STATES['not-known'].glyph).not.toMatch(/<text/);
  });
});
