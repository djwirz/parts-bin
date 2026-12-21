// The rules behind pb-dial (briefs/dial.md): pure, so they are tested without a page. The angle
// rules are ported from moonclock's `site/dial.js` and `site/draw.js` (`angleOfHour`,
// `hourOfAngle`, `dialGeometry`) and tested with the same cases in `test/dial.test.ts`.
// Angles are degrees clockwise from the top of the ring.

export type MarkShape = 'triangle' | 'square' | 'diamond';
export type MarkTone = 'accent' | 'warn' | 'ok' | 'bad' | 'muted';

export interface DialMark {
  /** Where on the cycle, in seconds. Null or missing means it has no place today (polar day or night): left out, not drawn at zero. */
  at: number | null | undefined;
  /** The shape tells marks apart without colour. */
  shape: MarkShape;
  tone?: MarkTone;
  label?: string;
}

export interface DialLabel {
  at: number;
  text: string;
}

export interface DialSpec {
  /** Seconds the whole ring stands for. */
  cycle: number;
  /** Position in seconds, or null (not known). */
  value: number | null;
  /** The fraction of the cycle at the top: 0.5 puts noon at the top of a 24-hour face. */
  origin?: number;
  /** A span to colour, in seconds on the cycle. */
  arcFrom?: number | null;
  arcTo?: number | null;
  marks?: readonly DialMark[];
  labels?: readonly DialLabel[];
  /** Seconds between ticks, and between the longer ones. */
  ticks?: number | null;
  major?: number | null;
}

/** The angle for a position: noon at 0 on a 24-hour face with origin 0.5; in [-180, 180). */
export function angleOf(value: number, cycle: number, origin = 0): number {
  if (!(cycle > 0) || !Number.isFinite(value)) return 0;
  const raw = (value / cycle - origin) * 360;
  return ((((raw + 180) % 360) + 360) % 360) - 180;
}

/** The position (in seconds) for an angle: the other way, for reading a dial back as a time. */
export function valueOfAngle(angle: number, cycle: number, origin = 0): number {
  const fraction = (((angle / 360 + origin) % 1) + 1) % 1;
  return fraction * cycle;
}

export function polar(cx: number, cy: number, r: number, angle: number): { x: number; y: number } {
  const t = (angle * Math.PI) / 180;
  return { x: cx + r * Math.sin(t), y: cy - r * Math.cos(t) };
}

/** Where a span starts and how far it runs, in degrees; a span as long as the cycle is the whole ring. */
export function spanOf(
  from: number,
  to: number,
  cycle: number,
  origin = 0,
): { start: number; sweep: number } {
  const sweep = Math.min(360, Math.max(0, ((to - from) / cycle) * 360));
  return { start: angleOf(from, cycle, origin), sweep };
}

/** An SVG arc path of `sweep` degrees clockwise from `start`, or '' when there is nothing to draw. */
export function arcPath(cx: number, cy: number, r: number, start: number, sweep: number): string {
  if (!(sweep > 0.01)) return '';
  const full = sweep >= 359.99;
  const end = start + (full ? 359.99 : sweep);
  const a = polar(cx, cy, r, start);
  const b = polar(cx, cy, r, end);
  const large = end - start > 180 ? 1 : 0;
  return `M${a.x.toFixed(2)} ${a.y.toFixed(2)}A${String(r)} ${String(r)} 0 ${String(large)} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
}

export interface Geometry {
  face: { cx: number; cy: number; r: number };
  ticks: { at: number; major: boolean; x1: number; y1: number; x2: number; y2: number }[];
  labels: { text: string; x: number; y: number }[];
  marks: (DialMark & { angle: number; x: number; y: number })[];
  hand: { angle: number; x1: number; y1: number; x2: number; y2: number } | null;
  arc: { start: number; sweep: number; path: string } | null;
}

/** Positions for everything on the dial. Not known (a null value) has no hand, arc or marks. */
export function dialGeometry(spec: DialSpec, cx: number, cy: number, r: number): Geometry {
  const origin = spec.origin ?? 0;
  const { cycle } = spec;
  const known = spec.value !== null && Number.isFinite(spec.value) && cycle > 0;
  const ticks: Geometry['ticks'] = [];
  const step = spec.ticks ?? 0;
  if (cycle > 0 && step > 0) {
    const count = Math.min(Math.round(cycle / step), 120);
    const major = spec.major ?? 0;
    for (let i = 0; i < count; i++) {
      const at = i * step;
      const isMajor = major > 0 && Math.abs(at / major - Math.round(at / major)) < 1e-9;
      const angle = angleOf(at, cycle, origin);
      const a = polar(cx, cy, r + 8, angle);
      const b = polar(cx, cy, r + 8 - (isMajor ? 5 : 3), angle);
      ticks.push({ at, major: isMajor, x1: b.x, y1: b.y, x2: a.x, y2: a.y });
    }
  }
  const labels = (spec.labels ?? []).map((label) => {
    const p = polar(cx, cy, r - 13, angleOf(label.at, cycle, origin));
    return { text: label.text, x: p.x, y: p.y };
  });
  if (!known) return { face: { cx, cy, r }, ticks, labels, marks: [], hand: null, arc: null };
  const marks: Geometry['marks'] = [];
  for (const mark of spec.marks ?? []) {
    if (mark.at === null || mark.at === undefined || !Number.isFinite(mark.at)) continue;
    const angle = angleOf(mark.at, cycle, origin);
    marks.push({ ...mark, angle, ...polar(cx, cy, r, angle) });
  }
  const angle = angleOf(spec.value ?? 0, cycle, origin);
  const tip = polar(cx, cy, r * 0.88, angle);
  let arc: Geometry['arc'] = null;
  if (typeof spec.arcFrom === 'number' && typeof spec.arcTo === 'number') {
    const { start, sweep } = spanOf(spec.arcFrom, spec.arcTo, cycle, origin);
    const path = arcPath(cx, cy, r, start, sweep);
    arc = path === '' ? null : { start, sweep, path };
  }
  return {
    face: { cx, cy, r },
    ticks,
    labels,
    marks,
    hand: { angle, x1: cx, y1: cy, x2: tip.x, y2: tip.y },
    arc,
  };
}
