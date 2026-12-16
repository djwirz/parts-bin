import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect } from 'storybook/test';
import '../src/state-pill/index.ts';

const meta: Meta<{ state: string }> = {
  title: 'Components/State pill',
  component: 'pb-state-pill',
  tags: ['status:prototype'],
  render: ({ state }) => html`<pb-state-pill state=${state}></pb-state-pill>`,
  argTypes: { state: { control: 'select', options: ['live', 'not-known'] } },
};

export default meta;
type Story = StoryObj<{ state: string }>;

const textOf = (canvas: HTMLElement): string =>
  canvas.querySelector('pb-state-pill')?.shadowRoot?.textContent.trim() ?? '';

export const Live: Story = {
  args: { state: 'live' },
  play: async ({ canvasElement }) => {
    await expect(textOf(canvasElement)).toBe('Live');
  },
};

export const NotKnown: Story = {
  args: { state: 'not-known' },
  play: async ({ canvasElement }) => {
    const text = textOf(canvasElement);
    await expect(text).toBe('Not known');
    // "Not known" is never drawn as zero.
    await expect(text).not.toMatch(/\d/);
  },
};

/** A value that is not a state is drawn as "Not known", never as an invented state. */
export const UnknownValueFallsBack: Story = {
  args: { state: 'banana' },
  play: async ({ canvasElement }) => {
    await expect(textOf(canvasElement)).toBe('Not known');
  },
};

/** The glyph is decoration: the word is the accessible text. */
export const GlyphIsHidden: Story = {
  args: { state: 'live' },
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector('pb-state-pill')?.shadowRoot?.querySelector('svg');
    await expect(svg?.getAttribute('aria-hidden')).toBe('true');
  },
};
