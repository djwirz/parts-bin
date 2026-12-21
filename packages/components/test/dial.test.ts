// Ported from moonclock's tests/dial_test.mjs (the dial geometry cases), re-cast for a ring that
// stands for any cycle: a 24-hour face has `cycle` 86400 and `origin` 0.5.
import { describe, expect, it } from 'vitest';
import {
  angleOf,
  arcPath,
  dialGeometry,
  spanOf,
  valueOfAngle,
  type DialSpec,
} from '../src/dial/rules.ts';

const H = 3600;
const DAY = 24 * H;
const CX = 100;
const CY = 100;
const R = 50;
const near = (a: number, b: number, tol = 1e-6): boolean => Math.abs(a - b) <= tol;
const day = (over: Partial<DialSpec> = {}): DialSpec => ({
  cycle: DAY,
  origin: 0.5,
  value: 12 * H,
  ticks: H,
  major: 6 * H,
  ...over,
});

describe('orientation: noon at the top, midnight at the bottom, 06:00 left, 18:00 right', () => {
  it('maps hours to angles', () => {
    expect(angleOf(12 * H, DAY, 0.5)).toBe(0);
    expect(angleOf(18 * H, DAY, 0.5)).toBe(90);
    expect(angleOf(6 * H, DAY, 0.5)).toBe(-90);
    expect(Math.abs(angleOf(0, DAY, 0.5))).toBe(180);
    expect(Math.abs(angleOf(DAY, DAY, 0.5))).toBe(180);
  });
  it('reads an angle back as a time', () => {
    for (const hour of [0, 3, 6, 12, 14.5, 18, 23.75]) {
      const angle = angleOf(hour * H, DAY, 0.5);
      expect(near(valueOfAngle(angle, DAY, 0.5), hour * H, 1e-6)).toBe(true);
    }
  });
  it('puts the hand tip in the right place', () => {
    const expected = (r: number, x: number, y: number) => ({ x: CX + r * x, y: CY - r * y });
    for (const [hour, label, x, y] of [
      [12, 'noon', 0, 1],
      [0, 'midnight', 0, -1],
      [6, '06:00', -1, 0],
      [18, '18:00', 1, 0],
    ] as const) {
      const hand = dialGeometry(day({ value: hour * H }), CX, CY, R).hand;
      const tip = expected(R * 0.88, x, y);
      expect(hand, label).not.toBeNull();
      expect(near(hand?.x2 ?? 0, tip.x) && near(hand?.y2 ?? 0, tip.y), label).toBe(true);
      expect(near(hand?.x1 ?? 0, CX) && near(hand?.y1 ?? 0, CY), 'starts at the hub').toBe(true);
    }
  });
});

describe('marks', () => {
  const marks = [
    { at: 6.2 * H, shape: 'triangle' as const },
    { at: 18.67 * H, shape: 'square' as const },
  ];
  it('puts sunrise on the left half and sunset on the right, on the rim', () => {
    const g = dialGeometry(day({ marks }), CX, CY, R);
    const [rise, set] = g.marks;
    expect(rise && set && rise.x < CX && set.x > CX).toBe(true);
    for (const m of g.marks) expect(near(Math.hypot(m.x - CX, m.y - CY), R)).toBe(true);
  });
  it('moves a mark toward the bottom for a longer day', () => {
    const winter = dialGeometry(day({ marks: [{ at: 7 * H, shape: 'triangle' }] }), CX, CY, R);
    const summer = dialGeometry(day({ marks: [{ at: 3.5 * H, shape: 'triangle' }] }), CX, CY, R);
    expect((summer.marks[0]?.y ?? 0) > (winter.marks[0]?.y ?? 0)).toBe(true);
  });
  it('turns the hand and the marks together when everything shifts', () => {
    const a = dialGeometry(day({ value: 12 * H, marks }), CX, CY, R);
    const b = dialGeometry(
      day({ value: 13 * H, marks: marks.map((m) => ({ ...m, at: m.at + H })) }),
      CX,
      CY,
      R,
    );
    const turn = (p: { x: number; y: number }, q: { x: number; y: number }): number =>
      Math.atan2(q.x - CX, CY - q.y) - Math.atan2(p.x - CX, CY - p.y);
    const dHand = turn(
      { x: a.hand?.x2 ?? 0, y: a.hand?.y2 ?? 0 },
      { x: b.hand?.x2 ?? 0, y: b.hand?.y2 ?? 0 },
    );
    const dMark = turn(a.marks[0] ?? { x: 0, y: 0 }, b.marks[0] ?? { x: 0, y: 0 });
    expect(near(dHand, dMark, 1e-9) && near(dHand, (15 * Math.PI) / 180, 1e-9)).toBe(true);
  });
  it('leaves out a mark with no place (polar day or night), never at zero', () => {
    const g = dialGeometry(
      day({
        marks: [
          { at: null, shape: 'triangle' },
          { at: undefined, shape: 'square' },
        ],
      }),
      CX,
      CY,
      R,
    );
    expect(g.marks).toHaveLength(0);
  });
});

describe('ticks and labels', () => {
  it('has 24 hourly ticks, the longer ones every six hours, and 12 at the top', () => {
    const g = dialGeometry(day(), CX, CY, R);
    expect(g.ticks).toHaveLength(24);
    expect(g.ticks.filter((t) => t.major).map((t) => t.at / H)).toEqual([0, 6, 12, 18]);
    const noon = g.ticks.find((t) => t.at === 12 * H);
    expect(noon && near(noon.x2, CX) && noon.y2 < CY).toBe(true);
  });
  it('puts numerals inside the ring', () => {
    const labels = [0, 6, 12, 18].map((h) => ({ at: h * H, text: String(h) }));
    const g = dialGeometry(day({ labels }), CX, CY, R);
    expect(g.labels.map((l) => l.text)).toEqual(['0', '6', '12', '18']);
    for (const l of g.labels) expect(Math.hypot(l.x - CX, l.y - CY)).toBeLessThan(R);
  });
  it('draws no ticks without an interval', () => {
    expect(dialGeometry(day({ ticks: null }), CX, CY, R).ticks).toHaveLength(0);
  });
});

describe('not known', () => {
  it('has no hand, arc or marks, and never a hand at zero', () => {
    const g = dialGeometry(
      day({ value: null, arcFrom: 0, arcTo: H, marks: [{ at: 6 * H, shape: 'triangle' }] }),
      CX,
      CY,
      R,
    );
    expect(g.hand).toBeNull();
    expect(g.arc).toBeNull();
    expect(g.marks).toHaveLength(0);
  });
  it('treats a bad cycle or value as not known', () => {
    expect(dialGeometry({ cycle: 0, value: 5 }, CX, CY, R).hand).toBeNull();
    expect(dialGeometry({ cycle: 100, value: Number.NaN }, CX, CY, R).hand).toBeNull();
  });
});

describe('spans', () => {
  it('runs clockwise from where it starts', () => {
    const { start, sweep } = spanOf(0, 90, 360);
    expect(start).toBe(0);
    expect(sweep).toBe(90);
  });
  it('makes a span as long as the cycle the whole ring, and an empty one nothing', () => {
    expect(spanOf(0, 360, 360).sweep).toBe(360);
    expect(spanOf(0, 720, 360).sweep).toBe(360);
    expect(spanOf(50, 50, 360).sweep).toBe(0);
    expect(spanOf(80, 20, 360).sweep).toBe(0);
    expect(arcPath(50, 50, 38, 0, 0)).toBe('');
    expect(arcPath(50, 50, 38, 0, 360)).not.toBe('');
  });
  it('draws the remaining part of an auction as an arc to the top', () => {
    const g = dialGeometry({ cycle: 900, value: 648, arcFrom: 648, arcTo: 900 }, 50, 50, 38);
    expect(near(g.arc?.sweep ?? 0, 100.8, 1e-9)).toBe(true);
    expect(near(g.arc?.start ?? 0, 259.2 - 360, 1e-9)).toBe(true);
  });
  it('draws time since the last sync as an arc from the top, with a due mark at the top', () => {
    const g = dialGeometry(
      {
        cycle: 6 * H,
        value: 130 * 60,
        arcFrom: 0,
        arcTo: 130 * 60,
        marks: [{ at: 6 * H, shape: 'diamond' }],
      },
      50,
      50,
      38,
    );
    expect(near(g.arc?.start ?? 1, 0)).toBe(true);
    expect(near(g.arc?.sweep ?? 0, 130, 1e-9)).toBe(true);
    expect(near(g.marks[0]?.angle ?? 1, 0, 1e-9)).toBe(true);
  });
});
