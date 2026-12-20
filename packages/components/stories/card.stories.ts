import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect } from 'storybook/test';
import '../src/card/index.ts';
import crapless from '@djwirzz/tokens/crapless.css?raw';

// The workshop loads only the holdfast theme. So that one story shows the cards on the felt, read
// the crapless theme's own values and set them on that story's wrapper; nothing is copied by hand.
const felt = [
  ...crapless.matchAll(
    /--pb-color-(?:card-[a-z-]+|bg|surface|text|accent|focus|muted|line): #[0-9a-f]{6};/gi,
  ),
]
  .map((m) => m[0])
  .join(' ');

interface Args {
  rank: number | null;
  suit: string;
  face: string;
  size: string;
  selected: boolean;
  disabled: boolean;
  state: string;
}

const meta: Meta<Args> = {
  title: 'Components/Card',
  component: 'pb-card',
  tags: ['status:prototype'],
  args: {
    rank: 11,
    suit: 'H',
    face: 'up',
    size: 'hand',
    selected: false,
    disabled: false,
    state: 'none',
  },
  argTypes: {
    suit: { control: 'select', options: ['C', 'D', 'H', 'S'] },
    face: { control: 'select', options: ['up', 'down'] },
    size: { control: 'select', options: ['hand', 'trick', 'mini'] },
    state: { control: 'select', options: ['none', 'winner', 'lead'] },
    rank: { control: { type: 'number', min: 7, max: 14 } },
  },
  render: (a) =>
    html`<div style="padding: 16px 16px 28px">
      <pb-card
        .rank=${a.rank}
        suit=${a.suit}
        face=${a.face}
        size=${a.size}
        ?selected=${a.selected}
        ?disabled=${a.disabled}
        state=${a.state}
      ></pb-card>
    </div>`,
};

export default meta;
type Story = StoryObj<Args>;

const nameOf = (canvas: HTMLElement): string | null =>
  canvas.querySelector('pb-card')?.shadowRoot?.querySelector('.card')?.getAttribute('aria-label') ??
  null;

export const FaceUp: Story = {
  play: async ({ canvasElement }) => {
    await expect(nameOf(canvasElement)).toBe('Jack of hearts');
  },
};
export const FaceDown: Story = {
  args: { face: 'down' },
  play: async ({ canvasElement }) => {
    await expect(nameOf(canvasElement)).toBe('Card, face down');
  },
};
export const Selected: Story = {
  args: { selected: true },
  play: async ({ canvasElement }) => {
    await expect(nameOf(canvasElement)).toBe('Jack of hearts, selected');
    const card = canvasElement.querySelector('pb-card');
    await expect(card?.shadowRoot?.querySelector('.tick')).not.toBeNull();
  },
};
export const NotPlayable: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    await expect(nameOf(canvasElement)).toBe('Jack of hearts, not playable');
    const card = canvasElement.querySelector('pb-card');
    await expect(card?.shadowRoot?.querySelector('.hatch')).not.toBeNull();
  },
};
export const Winner: Story = {
  args: { state: 'winner' },
  play: async ({ canvasElement }) => {
    await expect(nameOf(canvasElement)).toBe('Jack of hearts, won the trick');
    const card = canvasElement.querySelector('pb-card');
    await expect(card?.shadowRoot?.querySelector('.mark')?.textContent).toContain('Winner');
  },
};
export const Lead: Story = {
  args: { state: 'lead' },
  play: async ({ canvasElement }) => {
    await expect(nameOf(canvasElement)).toBe('Jack of hearts, led the trick');
    const card = canvasElement.querySelector('pb-card');
    await expect(card?.shadowRoot?.querySelector('.mark')?.textContent).toContain('Lead');
  },
};
export const Trick: Story = { args: { size: 'trick', rank: 14, suit: 'S' } };
export const Mini: Story = { args: { size: 'mini', rank: 12, suit: 'D' } };
/** The two-character rank at the smallest size: it must not clip. */
export const TenAtMini: Story = {
  args: { size: 'mini', rank: 10, suit: 'C' },
  play: async ({ canvasElement }) => {
    await expect(nameOf(canvasElement)).toBe('10 of clubs');
  },
};
export const UnknownCard: Story = {
  args: { rank: 99 },
  play: async ({ canvasElement }) => {
    await expect(nameOf(canvasElement)).toBe('Unknown card');
  },
};

const ranks = [7, 8, 9, 10, 11, 12, 13, 14];
const suits = ['C', 'D', 'H', 'S'];

/** All 32 cards of the 60-card deck, one story so the screenshot count stays small. */
export const EveryCard: Story = {
  render: () =>
    html`<div
      style="display: grid; grid-template-columns: repeat(8, max-content); gap: 8px; padding: 16px"
    >
      ${suits.flatMap((suit) =>
        ranks.map((rank) => html`<pb-card .rank=${rank} suit=${suit}></pb-card>`),
      )}
    </div>`,
  play: async ({ canvasElement }) => {
    const names = new Set(
      [...canvasElement.querySelectorAll('pb-card')].map((card) =>
        card.shadowRoot?.querySelector('.card')?.getAttribute('aria-label'),
      ),
    );
    await expect(names.size).toBe(32);
  },
};

export const Sizes: Story = {
  render: () =>
    html`<div style="display: flex; gap: 16px; align-items: flex-start; padding: 16px">
      <pb-card .rank=${10} suit="H" size="hand"></pb-card>
      <pb-card .rank=${10} suit="H" size="trick"></pb-card>
      <pb-card .rank=${10} suit="H" size="mini"></pb-card>
      <pb-card .rank=${10} suit="S" size="mini"></pb-card>
    </div>`,
};

export const FaceDownAndStates: Story = {
  render: () =>
    html`<div style="display: flex; gap: 16px; align-items: flex-start; padding: 24px 16px 32px">
      <pb-card face="down"></pb-card>
      <pb-card .rank=${11} suit="H" selected></pb-card>
      <pb-card .rank=${13} suit="S" disabled></pb-card>
      <pb-card .rank=${14} suit="D" state="winner"></pb-card>
      <pb-card .rank=${12} suit="C" state="lead"></pb-card>
    </div>`,
};

export const OnTheFelt: Story = {
  render: () =>
    html`<div
      style="${felt} display: flex; gap: 16px; align-items: flex-start; padding: 24px 16px 32px; background: var(--pb-color-surface); color: var(--pb-color-text)"
    >
      <pb-card face="down"></pb-card>
      <pb-card .rank=${11} suit="H" selected></pb-card>
      <pb-card .rank=${10} suit="C"></pb-card>
      <pb-card .rank=${13} suit="S" disabled></pb-card>
      <pb-card .rank=${14} suit="D" state="winner"></pb-card>
    </div>`,
};
