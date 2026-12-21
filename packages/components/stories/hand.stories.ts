import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import '../src/hand/index.ts';
import '../src/announcer/index.ts';

interface Card {
  rank: number;
  suit: string;
}
interface Args {
  cards: Card[];
  legal: unknown[];
  mode: string;
  choose: number;
  reason: string;
  turn: string;
  width: number;
}

const c = (rank: number, suit: string): Card => ({ rank, suit });
const ten: Card[] = [
  c(10, 'D'),
  c(10, 'D'),
  c(11, 'S'),
  c(11, 'H'),
  c(12, 'C'),
  c(13, 'H'),
  c(13, 'H'),
  c(14, 'S'),
  c(14, 'D'),
  c(10, 'C'),
];
const thirteen = [...ten, c(11, 'C'), c(12, 'D'), c(13, 'S')];
const fourteen = [...thirteen, c(14, 'H')];
const plays = [
  { kind: 'play', card: c(11, 'H') },
  { kind: 'play', card: c(13, 'H') },
  { kind: 'play', card: c(14, 'S') },
];

const meta: Meta<Args> = {
  title: 'Components/Hand',
  component: 'pb-hand',
  tags: ['status:prototype'],
  args: {
    cards: ten,
    legal: plays,
    mode: 'play',
    choose: 0,
    reason: '',
    turn: '',
    width: 360,
  },
  argTypes: { mode: { control: 'select', options: ['play', 'choose'] } },
  render: (a) =>
    html`<pb-announcer clear-after="2000"></pb-announcer>
      <div style="width:${String(a.width)}px;padding-bottom:16px">
        <pb-hand
          .cards=${a.cards}
          .legal=${a.legal}
          mode=${a.mode}
          .choose=${a.choose}
          reason=${a.reason}
          turn=${a.turn}
        ></pb-hand>
      </div>`,
};

export default meta;
type Story = StoryObj<Args>;

const hand = (canvas: HTMLElement): HTMLElementTagNameMap['pb-hand'] => {
  const found = canvas.querySelector('pb-hand');
  if (!found) throw new Error('no pb-hand in the story');
  return found;
};
const slots = (canvas: HTMLElement): HTMLButtonElement[] => [
  ...(hand(canvas).shadowRoot?.querySelectorAll<HTMLButtonElement>('.slot') ?? []),
];
const nameOf = (button: HTMLButtonElement | undefined): string =>
  button
    ?.querySelector('pb-card')
    ?.shadowRoot?.querySelector('.card')
    ?.getAttribute('aria-label') ?? '';
/** A finger or mouse press: a click with a detail, unlike the click a keyboard makes. */
const press = (button: HTMLButtonElement | undefined): void => {
  button?.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail: 1 }));
};
const key = (button: HTMLButtonElement | undefined, name: string): void => {
  button?.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, bubbles: true, composed: true, cancelable: true }),
  );
};
const settle = async (): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 60));
};
const listen = <T>(canvas: HTMLElement, type: string): T[] => {
  const got: T[] = [];
  hand(canvas).addEventListener(type, (e) => got.push((e as CustomEvent<T>).detail));
  return got;
};
const line = (canvas: HTMLElement): string =>
  hand(canvas).shadowRoot?.querySelector('#line')?.textContent.trim() ?? '';

export const TenCardsYourTurn: Story = {
  play: async ({ canvasElement }) => {
    await settle();
    await expect(
      hand(canvasElement).shadowRoot?.querySelector('.row')?.getAttribute('aria-label'),
    ).toBe('Your hand, 10 cards');
    const open = slots(canvasElement).filter((b) => b.getAttribute('aria-disabled') !== 'true');
    // J of hearts, both kings of hearts (a double deck) and the ace of spades.
    await expect(open.length).toBe(4);
    await expect(open.map(nameOf)).toEqual([
      'Jack of hearts',
      'King of hearts',
      'King of hearts',
      'Ace of spades',
    ]);
  },
};
export const ThirteenCards: Story = { args: { cards: thirteen } };
export const FourteenCards: Story = { args: { cards: fourteen } };
export const WideScreenNoOverlap: Story = {
  args: { width: 800 },
  play: async ({ canvasElement }) => {
    await settle();
    const [a, b] = slots(canvasElement).map((s) => s.getBoundingClientRect());
    // Room enough: the cards sit side by side, not on top of each other.
    await expect((b?.left ?? 0) - (a?.right ?? 0)).toBeGreaterThanOrEqual(0);
  },
};
export const NotYourTurn: Story = {
  args: { legal: [], turn: 'Sam is bidding' },
  play: async ({ canvasElement }) => {
    await expect(
      slots(canvasElement).every((b) => b.getAttribute('aria-disabled') === 'true'),
    ).toBe(true);
    await expect(line(canvasElement)).toBe('Sam is bidding');
  },
};
export const ARefusedPlay: Story = {
  args: { reason: 'You must follow suit' },
  play: async ({ canvasElement }) => {
    await expect(line(canvasElement)).toBe('You must follow suit');
  },
};
export const EmptyHandBetweenHands: Story = {
  args: { cards: [], legal: [], turn: 'Dealing' },
  play: async ({ canvasElement }) => {
    await expect(slots(canvasElement).length).toBe(0);
    await expect(
      hand(canvasElement).shadowRoot?.querySelector('.row')?.getAttribute('aria-label'),
    ).toBe('Your hand, 0 cards');
  },
};
export const ChooseThreeNoneChosen: Story = {
  args: { mode: 'choose', cards: thirteen, legal: [{ kind: 'discard', count: 3 }] },
  play: async ({ canvasElement }) => {
    await expect(line(canvasElement)).toBe('0 of 3 chosen');
    await expect(hand(canvasElement).shadowRoot?.querySelector('.row')?.getAttribute('role')).toBe(
      'listbox',
    );
  },
};
export const ChooseThreeTwoChosen: Story = {
  args: { mode: 'choose', cards: thirteen, legal: [{ kind: 'discard', count: 3 }] },
  play: async ({ canvasElement }) => {
    await settle();
    const all = slots(canvasElement);
    key(all[0], 'Enter');
    press(all[2]);
    press(all[2]);
    press(all[5]);
    press(all[5]);
    await settle();
    await expect(line(canvasElement)).toBe('2 of 3 chosen');
  },
};
export const ChooseFourReached: Story = {
  args: { mode: 'choose', choose: 4, cards: fourteen, legal: [] },
  play: async ({ canvasElement }) => {
    await settle();
    for (const i of [1, 4, 8, 11]) {
      const button = slots(canvasElement)[i];
      press(button);
      press(button);
    }
    await settle();
    await expect(line(canvasElement)).toBe('4 of 4 chosen');
    const all = slots(canvasElement);
    // The others cannot be pressed, and say why.
    await expect(all[0]?.getAttribute('aria-disabled')).toBe('true');
    await expect(all[0]?.getAttribute('aria-describedby')).toBe('line');
    await expect(all[1]?.getAttribute('aria-selected')).toBe('true');
  },
};
export const IdenticalCards: Story = {
  args: {
    cards: [c(10, 'D'), c(10, 'D'), c(14, 'S')],
    legal: [{ kind: 'play', card: c(10, 'D') }],
  },
  play: async ({ canvasElement }) => {
    const open = slots(canvasElement).map((b) => b.getAttribute('aria-disabled') !== 'true');
    await expect(open).toEqual([true, true, false]);
  },
};

// Behaviour stories drive the hand, so they have no stable picture to compare.

export const KeyboardMovesAlongTheOrderGiven: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await settle();
    const all = slots(canvasElement);
    // One tab stop, on the first card that can be played.
    await expect(all.filter((b) => b.tabIndex === 0).length).toBe(1);
    await expect(all[3]?.tabIndex).toBe(0);
    all[3]?.focus();
    key(all[3], 'ArrowRight');
    await settle();
    await expect(hand(canvasElement).shadowRoot?.activeElement).toBe(all[4]);
    key(all[4], 'End');
    await settle();
    await expect(hand(canvasElement).shadowRoot?.activeElement).toBe(all[9]);
    key(all[9], 'Home');
    await settle();
    await expect(hand(canvasElement).shadowRoot?.activeElement).toBe(all[0]);
    // A card that cannot be played is still reachable, so its reason can be read.
    await expect(all[0]?.getAttribute('aria-disabled')).toBe('true');
  },
};
export const EnterPlaysAtOnce: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await settle();
    const played = listen<{ card: Card }>(canvasElement, 'pb-play');
    const all = slots(canvasElement);
    all[7]?.click(); // a keyboard click: detail 0, no lift step
    await expect(played).toEqual([{ card: { rank: 14, suit: 'S' } }]);
  },
};
export const AFingerLiftsFirstThenPlays: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await settle();
    const played = listen<{ card: Card }>(canvasElement, 'pb-play');
    const all = slots(canvasElement);
    press(all[3]);
    await settle();
    await expect(played).toEqual([]);
    await expect(all[3]?.hasAttribute('data-lifted')).toBe(true);
    press(all[3]);
    await expect(played).toEqual([{ card: { rank: 11, suit: 'H' } }]);
  },
};
export const ACardThatCannotBePlayedDoesNothing: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await settle();
    const played = listen<unknown>(canvasElement, 'pb-play');
    const all = slots(canvasElement);
    press(all[0]);
    press(all[0]);
    await expect(played).toEqual([]);
  },
};
export const ChoosingSendsSelectionAndEscapeClears: Story = {
  tags: ['no-visual'],
  args: { mode: 'choose', cards: thirteen, legal: [{ kind: 'discard', count: 3 }] },
  play: async ({ canvasElement }) => {
    await settle();
    const picked = listen<{ indexes: number[] }>(canvasElement, 'pb-select');
    const all = slots(canvasElement);
    all[2]?.click();
    all[4]?.click();
    await expect(picked.at(-1)?.indexes).toEqual([2, 4]);
    key(all[4], 'Escape');
    await expect(picked.at(-1)?.indexes).toEqual([]);
  },
};
export const ChoosingSaysTheCountOnce: Story = {
  tags: ['no-visual'],
  args: { mode: 'choose', cards: thirteen, legal: [{ kind: 'discard', count: 3 }] },
  play: async ({ canvasElement }) => {
    await settle();
    slots(canvasElement)[1]?.click();
    const region = canvasElement
      .querySelector('pb-announcer')
      ?.shadowRoot?.querySelector('[data-kind="polite"]');
    await waitFor(() => expect(region?.textContent).toBe('1 of 3 chosen'));
  },
};
export const FocusStaysPutWhenTheViewIsReplaced: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await settle();
    const el = hand(canvasElement);
    const all = slots(canvasElement);
    all[5]?.focus();
    el.cards = [...ten];
    await el.updateComplete;
    await expect(el.shadowRoot?.activeElement).toBe(slots(canvasElement)[5]);
    await expect(slots(canvasElement)[5]?.tabIndex).toBe(0);
  },
};
