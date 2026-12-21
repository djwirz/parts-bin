import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect } from 'storybook/test';
import '../src/state-pill/index.ts';
import { STATES } from '../src/state-pill/states.ts';

const meta: Meta<{ state: string; label: string }> = {
  title: 'Components/State pill',
  component: 'pb-state-pill',
  tags: ['status:prototype'],
  args: { label: '' },
  render: ({ state, label }) => html`<pb-state-pill state=${state} label=${label}></pb-state-pill>`,
  argTypes: { state: { control: 'select', options: Object.keys(STATES) } },
};

export default meta;
type Story = StoryObj<{ state: string; label: string }>;

const textOf = (canvas: HTMLElement): string =>
  canvas.querySelector('pb-state-pill')?.shadowRoot?.textContent.trim() ?? '';

/** One story per state: the word is what is checked here; the picture is checked by screenshot. */
const inState = (state: string, text: string): Story => ({
  args: { state },
  play: async ({ canvasElement }) => {
    await expect(textOf(canvasElement)).toBe(text);
  },
});

export const Connecting: Story = inState('connecting', 'Connecting');
export const Scheduled: Story = inState('scheduled', 'Scheduled');
export const Live: Story = inState('live', 'Live');
export const Reconnecting: Story = inState('reconnecting', 'Reconnecting');
export const Offline: Story = inState('offline', 'Offline');
export const Open: Story = inState('open', 'Open');
export const Settled: Story = inState('settled', 'Settled');
export const Closed: Story = inState('closed', 'Closed');
export const Confirmed: Story = inState('confirmed', 'Confirmed');
export const Provisional: Story = inState('provisional', 'Provisional');
export const NotKnown: Story = inState('not-known', 'Not known');
export const Healthy: Story = inState('healthy', 'Healthy');
export const Attention: Story = inState('attention', 'Needs attention');
export const Failed: Story = inState('failed', 'Failed');
export const Info: Story = inState('info', 'Info');

/** Every state side by side, so the set can be compared as a whole (and in greyscale). */
export const AllStates: Story = {
  render: () =>
    html`<div style="display:flex;flex-wrap:wrap;gap:12px">
      ${Object.keys(STATES).map((state) => html`<pb-state-pill state=${state}></pb-state-pill>`)}
    </div>`,
  play: async ({ canvasElement }) => {
    const pills = [...canvasElement.querySelectorAll('pb-state-pill')];
    await expect(pills.length).toBe(Object.keys(STATES).length);
    // No two pills share a glyph shape.
    const shapes = pills.map((pill) => pill.shadowRoot?.querySelector('svg')?.innerHTML ?? '');
    await expect(new Set(shapes).size).toBe(shapes.length);
  },
};

/** "Not known" is never drawn as zero, and has no number to draw. */
export const NotKnownIsNotZero: Story = {
  args: { state: 'not-known' },
  play: async ({ canvasElement }) => {
    await expect(textOf(canvasElement)).not.toMatch(/\d/);
  },
};

/** A value that is not a state is drawn as "Not known", never as an invented state. */
export const UnknownValueFallsBack: Story = inState('banana', 'Not known');

/** Only `info` takes the app's wording. */
export const InfoWithOwnLabel: Story = {
  args: { state: 'info', label: 'Under review' },
  play: async ({ canvasElement }) => {
    await expect(textOf(canvasElement)).toBe('Under review');
  },
};

/** Every other state keeps its fixed label, whatever label is passed. */
export const FixedLabelsCannotBeReplaced: Story = {
  args: { state: 'live', label: 'Totally fine' },
  play: async ({ canvasElement }) => {
    await expect(textOf(canvasElement)).toBe('Live');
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
