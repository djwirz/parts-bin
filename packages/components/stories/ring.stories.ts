import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect } from 'storybook/test';
import '../src/ball/index.ts';
import '../src/ring/index.ts';

interface Args {
  remaining: number | null;
  tone: 'auto' | 'neutral' | 'low' | 'out';
  eased: boolean;
  summary: string;
  size: number;
}

const meta: Meta<Args> = {
  title: 'Components/Ring',
  component: 'pb-ring',
  tags: ['status:prototype'],
  args: {
    remaining: 0.6,
    tone: 'auto',
    eased: false,
    summary: 'Shot clock, 18 seconds left',
    size: 96,
  },
  render: (a) =>
    html`<div style="width:${a.size}px">
      <pb-ball name="DJW" suit="solid">
        <pb-ring
          slot="ring"
          .remaining=${a.remaining}
          tone=${a.tone}
          ?eased=${a.eased}
          summary=${a.summary}
        ></pb-ring>
      </pb-ball>
    </div>`,
};

export default meta;
type Story = StoryObj<Args>;

const ring = (canvas: HTMLElement): HTMLElementTagNameMap['pb-ring'] => {
  const found = canvas.querySelector('pb-ring');
  if (!found) throw new Error('no pb-ring in the story');
  return found;
};
const svg = (canvas: HTMLElement): SVGSVGElement | null =>
  ring(canvas).shadowRoot?.querySelector('svg') ?? null;

export const Running: Story = {
  play: async ({ canvasElement }) => {
    const el = svg(canvasElement);
    await expect(el?.getAttribute('role')).toBe('img');
    await expect(el?.getAttribute('aria-label')).toBe('Shot clock, 18 seconds left');
    await expect(el?.getAttribute('class')).toBe('neutral');
  },
};
export const Full: Story = { args: { remaining: 1, summary: 'Shot clock, 30 seconds left' } };
export const Low: Story = {
  args: { remaining: 0.12, summary: 'Shot clock, 4 seconds left' },
  play: async ({ canvasElement }) => {
    await expect(svg(canvasElement)?.getAttribute('class')).toBe('low');
  },
};
export const OutWithGlow: Story = {
  args: { remaining: 0, summary: 'Shot clock, time is up' },
  play: async ({ canvasElement }) => {
    await expect(svg(canvasElement)?.getAttribute('class')).toBe('out');
  },
};
export const NotRunning: Story = {
  args: { remaining: null },
  play: async ({ canvasElement }) => {
    await expect(svg(canvasElement)).toBeNull();
  },
};
export const Eased: Story = { args: { eased: true } };
export const Sizes: Story = {
  render: () =>
    html`<div style="display:flex;gap:16px;align-items:center">
      ${[48, 64, 96, 160].map(
        (px) =>
          html`<div style="width:${px}px">
            <pb-ball name="AV" suit="stripe">
              <pb-ring
                slot="ring"
                .remaining=${0.15}
                summary="Shot clock, 4 seconds left"
              ></pb-ring>
            </pb-ball>
          </div>`,
      )}
    </div>`,
};
export const WithoutSummary: Story = {
  args: { summary: '' },
  play: async ({ canvasElement }) => {
    await expect(svg(canvasElement)?.getAttribute('aria-label')).toBe('Time left');
  },
};
