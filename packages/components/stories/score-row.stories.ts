import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import '../src/score-row/index.ts';
import '../src/announcer/index.ts';

interface Args {
  label: string;
  value: number | null;
  change: number | null;
  target: number | null;
  display: string;
}

const meta: Meta<Args> = {
  title: 'Components/Score row',
  component: 'pb-score-row',
  tags: ['status:prototype'],
  args: { label: 'Team 1', value: 24, change: 6, target: null, display: '' },
  render: (a) =>
    html`<div style="max-width:340px">
      <pb-score-row
        label=${a.label}
        .value=${a.value}
        .change=${a.change}
        .target=${a.target}
        display=${a.display}
      ></pb-score-row>
    </div>`,
};

export default meta;
type Story = StoryObj<Args>;

const row = (canvas: HTMLElement): HTMLElementTagNameMap['pb-score-row'] => {
  const found = canvas.querySelector('pb-score-row');
  if (!found) throw new Error('no pb-score-row in the story');
  return found;
};
/** What a screen reader gets: the hidden-from-sight words, not the drawn glyphs. */
const readAloud = (canvas: HTMLElement): string =>
  [...(row(canvas).shadowRoot?.querySelectorAll('.sr') ?? [])]
    .map((node) => node.textContent.trim())
    .join(' ');

export const ValueOnly: Story = { args: { change: null } };
export const Positive: Story = {
  play: async ({ canvasElement }) => {
    await expect(readAloud(canvasElement)).toBe('24 plus 6');
    await expect(row(canvasElement).shadowRoot?.textContent).toContain('+6');
  },
};
export const Negative: Story = {
  args: { change: -4 },
  play: async ({ canvasElement }) => {
    await expect(readAloud(canvasElement)).toBe('24 minus 4');
    await expect(row(canvasElement).shadowRoot?.textContent).toContain('\u22124');
  },
};
export const Zero: Story = {
  args: { change: 0 },
  play: async ({ canvasElement }) => {
    await expect(row(canvasElement).shadowRoot?.textContent).toContain('\u00b10');
  },
};
export const UnknownValue: Story = {
  args: { value: null, change: null },
  play: async ({ canvasElement }) => {
    const text = row(canvasElement).shadowRoot?.textContent ?? '';
    await expect(text).toContain('\u2013');
    await expect(text).toContain('Not known');
    await expect(readAloud(canvasElement)).toBe('not known');
  },
};
export const KnownZeroIsNotUnknown: Story = {
  args: { value: 0, change: null },
  play: async ({ canvasElement }) => {
    await expect(readAloud(canvasElement)).toBe('0');
    await expect(row(canvasElement).shadowRoot?.textContent).not.toContain('Not known');
  },
};
export const NegativeScore: Story = { args: { value: -3, change: -4 } };
export const WithATarget: Story = {
  args: { value: 24, change: 6, target: 40 },
  play: async ({ canvasElement }) => {
    await expect(row(canvasElement).shadowRoot?.textContent).toContain('of 40');
    await expect(readAloud(canvasElement)).toContain('24 of 40');
    // The bar is decoration: hidden from a screen reader, 60 per cent of the way.
    const bar = row(canvasElement).shadowRoot?.querySelector('.bar');
    await expect(bar?.getAttribute('aria-hidden')).toBe('true');
    await expect(bar?.firstElementChild?.getAttribute('style')).toContain('60%');
  },
};
export const TargetWithNegativeScore: Story = { args: { value: -3, change: -4, target: 40 } };
export const AppFormattedValue: Story = {
  args: { label: 'Sam', value: 120, change: 20, display: '$1,200' },
};
export const LongLabel: Story = {
  render: () =>
    html`<div style="width:220px">
      <pb-score-row label="Bartholomew and Somebody Else" .value=${24} .change=${6}></pb-score-row>
    </div>`,
};

/** Rows lined up in a column, the way a score board will use them. */
export const AColumnOfRowsLinesUp: Story = {
  render: () =>
    html`<div style="max-width:340px;--pb-score-value-width:9ch;--pb-score-change-width:5ch">
      <pb-score-row label="Team 1" .value=${24} .change=${6} .target=${40}></pb-score-row>
      <pb-score-row label="Team 2" .value=${-3} .change=${-4} .target=${40}></pb-score-row>
      <pb-score-row label="Sam" .value=${null} .change=${null}></pb-score-row>
      <pb-score-row label="Alex" .value=${120} .change=${0}></pb-score-row>
      <pb-score-row label="Jo" .value=${5} .change=${12}></pb-score-row>
    </div>`,
  play: async ({ canvasElement }) => {
    // Every value and every change ends at the same edge, whatever its length.
    const edge = (selector: string): number[] =>
      [...canvasElement.querySelectorAll('pb-score-row')].flatMap((r) => {
        const cell = r.shadowRoot?.querySelector(selector);
        return cell ? [Math.round(cell.getBoundingClientRect().right)] : [];
      });
    await expect(new Set(edge('.value')).size).toBe(1);
    await expect(new Set(edge('.change')).size).toBe(1);
  },
};

// Behaviour stories drive the row, so they have no stable picture to compare.

export const FirstDrawIsNotAnnounced: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<pb-announcer clear-after="2000"></pb-announcer>
      <pb-score-row label="Team 1" .value=${24} .change=${6}></pb-score-row>`,
  play: async ({ canvasElement }) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const region = canvasElement
      .querySelector('pb-announcer')
      ?.shadowRoot?.querySelector('[data-kind="polite"]');
    await expect(region?.textContent).toBe('');
  },
};

export const AChangeIsAnnouncedOnce: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<pb-announcer clear-after="2000"></pb-announcer>
      <pb-score-row label="Team 1" .value=${18} .change=${null}></pb-score-row>`,
  play: async ({ canvasElement }) => {
    const region = canvasElement
      .querySelector('pb-announcer')
      ?.shadowRoot?.querySelector('[data-kind="polite"]');
    if (!region) throw new Error('no announcer region');
    const element = row(canvasElement);
    element.value = 24;
    element.change = 6;
    await waitFor(() => expect(region.textContent).toBe('Team 1, 24, plus 6'));
    // Its own live region stays silent when the page has an announcer.
    await expect(element.shadowRoot?.querySelector('.spoken')?.textContent.trim()).toBe('');
  },
};

export const AChangeIsSpokenWithoutAnAnnouncer: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    row(canvasElement).value = 30;
    await waitFor(() =>
      expect(row(canvasElement).shadowRoot?.querySelector('.spoken')?.textContent.trim()).toBe(
        'Team 1, 30, plus 6',
      ),
    );
  },
};

export const EmptyAttributeIsNotZero: Story = {
  tags: ['no-visual'],
  render: () => html`<pb-score-row label="Sam" value="" change=""></pb-score-row>`,
  play: async ({ canvasElement }) => {
    await expect(row(canvasElement).value).toBeNull();
    await expect(readAloud(canvasElement)).toBe('not known');
  },
};

export const IsNotFocusable: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await expect(row(canvasElement).tabIndex).toBe(-1);
    await expect(
      row(canvasElement).shadowRoot?.querySelector('button, a, input, [tabindex]'),
    ).toBeNull();
  },
};
