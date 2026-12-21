import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import '../src/live-price/index.ts';
import '../src/announcer/index.ts';

interface Args {
  value: number | null;
  empty: boolean;
  label: string;
  state: 'connecting' | 'live' | 'reconnecting' | 'offline';
  outcome: 'open' | 'final';
  text: string;
  detail: string;
}

const meta: Meta<Args> = {
  title: 'Components/Live price',
  component: 'pb-live-price',
  tags: ['status:prototype'],
  args: {
    value: 1200,
    empty: false,
    label: 'Current high bid',
    state: 'live',
    outcome: 'open',
    text: '$12.00',
    detail: 'by Bidder 3f9a',
  },
  render: (a) =>
    html`<pb-live-price
      .value=${a.value}
      ?empty=${a.empty}
      label=${a.label}
      state=${a.state}
      outcome=${a.outcome}
      ><span data-testid="current-price">${a.text}</span
      ><span slot="detail">${a.detail}</span></pb-live-price
    >`,
};

export default meta;
type Story = StoryObj<Args>;

const price = (canvas: HTMLElement): HTMLElementTagNameMap['pb-live-price'] => {
  const found = canvas.querySelector('pb-live-price');
  if (!found) throw new Error('no pb-live-price in the story');
  return found;
};
const shadow = (canvas: HTMLElement): ShadowRoot => {
  const found = price(canvas).shadowRoot;
  if (!found) throw new Error('no shadow root');
  return found;
};
const inShadow = (canvas: HTMLElement, selector: string): string =>
  shadow(canvas).querySelector(selector)?.textContent.trim() ?? '';
/** What a test would read: the slotted element's own text, exactly the price. */
const testId = (canvas: HTMLElement): string =>
  canvas.querySelector('[data-testid="current-price"]')?.textContent ?? '';

export const HasAPrice: Story = {
  play: async ({ canvasElement }) => {
    await expect(testId(canvasElement)).toBe('$12.00');
    await expect(inShadow(canvasElement, '.label')).toBe('Current high bid');
    // No caption on a fresh price.
    await expect(shadow(canvasElement).querySelector('.caption')).toBeNull();
  },
};

/** The price is the page's own light DOM, so it is found by test id and reads with scripts off. */
export const ThePriceIsLightDom: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const slotted = canvasElement.querySelector('[data-testid="current-price"]');
    await expect(slotted?.parentElement?.tagName).toBe('PB-LIVE-PRICE');
    await expect(slotted?.textContent).toBe('$12.00');
    const slot = shadow(canvasElement).querySelector('slot:not([name])');
    await expect((slot as HTMLSlotElement).assignedNodes().length).toBeGreaterThan(0);
  },
};

/** "No bids yet" is words, never $0.00. */
export const NoBidsYet: Story = {
  args: { value: null, empty: true, text: '', detail: 'Starting at $10.00' },
  play: async ({ canvasElement }) => {
    await expect(inShadow(canvasElement, '.value')).toBe('No bids yet');
    await expect(canvasElement.textContent).not.toMatch(/\$0/);
  },
};

/** Not known is a dash and the words, never zero. */
export const NotKnown: Story = {
  args: { value: null, empty: false, text: '', detail: '' },
  play: async ({ canvasElement }) => {
    await expect(inShadow(canvasElement, '.caption')).toBe('Not known');
    await expect(shadow(canvasElement).textContent).not.toMatch(/\b0\b/);
  },
};

export const Connecting: Story = {
  args: { state: 'connecting' },
  play: async ({ canvasElement }) => {
    await expect(inShadow(canvasElement, '.caption')).toBe('Connecting\u2026');
  },
};

/** Muted, not faded, and it says so: the caption is the group's description. */
export const Reconnecting: Story = {
  args: { state: 'reconnecting' },
  play: async ({ canvasElement }) => {
    await expect(inShadow(canvasElement, '.caption')).toBe('Last known, reconnecting');
    const group = shadow(canvasElement).querySelector('[role="group"]');
    await expect(group?.className).toContain('stale');
    await expect(group?.getAttribute('aria-describedby')).toBe('caption');
    await expect(shadow(canvasElement).getElementById('caption')).not.toBeNull();
  },
};
export const Offline: Story = {
  args: { state: 'offline' },
  play: async ({ canvasElement }) => {
    await expect(inShadow(canvasElement, '.caption')).toBe('Last known, offline');
  },
};

/** Once final, the live cues go. */
export const Final: Story = {
  args: { outcome: 'final', label: 'Final price', state: 'reconnecting' },
  play: async ({ canvasElement }) => {
    await expect(inShadow(canvasElement, '.label')).toBe('Final price');
    await expect(shadow(canvasElement).querySelector('.caption')).toBeNull();
  },
};

export const LongPrice: Story = { args: { value: 123456789, text: '$1,234,567.89' } };

/** A new price shows the brief highlight, then clears. */
export const AChangeShowsTheHighlight: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const element = price(canvasElement);
    await element.updateComplete;
    await expect(shadow(canvasElement).querySelector('.value.changed')).toBeNull();
    element.value = 1400;
    await element.updateComplete;
    await expect(shadow(canvasElement).querySelector('.value.changed')).not.toBeNull();
    await waitFor(() => expect(shadow(canvasElement).querySelector('.value.changed')).toBeNull(), {
      timeout: 2500,
    });
  },
};

/** Under reduced motion the highlight is an outline with no transition. */
export const TheHighlightIsStaticWhenMotionIsReduced: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const element = price(canvasElement);
    await element.updateComplete;
    element.value = 1400;
    await element.updateComplete;
    const value = shadow(canvasElement).querySelector('.value.changed');
    await expect(value).not.toBeNull();
    // The highlighted state never transitions, so nothing animates in or out of it.
    await expect(getComputedStyle(value as Element).transitionDuration).toBe('0s');
  },
};

const announcerSpy = (canvas: HTMLElement): string[] => {
  const announcer = canvas.querySelector('pb-announcer');
  if (!announcer) throw new Error('no announcer');
  const said: string[] = [];
  announcer.announce = (message: string) => {
    said.push(message);
    return Promise.resolve();
  };
  return said;
};

const announcing = (state = 'live') =>
  html`<pb-announcer></pb-announcer>
    <pb-live-price .value=${1200} announce label="Current high bid" state=${state}
      ><span data-testid="current-price">$12.00</span></pb-live-price
    >`;

/** Silent by default: a change says nothing unless `announce` is set. */
export const SilentByDefault: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<pb-announcer></pb-announcer>
      <pb-live-price .value=${1200}><span>$12.00</span></pb-live-price>`,
  play: async ({ canvasElement }) => {
    const said = announcerSpy(canvasElement);
    const element = price(canvasElement);
    await element.updateComplete;
    element.value = 1400;
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(said).toEqual([]);
  },
};

/** The first draw is not news; a change is said once, as label and price. */
export const AChangeIsSaidOnce: Story = {
  tags: ['no-visual'],
  render: () => announcing(),
  play: async ({ canvasElement }) => {
    const said = announcerSpy(canvasElement);
    const element = price(canvasElement);
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 100));
    await expect(said).toEqual([]);
    const text = element.querySelector('span');
    if (!text) throw new Error('no price text');
    text.textContent = '$14.00';
    element.value = 1400;
    await waitFor(() => expect(said).toEqual(['Current high bid, $14.00']));
  },
};

/** A bid war is coalesced: at most one message a second, and the latest wins. */
export const ABidWarIsCoalesced: Story = {
  tags: ['no-visual'],
  render: () => announcing(),
  play: async ({ canvasElement }) => {
    const said = announcerSpy(canvasElement);
    const element = price(canvasElement);
    await element.updateComplete;
    const bid = async (cents: number, sentence: string) => {
      element.announcement = sentence;
      element.value = cents;
      await element.updateComplete;
    };
    await bid(1400, 'New high bid $14.00.');
    await waitFor(() => expect(said).toEqual(['New high bid $14.00.']));
    await bid(1600, 'New high bid $16.00.');
    await bid(1800, 'New high bid $18.00.');
    await bid(2000, 'New high bid $20.00.');
    // Held back inside the second, then only the latest is said.
    await expect(said).toEqual(['New high bid $14.00.']);
    await waitFor(() => expect(said).toEqual(['New high bid $14.00.', 'New high bid $20.00.']), {
      timeout: 2500,
    });
  },
};

/** Nothing is said while the connection is in doubt: a snapshot after a reconnect is not news. */
export const NothingIsSaidWhileReconnecting: Story = {
  tags: ['no-visual'],
  render: () => announcing('reconnecting'),
  play: async ({ canvasElement }) => {
    const said = announcerSpy(canvasElement);
    const element = price(canvasElement);
    await element.updateComplete;
    element.value = 1400;
    await element.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 150));
    await expect(said).toEqual([]);
  },
};

export const SpokenWithoutAnAnnouncer: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<pb-live-price .value=${1200} announce label="Current high bid"
      ><span>$12.00</span></pb-live-price
    >`,
  play: async ({ canvasElement }) => {
    const element = price(canvasElement);
    await element.updateComplete;
    element.announcement = 'New high bid $14.00.';
    element.value = 1400;
    await waitFor(() =>
      expect(shadow(canvasElement).querySelector('.spoken')?.textContent.trim()).toBe(
        'New high bid $14.00.',
      ),
    );
  },
};
