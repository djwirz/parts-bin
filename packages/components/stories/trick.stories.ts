import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import '../src/trick/index.ts';
import '../src/announcer/index.ts';

interface Play {
  seat: number;
  card: { rank: number; suit: string };
}
interface Args {
  plays: Play[];
  names: Record<number, string>;
  you: number;
  seats: number;
  lead: number | null;
  winner: number | null;
  last: boolean;
}

const p = (seat: number, rank: number, suit: string): Play => ({ seat, card: { rank, suit } });
const names = { 0: 'You', 1: 'Sam', 2: 'Pat', 3: 'Lee' };
const three = [p(1, 11, 'H'), p(2, 14, 'H'), p(3, 10, 'H')];
const four = [...three, p(0, 13, 'H')];

const meta: Meta<Args> = {
  title: 'Components/Trick',
  component: 'pb-trick',
  tags: ['status:prototype'],
  args: { plays: three, names, you: 0, seats: 4, lead: 1, winner: null, last: false },
  argTypes: { seats: { control: 'select', options: [4, 6] } },
  render: (a) =>
    html`<pb-announcer clear-after="2000"></pb-announcer>
      <pb-trick
        .plays=${a.plays}
        .names=${a.names}
        .you=${a.you}
        .seats=${a.seats}
        .lead=${a.lead}
        .winner=${a.winner}
        ?last=${a.last}
      ></pb-trick>`,
};

export default meta;
type Story = StoryObj<Args>;

const trick = (canvas: HTMLElement): HTMLElementTagNameMap['pb-trick'] => {
  const found = canvas.querySelector('pb-trick');
  if (!found) throw new Error('no pb-trick in the story');
  return found;
};
const read = (canvas: HTMLElement): string[] =>
  [...(trick(canvas).shadowRoot?.querySelectorAll('ol li') ?? [])].map((li) =>
    li.textContent.trim().replace(/\s+/g, ' '),
  );
const cards = (canvas: HTMLElement): number =>
  trick(canvas).shadowRoot?.querySelectorAll('pb-card').length ?? 0;
const slots = (canvas: HTMLElement): number =>
  trick(canvas).shadowRoot?.querySelectorAll('.empty').length ?? 0;

export const Empty: Story = {
  args: { plays: [], lead: null },
  play: async ({ canvasElement }) => {
    await expect(cards(canvasElement)).toBe(0);
    await expect(slots(canvasElement)).toBe(4);
  },
};
export const YouLead: Story = {
  args: { plays: [p(0, 12, 'S')], lead: 0 },
  play: async ({ canvasElement }) => {
    await expect(read(canvasElement)).toEqual(['You played the queen of spades, led.']);
  },
};
export const WaitingForYou: Story = {
  play: async ({ canvasElement }) => {
    await expect(cards(canvasElement)).toBe(3);
    await expect(slots(canvasElement)).toBe(1);
    await expect(read(canvasElement)).toEqual([
      'Sam played the jack of hearts, led.',
      'Pat played the ace of hearts.',
      'Lee played the 10 of hearts.',
    ]);
  },
};
export const CompleteWithAWinner: Story = {
  args: { plays: four, winner: 2 },
  play: async ({ canvasElement }) => {
    await expect(cards(canvasElement)).toBe(4);
    await expect(read(canvasElement).at(1)).toBe('Pat played the ace of hearts, won the trick.');
    const winner = trick(canvasElement).shadowRoot?.querySelector('pb-card[state="winner"]');
    await expect(winner?.shadowRoot?.querySelector('.mark')?.textContent).toContain('Winner');
    // The others are muted.
    await expect(trick(canvasElement).shadowRoot?.querySelectorAll('[data-dim]').length).toBe(3);
  },
};
export const YouAreAnotherSeat: Story = {
  args: {
    you: 2,
    plays: [p(3, 11, 'S'), p(0, 12, 'S')],
    lead: 3,
    names: { 0: 'Sam', 2: 'You', 3: 'Lee', 1: 'Pat' },
  },
  play: async ({ canvasElement }) => {
    await expect(read(canvasElement)).toEqual([
      'Lee played the jack of spades, led.',
      'Sam played the queen of spades.',
    ]);
  },
};
export const SixSeats: Story = {
  args: {
    seats: 6,
    names: { 0: 'You', 1: 'Sam', 2: 'Pat', 3: 'Lee', 4: 'Kim', 5: 'Jo' },
    plays: [p(2, 12, 'D'), p(3, 14, 'D'), p(4, 10, 'D'), p(5, 11, 'D')],
    lead: 2,
  },
  play: async ({ canvasElement }) => {
    await expect(cards(canvasElement)).toBe(4);
    await expect(slots(canvasElement)).toBe(2);
  },
};
export const TheSameCardTwice: Story = {
  args: { plays: [p(1, 10, 'D'), p(2, 10, 'D')], lead: 1, winner: 1 },
  play: async ({ canvasElement }) => {
    await expect(cards(canvasElement)).toBe(2);
  },
};
export const LongNames: Story = {
  args: {
    names: { 0: 'You', 1: 'Bartholomew the Third', 2: 'Alexandria Montgomery', 3: 'Lee' },
  },
};
export const LastTrick: Story = {
  args: { plays: four, winner: 2, last: true },
  play: async ({ canvasElement }) => {
    await expect(trick(canvasElement).shadowRoot?.querySelector('h3')?.textContent).toBe(
      'Last trick',
    );
    await expect(read(canvasElement).length).toBe(4);
  },
};
export const UnnamedSeats: Story = {
  args: { names: {} },
  play: async ({ canvasElement }) => {
    await expect(read(canvasElement)[0]).toBe('Seat 2 played the jack of hearts, led.');
  },
};

// Behaviour stories drive the trick, so they have no stable picture to compare.

export const FirstDrawIsNotSaid: Story = {
  tags: ['no-visual'],
  args: { plays: four, winner: 2 },
  play: async ({ canvasElement }) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const region = canvasElement
      .querySelector('pb-announcer')
      ?.shadowRoot?.querySelector('[data-kind="polite"]');
    await expect(region?.textContent).toBe('');
  },
};
export const ACompletedTrickIsSaidOnce: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const el = trick(canvasElement);
    el.plays = four;
    el.winner = 2;
    const region = canvasElement
      .querySelector('pb-announcer')
      ?.shadowRoot?.querySelector('[data-kind="polite"]');
    await waitFor(() =>
      expect(region?.textContent).toBe('Pat won the trick with the ace of hearts.'),
    );
  },
};
export const TheTableIsNotReadTwice: Story = {
  tags: ['no-visual'],
  args: { plays: four, winner: 2 },
  play: async ({ canvasElement }) => {
    // The drawn table is hidden from a screen reader; the ordered list says it once.
    await expect(
      trick(canvasElement).shadowRoot?.querySelector('.table')?.getAttribute('aria-hidden'),
    ).toBe('true');
  },
};
