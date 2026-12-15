import { readFileSync, readdirSync } from 'node:fs';
import Color from 'colorjs.io';
import { describe, expect, it } from 'vitest';
import { REQUIRED, cssName } from '../scripts/schema.ts';

type Modes = Partial<Record<'light' | 'dark', Record<string, string>>>;
const dist = new URL('../dist/', import.meta.url);
const themes = JSON.parse(readFileSync(new URL('tokens.json', dist), 'utf8')) as Record<
  string,
  Modes
>;

describe.each(Object.entries(themes))('theme %s', (name, modes) => {
  it('has at least one mode', () => {
    expect(Object.keys(modes).length).toBeGreaterThan(0);
  });

  describe.each(Object.entries(modes))('%s', (mode, values) => {
    it('defines every semantic token', () => {
      expect(REQUIRED.filter((path) => !(path in values))).toEqual([]);
    });

    it('resolves every colour to a hex value', () => {
      for (const [path, value] of Object.entries(values)) {
        expect(value, path).toMatch(/^#[0-9a-f]{6}$/i);
      }
    });

    // WCAG 2.x contrast. Text pairs need 4.5; the focus ring is not text, so 3.
    const textPairs = [
      ['color.text', 'color.bg'],
      ['color.text', 'color.surface'],
      ['color.muted', 'color.bg'],
      ['color.muted', 'color.surface'],
      ['color.accent-text', 'color.accent'],
      ['color.accent', 'color.bg'],
      ['color.ok', 'color.bg'],
      ['color.bad', 'color.bg'],
    ] as const;
    it.each(textPairs)('%s on %s meets 4.5:1', (fg, bg) => {
      const ratio = Color.contrast(values[bg] ?? '', values[fg] ?? '', 'WCAG21');
      expect(ratio, `${name} ${mode}`).toBeGreaterThanOrEqual(4.5);
    });
    it('focus ring meets 3:1 on the page', () => {
      const ratio = Color.contrast(values['color.bg'] ?? '', values['color.focus'] ?? '', 'WCAG21');
      expect(ratio).toBeGreaterThanOrEqual(3);
    });
  });

  it('writes a stylesheet for the theme', () => {
    const css = readFileSync(new URL(`${name}.css`, dist), 'utf8');
    for (const path of REQUIRED) expect(css).toContain(`${cssName(path)}:`);
    // Honoured by a toggle later, so it is part of the contract now.
    if (modes.light && modes.dark) {
      expect(css).toContain('prefers-color-scheme: dark');
      expect(css).toContain("[data-theme='dark']");
    }
  });
});

describe('holdfast compat names', () => {
  // Holdfast's stylesheet today (holdfast-web src/styles.css). Adopting the tokens must keep these.
  const legacy = [
    'bg',
    'surface',
    'text',
    'muted',
    'line',
    'accent',
    'accent-text',
    'good',
    'bad',
    'focus',
  ];
  const css = readFileSync(new URL('holdfast.compat.css', dist), 'utf8');
  it.each(legacy)('--%s is still defined', (name) => {
    expect(css).toMatch(new RegExp(`--${name}: var\\(--pb-color-[a-z-]+\\);`));
  });
  it('maps to tokens that exist', () => {
    for (const [, target] of css.matchAll(/var\((--pb-[a-z-]+)\)/g)) {
      const path = String(target).replace('--pb-', '').replace('color-', 'color.');
      expect(Object.keys(themes['holdfast']?.light ?? {})).toContain(path);
    }
  });
});

describe('package contents', () => {
  it('ships only built files', () => {
    expect(readdirSync(dist).sort()).toEqual([
      'holdfast.compat.css',
      'holdfast.css',
      'tokens.json',
    ]);
  });
});
