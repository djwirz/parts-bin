import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect } from 'storybook/test';
import '../src/ball/index.ts';

interface Args {
  name: string;
  suit: 'plain' | 'solid' | 'stripe';
  size: number;
}

const meta: Meta<Args> = {
  title: 'Components/Ball',
  component: 'pb-ball',
  tags: ['status:prototype'],
  args: { name: 'DJW', suit: 'solid', size: 96 },
  render: (a) =>
    html`<div style="width:${a.size}px"><pb-ball name=${a.name} suit=${a.suit}></pb-ball></div>`,
};

export default meta;
type Story = StoryObj<Args>;

const ball = (canvas: HTMLElement): HTMLElementTagNameMap['pb-ball'] => {
  const found = canvas.querySelector('pb-ball');
  if (!found) throw new Error('no pb-ball in the story');
  return found;
};
const img = (canvas: HTMLElement): SVGSVGElement => {
  const found = ball(canvas).shadowRoot?.querySelector('svg');
  if (!found) throw new Error('no svg');
  return found;
};
const label = (canvas: HTMLElement): string => img(canvas).getAttribute('aria-label') ?? '';

export const Solid: Story = {
  play: async ({ canvasElement }) => {
    await expect(img(canvasElement).getAttribute('role')).toBe('img');
    await expect(label(canvasElement)).toBe('DJW, solid');
  },
};
export const Stripe: Story = {
  args: { suit: 'stripe' },
  play: async ({ canvasElement }) => {
    await expect(label(canvasElement)).toBe('DJW, stripe');
    await expect(ball(canvasElement).shadowRoot?.querySelector('.band')).not.toBeNull();
  },
};
export const Plain: Story = {
  args: { suit: 'plain' },
  play: async ({ canvasElement }) => {
    await expect(label(canvasElement)).toBe('DJW, plain');
  },
};

const names = ['A', 'DJW', 'Sam W', 'Alexandria', 'Alexandria Ocasio-Cortez', '👨‍👩‍👧‍👦', 'Zoe\u0308'];
const row = (name: string, px: number): ReturnType<typeof html> =>
  html`<div style="display:flex;gap:12px;align-items:center">
    ${(['plain', 'solid', 'stripe'] as const).map(
      (s) => html`<div style="width:${px}px"><pb-ball name=${name} suit=${s}></pb-ball></div>`,
    )}
  </div>`;

/** Names of one, three, five, ten and twenty-four characters, an emoji and a combining accent. */
export const NameLengths: Story = {
  render: () =>
    html`<div style="display:flex;flex-direction:column;gap:12px">
      ${names.map((n) => row(n, 72))}
    </div>`,
  play: async ({ canvasElement }) => {
    const balls = [...canvasElement.querySelectorAll('pb-ball')];
    await expect(balls.length).toBe(names.length * 3);
    // A family emoji is one character, so it is drawn at the large size.
    const emoji = balls.find((b) => b.getAttribute('name') === '👨‍👩‍👧‍👦');
    await expect(emoji?.shadowRoot?.querySelector('text')?.getAttribute('font-size')).toBe('28');
    // A long name is squeezed to its patch.
    const long = balls.find((b) => b.getAttribute('name') === 'Alexandria Ocasio-Cortez');
    await expect(
      long?.shadowRoot?.querySelector('text')?.getAttribute('textLength'),
    ).not.toBeNull();
  },
};

/** No name: only the suit, and the label still says what it is. */
export const EmptyName: Story = {
  args: { name: '', suit: 'stripe' },
  play: async ({ canvasElement }) => {
    await expect(label(canvasElement)).toBe('Ball, stripe');
    await expect(ball(canvasElement).shadowRoot?.querySelector('text')).toBeNull();
  },
};

/** An unknown suit is drawn plain. */
export const UnknownSuit: Story = {
  render: () => html`<div style="width:96px"><pb-ball name="DJW" suit="striped"></pb-ball></div>`,
  play: async ({ canvasElement }) => {
    await expect(label(canvasElement)).toBe('DJW, plain');
  },
};

export const Sizes: Story = {
  render: () =>
    html`<div style="display:flex;gap:16px;align-items:flex-end">
      ${[24, 32, 48, 64, 96, 160].map(
        (px) => html`<div style="width:${px}px"><pb-ball name="DJW" suit="solid"></pb-ball></div>`,
      )}
    </div>`,
};

/**
 * The ring slot, filled with a plain placeholder ring at the edge of the box. The ball draws no
 * ring of its own. (`pb-dial` draws its ring inside its box, not at the edge: the ring spike
 * decides how it lines up with a ball.)
 */
export const RingSlot: Story = {
  render: () =>
    html`<div style="width:128px">
      <pb-ball name="DJW" suit="solid">
        <svg slot="ring" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="48.5" fill="none" stroke="#2a4636" stroke-width="3" />
          <circle
            cx="50"
            cy="50"
            r="48.5"
            fill="none"
            stroke="#7fd19b"
            stroke-width="3"
            stroke-linecap="round"
            pathLength="100"
            stroke-dasharray="100"
            stroke-dashoffset="30"
            transform="rotate(-90 50 50)"
          />
        </svg>
      </pb-ball>
    </div>`,
  play: async ({ canvasElement }) => {
    const slot = ball(canvasElement).shadowRoot?.querySelector('slot[name="ring"]');
    await expect(slot).not.toBeNull();
    await expect(ball(canvasElement).querySelector('[slot="ring"]')).not.toBeNull();
  },
};
