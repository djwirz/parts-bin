import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect } from 'storybook/test';
import '../src/seat-ring/index.ts';
import '../src/trick/index.ts';

interface P {
  name: string | null;
  away?: boolean;
  cards?: number;
  sitting_out?: boolean;
  dealer?: boolean;
}
interface Args {
  seats: number;
  you: number;
  players: (P | null)[];
  acting: number[];
  withTrick: boolean;
}

const four: P[] = [
  { name: 'You', cards: 5 },
  { name: 'Sam', cards: 5 },
  { name: 'Pat', cards: 5, dealer: true },
  { name: 'Lee', cards: 5 },
];
const six: P[] = [...four, { name: 'Kim', cards: 5 }, { name: 'Jo', cards: 5 }];
const plays = [
  { seat: 1, card: { rank: 11, suit: 'H' } },
  { seat: 2, card: { rank: 14, suit: 'H' } },
];

const meta: Meta<Args> = {
  title: 'Components/Seat ring',
  component: 'pb-seat-ring',
  tags: ['status:prototype'],
  args: { seats: 4, you: 0, players: four, acting: [3], withTrick: true },
  decorators: [(story) => html`<div style="width:360px">${story()}</div>`],
  render: (a) =>
    html`<pb-seat-ring .seats=${a.seats} .you=${a.you} .players=${a.players} .acting=${a.acting}>
      ${
        a.withTrick
          ? html`<pb-trick
              hide-names
              .plays=${plays}
              .seats=${a.seats}
              .you=${a.you}
              .lead=${1}
            ></pb-trick>`
          : ''
      }
    </pb-seat-ring>`,
};
export default meta;
type Story = StoryObj<Args>;

const ring = (c: HTMLElement): HTMLElementTagNameMap['pb-seat-ring'] => {
  const el = c.querySelector('pb-seat-ring');
  if (!el) throw new Error('no pb-seat-ring');
  return el;
};
const seatEls = (c: HTMLElement): HTMLElement[] => [
  ...(ring(c).shadowRoot?.querySelectorAll<HTMLElement>('pb-seat') ?? []),
];
const flag = (c: HTMLElement, attr: string): number =>
  seatEls(c).filter((s) => s.hasAttribute(attr)).length;

export const FourSeats: Story = {
  play: async ({ canvasElement }) => {
    await expect(seatEls(canvasElement)).toHaveLength(4);
    await expect(flag(canvasElement, 'partner')).toBe(1);
    await expect(flag(canvasElement, 'acting')).toBe(1);
    await expect(flag(canvasElement, 'dealer')).toBe(1);
    await expect(flag(canvasElement, 'you')).toBe(1);
  },
};
export const SixSeats: Story = {
  args: { seats: 6, players: six, acting: [2] },
  play: async ({ canvasElement }) => {
    await expect(seatEls(canvasElement)).toHaveLength(6);
    await expect(flag(canvasElement, 'partner')).toBe(2);
  },
};
export const YouAreAnotherSeat: Story = { args: { you: 2, acting: [2] } };
export const WaitingForPlayers: Story = {
  args: { players: [four[0] ?? null, null, { name: 'Pat' }, null], acting: [], withTrick: false },
};
export const OneAway: Story = {
  args: {
    players: [four[0] ?? null, { name: 'Sam', away: true }, four[2] ?? null, four[3] ?? null],
  },
};
export const SittingOutIsNotEmpty: Story = {
  args: {
    players: [
      four[0] ?? null,
      four[1] ?? null,
      { name: 'Pat', sitting_out: true },
      four[3] ?? null,
    ],
    acting: [0, 3],
  },
  play: async ({ canvasElement }) => {
    await expect(flag(canvasElement, 'sitting-out')).toBe(1);
    await expect(flag(canvasElement, 'acting')).toBe(2);
  },
};
export const LongNames: Story = {
  args: {
    players: [
      { name: 'You' },
      { name: 'Bartholomew the Third' },
      { name: 'Alexandria Montgomery' },
      { name: 'Lee' },
    ],
  },
};
export const SixSeatsLongNames: Story = {
  args: {
    seats: 6,
    players: six.map((p, i) => ({ ...p, name: i === 0 ? 'You' : 'Bartholomew ' + String(i) })),
  },
};
export const WideWidth: Story = {
  decorators: [(story) => html`<div style="width:720px">${story()}</div>`],
};

export const ReadsYouFirst: Story = {
  tags: ['no-visual'],
  args: { you: 2 },
  play: async ({ canvasElement }) => {
    const names = seatEls(canvasElement).map((s) => (s as HTMLElement & { name: string }).name);
    await expect(names).toEqual(['Pat', 'Lee', 'You', 'Sam']);
  },
};
