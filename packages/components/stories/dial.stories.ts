import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect } from 'storybook/test';
import '../src/dial/index.ts';
import type { DialLabel, DialMark } from '../src/dial/index.ts';

const H = 3600;
const DAY = 24 * H;

interface Args {
  cycle: number;
  value: number | null;
  origin: number;
  arcFrom: number | null;
  arcTo: number | null;
  marks: DialMark[];
  labels: DialLabel[];
  ticks: number | null;
  major: number | null;
  tone: 'neutral' | 'caution';
  summary: string;
  size: number;
  stale: boolean;
}

const meta: Meta<Args> = {
  title: 'Components/Dial',
  component: 'pb-dial',
  tags: ['status:prototype'],
  args: {
    cycle: 900,
    value: 648,
    origin: 0,
    arcFrom: 648,
    arcTo: 900,
    marks: [],
    labels: [],
    ticks: null,
    major: null,
    tone: 'neutral',
    summary: 'Ends in 4 minutes 12 seconds',
    size: 96,
    stale: false,
  },
  render: (a) =>
    html`<pb-dial
      .cycle=${a.cycle}
      .value=${a.value}
      .origin=${a.origin}
      .arcFrom=${a.arcFrom}
      .arcTo=${a.arcTo}
      .marks=${a.marks}
      .labels=${a.labels}
      .ticks=${a.ticks}
      .major=${a.major}
      .size=${a.size}
      tone=${a.tone}
      summary=${a.summary}
      ?stale=${a.stale}
    ></pb-dial>`,
};

export default meta;
type Story = StoryObj<Args>;

const shadow = (canvas: HTMLElement): ShadowRoot => {
  const found = canvas.querySelector('pb-dial')?.shadowRoot;
  if (!found) throw new Error('no shadow root');
  return found;
};
const svgOf = (canvas: HTMLElement): SVGSVGElement => {
  const found = shadow(canvas).querySelector('svg');
  if (!found) throw new Error('no svg');
  return found;
};

const sunMarks: DialMark[] = [
  { at: 6.2 * H, shape: 'triangle', tone: 'warn', label: 'Sunrise' },
  { at: 18.67 * H, shape: 'square', tone: 'accent', label: 'Sunset' },
];
const hours: DialLabel[] = [0, 6, 12, 18].map((h) => ({ at: h * H, text: String(h) }));

export const AuctionRemaining: Story = {
  play: async ({ canvasElement }) => {
    await expect(svgOf(canvasElement).getAttribute('role')).toBe('img');
    await expect(svgOf(canvasElement).getAttribute('aria-label')).toBe(
      'Ends in 4 minutes 12 seconds',
    );
    await expect(shadow(canvasElement).querySelector('.arc')).not.toBeNull();
    await expect(shadow(canvasElement).querySelector('.hand')).not.toBeNull();
  },
};

export const TwentyFourHourFace: Story = {
  args: {
    cycle: DAY,
    origin: 0.5,
    value: 14.5 * H,
    arcFrom: null,
    arcTo: null,
    marks: sunMarks,
    ticks: H,
    major: 6 * H,
    labels: hours,
    size: 128,
    summary: 'Time 14:30. Sunrise 06:12, sunset 18:40',
  },
  play: async ({ canvasElement }) => {
    await expect(shadow(canvasElement).querySelectorAll('.tick')).toHaveLength(24);
    await expect(shadow(canvasElement).querySelectorAll('.mark')).toHaveLength(2);
    // Two marks, two outlines: told apart without colour.
    await expect(shadow(canvasElement).querySelector('polygon')).not.toBeNull();
    await expect(shadow(canvasElement).querySelector('rect')).not.toBeNull();
    await expect(shadow(canvasElement).querySelectorAll('.num')).toHaveLength(4);
  },
};

/** A mark with no place (polar day or night) is left out, not drawn at zero. */
export const PolarDayHasNoSunset: Story = {
  args: {
    cycle: DAY,
    origin: 0.5,
    value: 14.5 * H,
    arcFrom: null,
    arcTo: null,
    marks: [
      { at: 3 * H, shape: 'triangle', tone: 'warn' },
      { at: null, shape: 'square', tone: 'accent' },
    ],
    ticks: H,
    major: 6 * H,
    size: 128,
    summary: 'Time 14:30. The sun does not set',
  },
  play: async ({ canvasElement }) => {
    await expect(shadow(canvasElement).querySelectorAll('.mark')).toHaveLength(1);
  },
};

export const UnderAMinute: Story = {
  args: { value: 852, arcFrom: 852, arcTo: 900, tone: 'caution', summary: 'Ends in 48 seconds' },
  play: async ({ canvasElement }) => {
    await expect(svgOf(canvasElement).classList.contains('caution')).toBe(true);
    // Heavier and dashed, not only a different colour.
    const arc = shadow(canvasElement).querySelector('.arc');
    const style = getComputedStyle(arc as Element);
    await expect(style.strokeDasharray).not.toBe('none');
    await expect(parseFloat(style.strokeWidth)).toBeGreaterThan(6);
  },
};

export const TimeSinceLastSync: Story = {
  args: {
    cycle: 6 * H,
    value: 130 * 60,
    arcFrom: 0,
    arcTo: 130 * 60,
    marks: [{ at: 6 * H, shape: 'diamond', tone: 'warn', label: 'Next sync due' }],
    summary: 'Last sync 2 hours 10 minutes ago, due every 6 hours',
  },
  play: async ({ canvasElement }) => {
    await expect(shadow(canvasElement).querySelectorAll('.mark')).toHaveLength(1);
  },
};

/** Not known is a dashed ring with a dash and no hand: never a hand at zero. */
export const NotKnown: Story = {
  args: { value: null, summary: 'Last sync not known' },
  play: async ({ canvasElement }) => {
    await expect(svgOf(canvasElement).classList.contains('unknown')).toBe(true);
    await expect(shadow(canvasElement).querySelector('.hand')).toBeNull();
    await expect(shadow(canvasElement).querySelector('.arc')).toBeNull();
    await expect(shadow(canvasElement).querySelector('.dash')).not.toBeNull();
  },
};

export const NotKnownHidesMarks: Story = {
  args: { value: null, marks: sunMarks, cycle: DAY, origin: 0.5, summary: 'Time not known' },
  play: async ({ canvasElement }) => {
    await expect(shadow(canvasElement).querySelectorAll('.mark')).toHaveLength(0);
  },
};

/** Stale: muted, and the app's summary says so in words. */
export const Stale: Story = {
  args: { stale: true, summary: 'Ends in about 4 minutes. Last known, reconnecting' },
  play: async ({ canvasElement }) => {
    await expect(svgOf(canvasElement).classList.contains('stale')).toBe(true);
    await expect(svgOf(canvasElement).getAttribute('aria-label')).toContain('reconnecting');
  },
};

export const Small: Story = { args: { size: 48 } };
export const Large: Story = {
  args: {
    size: 160,
    cycle: DAY,
    origin: 0.5,
    value: 9 * H,
    arcFrom: null,
    arcTo: null,
    marks: sunMarks,
    ticks: H,
    major: 6 * H,
    labels: hours,
    summary: 'Time 09:00',
  },
};

/** Numerals are drawn from 96 px up; smaller, they would be unreadable. */
export const NumeralsLeftOutWhenSmall: Story = {
  args: {
    size: 64,
    cycle: DAY,
    origin: 0.5,
    value: 9 * H,
    arcFrom: null,
    arcTo: null,
    labels: hours,
  },
  play: async ({ canvasElement }) => {
    await expect(shadow(canvasElement).querySelectorAll('.num')).toHaveLength(0);
  },
};

/** Moves in steps: nothing animates, so there is nothing for reduced motion to switch off. */
export const NothingAnimates: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const hand = shadow(canvasElement).querySelector('.hand') as Element;
    await expect(getComputedStyle(hand).transitionDuration).toBe('0s');
    await expect(getComputedStyle(hand).animationName).toBe('none');
  },
};

/** The dial is never the only carrier: no summary warns, and does not leave a silent empty label. */
export const NoSummaryWarns: Story = {
  tags: ['no-visual'],
  args: { summary: '' },
  play: async ({ canvasElement }) => {
    await expect(svgOf(canvasElement).getAttribute('aria-label')).toBe('Dial');
  },
};
