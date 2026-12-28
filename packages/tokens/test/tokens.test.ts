import { readFileSync, readdirSync } from 'node:fs';
import Color from 'colorjs.io';
import { describe, expect, it } from 'vitest';
import {
  REQUIRED,
  REQUIRED_ACTION,
  REQUIRED_BALL,
  REQUIRED_CARD,
  REQUIRED_MODE,
  REQUIRED_SEAT,
  cssName,
} from '../scripts/schema.ts';

type Modes = Partial<Record<'light' | 'dark', Record<string, string>>>;
const dist = new URL('../dist/', import.meta.url);
const built = JSON.parse(readFileSync(new URL('tokens.json', dist), 'utf8')) as Record<
  string,
  Modes
> & {
  $shared: Record<string, string>;
  $modes: Record<string, Record<string, Record<string, string>>>;
};
const { $shared: shared, $modes: modes, ...themes } = built;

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
      ['color.warn', 'color.bg'],
      ['color.warn', 'color.surface'],
    ] as const;
    it.each(textPairs)('%s on %s meets 4.5:1', (fg, bg) => {
      const ratio = Color.contrast(values[bg] ?? '', values[fg] ?? '', 'WCAG21');
      expect(ratio, `${name} ${mode}`).toBeGreaterThanOrEqual(4.5);
    });
    it('defines the whole card group or none of it', () => {
      const has = REQUIRED_CARD.filter((path) => path in values);
      expect(has.length === 0 || has.length === REQUIRED_CARD.length).toBe(true);
    });
    it('draws a card whose ink and suits meet 4.5:1 on its face', () => {
      if (!('color.card.surface' in values)) return;
      for (const ink of [
        'color.card.ink',
        'color.card.suit-red',
        'color.card.suit-black',
      ] as const) {
        const ratio = Color.contrast(
          values['color.card.surface'] ?? '',
          values[ink] ?? '',
          'WCAG21',
        );
        expect(ratio, `${name} ${mode} ${ink}`).toBeGreaterThanOrEqual(4.5);
      }
    });
    it('lifts the card edge 3:1 off the page', () => {
      if (!('color.card.edge' in values)) return;
      const ratio = Color.contrast(
        values['color.bg'] ?? '',
        values['color.card.edge'] ?? '',
        'WCAG21',
      );
      expect(ratio, `${name} ${mode}`).toBeGreaterThanOrEqual(3);
    });
    it('keeps red and black suits apart', () => {
      if (!('color.card.suit-red' in values)) return;
      const d = Color.deltaE(
        values['color.card.suit-red'] ?? '',
        values['color.card.suit-black'] ?? '',
        '2000',
      );
      expect(d).toBeGreaterThanOrEqual(30);
    });
    it('defines the action pair or neither, and reads 4.5:1 when it does', () => {
      const has = REQUIRED_ACTION.filter((path) => path in values);
      expect(has.length === 0 || has.length === REQUIRED_ACTION.length).toBe(true);
      if (has.length === 0) return;
      const ratio = Color.contrast(
        values['color.action'] ?? '',
        values['color.action-text'] ?? '',
        'WCAG21',
      );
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

describe('shared scales', () => {
  const required = [
    'space.1',
    'space.2',
    'space.3',
    'space.4',
    'space.5',
    'space.6',
    'radius.sm',
    'radius.md',
    'radius.pill',
    'font.family.sans',
    'font.size.sm',
    'font.size.md',
    'font.size.lg',
  ];
  it('defines every scale step', () => {
    expect(required.filter((path) => !(path in shared))).toEqual([]);
  });
  it('writes lengths in px and rises with each step', () => {
    for (const group of ['space', 'font.size']) {
      const steps = Object.entries(shared)
        .filter(([path]) => path.startsWith(`${group}.`))
        .map(([, value]) => value);
      for (const value of steps) expect(value).toMatch(/^\d+px$/);
      const numbers = steps.map((value) => Number.parseInt(value, 10));
      expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
    }
  });
  it('is written once, not per mode', () => {
    const css = readFileSync(new URL('holdfast.css', dist), 'utf8');
    expect(css.match(/--pb-space-1:/g)?.length).toBe(1);
  });
});

describe('crapless seat colours', () => {
  const dark = themes['crapless']?.dark ?? {};
  const seats = REQUIRED_SEAT.map((path) => dark[path] ?? '');
  it('defines all eight', () => {
    expect(REQUIRED_SEAT.filter((path) => !(path in dark))).toEqual([]);
  });
  // A seat colour is a mark on the felt, a swatch, or a dot: 3:1 for graphics (WCAG 1.4.11).
  it.each(['color.felt', 'color.felt-dark', 'color.bg'])('every seat meets 3:1 on %s', (ground) => {
    for (const seat of seats) {
      expect(Color.contrast(dark[ground] ?? '', seat, 'WCAG21')).toBeGreaterThanOrEqual(3);
    }
  });
  // Crapless draws the initial inside the swatch in near-black (#111).
  it('carries a near-black initial at 4.5:1 on every seat', () => {
    for (const seat of seats) {
      expect(Color.contrast(seat, '#111111', 'WCAG21')).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('has no two seats that are near duplicates', () => {
    for (let i = 0; i < seats.length; i++)
      for (let j = i + 1; j < seats.length; j++) {
        const d = Color.deltaE(seats[i] ?? '', seats[j] ?? '', '2000');
        expect(d, `seat ${String(i + 1)} and ${String(j + 1)}`).toBeGreaterThanOrEqual(10);
      }
  });
});

describe('crapless compat names', () => {
  const css = readFileSync(new URL('crapless.compat.css', dist), 'utf8');
  it.each(['felt', 'felt-dark', 'cream', 'gold', 'wood'])('--%s is still defined', (name) => {
    expect(css).toMatch(new RegExp(`--${name}: var\\(--pb-color-[a-z-]+\\);`));
  });
});

describe('card sizes', () => {
  it('rise from mini to hand and share one ratio', () => {
    const n = (path: string) => Number.parseInt(shared[path] ?? '', 10);
    expect(n('card.size.mini')).toBeLessThan(n('card.size.trick'));
    expect(n('card.size.trick')).toBeLessThan(n('card.size.hand'));
    expect(shared['card.ratio']).toBeDefined();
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
      'crapless.compat.css',
      'crapless.css',
      'felt-night.compat.css',
      'felt-night.css',
      'holdfast.compat.css',
      'holdfast.css',
      'respiratory.compat.css',
      'respiratory.css',
      'tokens.json',
    ]);
  });
});

describe('respiratory theme', () => {
  const modes = themes['respiratory'] ?? {};
  it('has both modes and the two extras in each', () => {
    for (const mode of ['light', 'dark'] as const) {
      expect(modes[mode]).toBeDefined();
      expect(modes[mode]?.['color.controller']).toBeDefined();
      expect(modes[mode]?.['color.rescue']).toBeDefined();
    }
  });
  it.each(['light', 'dark'] as const)(
    '%s: controller and rescue meet 4.5:1 on the page',
    (mode) => {
      const v = modes[mode] ?? {};
      for (const k of ['color.controller', 'color.rescue'])
        expect(Color.contrast(v['color.bg'] ?? '', v[k] ?? '', 'WCAG21'), k).toBeGreaterThanOrEqual(
          4.5,
        );
    },
  );
  const css = readFileSync(new URL('respiratory.compat.css', dist), 'utf8');
  it.each(['bg', 'fg', 'muted', 'line'])('--%s is still defined', (name) => {
    expect(css).toMatch(new RegExp(`--${name}: var\\(--pb-color-[a-z-]+\\);`));
  });
  it("leaves the app's RGB triplets alone", () => {
    expect(css).not.toMatch(/--(controller|rescue):/);
  });
});

describe('felt-night theme (ADR 0015)', () => {
  const dark = themes['felt-night']?.dark ?? {};
  const ratio = (a: string, b: string) => Color.contrast(dark[a] ?? '', dark[b] ?? '', 'WCAG21');
  it("keeps today's primary button: the dark-green fill with light text", () => {
    expect(dark['color.action']).toBe('#1f5c3a');
    expect(dark['color.action-text']).toBe(dark['color.text']);
    expect(ratio('color.action', 'color.action-text')).toBeGreaterThanOrEqual(4.5);
  });
  it('keeps the switch and dial accent 3:1 on the page, so action need not', () => {
    expect(ratio('color.bg', 'color.accent')).toBeGreaterThanOrEqual(3);
  });
  it('is dark only', () => {
    expect(Object.keys(themes['felt-night'] ?? {})).toEqual(['dark']);
  });
  it('defines the whole ball group', () => {
    expect(REQUIRED_BALL.filter((path) => !(path in dark))).toEqual([]);
  });
  it('reads the ball name at 4.5:1 on its patch', () => {
    expect(ratio('color.ball.patch', 'color.ball.ink')).toBeGreaterThanOrEqual(4.5);
  });
  it.each(['color.ball.solid', 'color.ball.stripe', 'color.ball.edge', 'color.ball.patch'])(
    '%s reaches 3:1 on the page',
    (path) => {
      expect(ratio('color.bg', path)).toBeGreaterThanOrEqual(3);
    },
  );
  it('keeps the stripe band apart from the white body, 3:1', () => {
    expect(ratio('color.ball.patch', 'color.ball.stripe')).toBeGreaterThanOrEqual(3);
  });
  it('reads the alarm and low colours at 3:1 on the page', () => {
    for (const path of ['color.bad', 'color.warn']) {
      expect(ratio('color.bg', path)).toBeGreaterThanOrEqual(3);
    }
  });
  it('keeps every rack-clock name defined, pointing at the old value', () => {
    const css = readFileSync(new URL('felt-night.compat.css', dist), 'utf8');
    for (const name of [
      'bg',
      'panel',
      'line',
      'text',
      'dim',
      'green-900',
      'green-800',
      'green-700',
      'green-500',
      'green-300',
    ])
      expect(css).toMatch(new RegExp(`--${name}: var\\(--pb-color-[a-z0-9-]+\\);`));
    expect(dark['color.green.700']).toBe('#1f5c3a');
    expect(dark['color.bg']).toBe('#0c1310');
  });
});

describe('tournament mode on felt-night (ADR 0017)', () => {
  const dark = themes['felt-night']?.dark ?? {};
  const tournament = modes['felt-night']?.['tournament'] ?? {};
  const ratio = (values: Record<string, string>, a: string, b: string) =>
    Color.contrast(values[a] ?? '', values[b] ?? '', 'WCAG21');

  it('defaults every mode token in the dark file, so a component never needs a fallback', () => {
    expect(REQUIRED_MODE.filter((path) => !(path in dark))).toEqual([]);
  });
  it('overrides exactly the same names under data-mode="tournament", and nothing else', () => {
    expect(Object.keys(tournament).sort()).toEqual([...REQUIRED_MODE].sort());
    const css = readFileSync(new URL('felt-night.css', dist), 'utf8');
    expect(css).toContain(":root[data-mode='tournament']");
    const block = css.slice(css.indexOf(":root[data-mode='tournament']"));
    expect(block.match(/--pb-[a-z0-9-]+:/g)?.sort()).toEqual(
      REQUIRED_MODE.map((p) => `--pb-${p.replaceAll('.', '-')}:`).sort(),
    );
  });
  it("is no other theme's business", () => {
    expect(Object.keys(modes)).toEqual(['felt-night']);
  });
  it.each([
    ['page', 'color.bg'],
    ['surface', 'color.surface'],
  ])('reads the tournament accent at 4.5:1 on the %s', (_name, ground) => {
    expect(
      Color.contrast(dark[ground] ?? '', tournament['color.mode.accent'] ?? '', 'WCAG21'),
    ).toBeGreaterThanOrEqual(4.5);
  });
  it('reads text on the accent, and the band text on the band, at 4.5:1', () => {
    expect(ratio(tournament, 'color.mode.accent', 'color.mode.accent-text')).toBeGreaterThanOrEqual(
      4.5,
    );
    expect(ratio(tournament, 'color.mode.band', 'color.mode.band-text')).toBeGreaterThanOrEqual(
      4.5,
    );
  });
  it('reads the accent on the band at 4.5:1 and lifts the band edge 3:1 off the page', () => {
    expect(ratio(tournament, 'color.mode.band', 'color.mode.accent')).toBeGreaterThanOrEqual(4.5);
    expect(
      Color.contrast(dark['color.bg'] ?? '', tournament['color.mode.band-edge'] ?? '', 'WCAG21'),
    ).toBeGreaterThanOrEqual(3);
  });
  it('keeps the accent apart from the green, the warning and the alarm colours', () => {
    for (const other of ['color.accent', 'color.warn', 'color.bad']) {
      const d = Color.deltaE(tournament['color.mode.accent'] ?? '', dark[other] ?? '', '2000');
      expect(d, other).toBeGreaterThanOrEqual(30);
    }
  });
  it('keeps the green accent as the default outside the mode', () => {
    expect(dark['color.mode.accent']).toBe(dark['color.accent']);
  });
});
