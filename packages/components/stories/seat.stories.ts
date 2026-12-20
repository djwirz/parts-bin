import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import '../src/seat/index.ts';
import '../src/announcer/index.ts';
import crapless from '@djwirzz/tokens/crapless.css?raw';

// The workshop loads only the holdfast theme, which has no seat palette (ADR 0013). So that the
// stories show real seat colours, read the palette from the crapless theme's own CSS and set it on
// the story's wrapper. It is not copied by hand, so it cannot drift from the tokens.
const palette = [...crapless.matchAll(/--pb-color-seat-\d: #[0-9a-f]{6};/gi)]
  .map((m) => m[0])
  .join(' ');

interface Args {
  name: string;
  colour: number;
  layout: string;
  you: boolean;
  away: boolean;
  sittingOut: boolean;
  dealer: boolean;
  acting: boolean;
  partner: boolean;
  cards: number | null;
  status: string;
}

const meta: Meta<Args> = {
  title: 'Components/Seat',
  component: 'pb-seat',
  tags: ['status:prototype'],
  args: {
    name: 'Sam',
    colour: 1,
    layout: 'row',
    you: false,
    away: false,
    sittingOut: false,
    dealer: false,
    acting: false,
    partner: false,
    cards: null,
    status: '',
  },
  argTypes: {
    layout: { control: 'select', options: ['row', 'compact'] },
    colour: { control: { type: 'number', min: 0, max: 8 } },
  },
  decorators: [(story) => html`<div style=${palette}>${story()}</div>`],
  render: (a) =>
    html`<div style="max-width:340px">
      <pb-seat
        name=${a.name}
        .colour=${a.colour}
        layout=${a.layout}
        ?you=${a.you}
        ?away=${a.away}
        ?sitting-out=${a.sittingOut}
        ?dealer=${a.dealer}
        ?acting=${a.acting}
        ?partner=${a.partner}
        .cards=${a.cards}
        status=${a.status}
      ></pb-seat>
    </div>`,
};

export default meta;
type Story = StoryObj<Args>;

const seat = (canvas: HTMLElement): HTMLElementTagNameMap['pb-seat'] => {
  const found = canvas.querySelector('pb-seat');
  if (!found) throw new Error('no pb-seat in the story');
  return found;
};
const nameOf = (canvas: HTMLElement): string | null =>
  seat(canvas).shadowRoot?.querySelector('.seat')?.getAttribute('aria-label') ?? null;

export const Occupied: Story = {};
export const You: Story = {
  args: { you: true, status: 'has the dice' },
  play: async ({ canvasElement }) => {
    await expect(nameOf(canvasElement)).toBe('Sam, you, has the dice');
  },
};
export const Away: Story = {
  args: { away: true },
  play: async ({ canvasElement }) => {
    await expect(nameOf(canvasElement)).toBe('Sam, away');
    // The word is on the page too: dimming is never the only sign.
    await expect(seat(canvasElement).shadowRoot?.textContent).toContain('Away');
  },
};
export const Empty: Story = {
  args: { name: '' },
  play: async ({ canvasElement }) => {
    await expect(nameOf(canvasElement)).toBe('Empty');
  },
};
export const Acting: Story = { args: { acting: true, you: true } };
export const Dealer: Story = { args: { dealer: true } };
export const Partner: Story = {
  args: { partner: true, dealer: true, cards: 4 },
  play: async ({ canvasElement }) => {
    await expect(nameOf(canvasElement)).toBe('Sam, partner, dealer, 4 cards');
  },
};
export const SittingOut: Story = { args: { sittingOut: true } };
export const WithACardCount: Story = { args: { cards: 5 } };
export const WithAKnownZero: Story = {
  args: { cards: 0 },
  play: async ({ canvasElement }) => {
    await expect(nameOf(canvasElement)).toBe('Sam, 0 cards');
  },
};
export const CountNotKnownIsHidden: Story = {
  args: { cards: null },
  play: async ({ canvasElement }) => {
    await expect(nameOf(canvasElement)).toBe('Sam');
    await expect(seat(canvasElement).shadowRoot?.textContent).not.toContain('card');
  },
};
export const EverythingAtOnce: Story = {
  args: {
    you: true,
    partner: true,
    dealer: true,
    acting: true,
    away: true,
    sittingOut: true,
    cards: 3,
    status: 'has the dice',
  },
};
export const LongNameTruncates: Story = {
  render: () =>
    html`<div style="width:220px">
      <pb-seat
        name="Bartholomew the Third of Somewhere"
        .colour=${3}
        status="has the dice"
      ></pb-seat>
    </div>`,
  play: async ({ canvasElement }) => {
    // The full name is in the accessible name even though the page shows it cut short.
    await expect(nameOf(canvasElement)).toBe('Bartholomew the Third of Somewhere, has the dice');
  },
};
export const NoColour: Story = { args: { colour: 0 } };

export const AllEightColours: Story = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(2,minmax(0,170px));gap:4px">
      ${[1, 2, 3, 4, 5, 6, 7, 8].map(
        (n) => html`<pb-seat name=${`Seat ${String(n)}`} .colour=${n} layout="compact"></pb-seat>`,
      )}
    </div>`,
};

export const Compact: Story = {
  args: { layout: 'compact', dealer: true, acting: true, cards: 4 },
};

export const ASixSeatSet: Story = {
  render: () =>
    html`<div style="max-width:360px" role="list">
      <pb-seat role="listitem" name="Sam" .colour=${1} you status="has the dice"></pb-seat>
      <pb-seat role="listitem" name="Alex" .colour=${2} dealer></pb-seat>
      <pb-seat role="listitem" name="Riley" .colour=${3} away></pb-seat>
      <pb-seat role="listitem" name="Jo" .colour=${4} acting></pb-seat>
      <pb-seat role="listitem" name="Kit" .colour=${5} sitting-out></pb-seat>
      <pb-seat role="listitem" .colour=${6}></pb-seat>
    </div>`,
};

/** What the sheet does: a seat with a score at the end. A stand-in for `pb-score-row` here. */
export const WithATrailingSlot: Story = {
  render: () =>
    html`<div style="max-width:340px">
      <pb-seat name="Sam" .colour=${1} you>
        <span slot="trailing" style="font-variant-numeric:tabular-nums">+120</span>
      </pb-seat>
    </div>`,
};

export const IsNotFocusable: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const element = seat(canvasElement);
    await expect(element.tabIndex).toBe(-1);
    await expect(element.shadowRoot?.querySelector('button, a, input, [tabindex]')).toBeNull();
  },
};

export const ChangesFollowTheProperties: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const element = seat(canvasElement);
    element.away = true;
    element.dealer = true;
    await waitFor(() => expect(nameOf(canvasElement)).toBe('Sam, dealer, away'));
    element.name = '';
    await waitFor(() => expect(nameOf(canvasElement)).toBe('Empty'));
  },
};
