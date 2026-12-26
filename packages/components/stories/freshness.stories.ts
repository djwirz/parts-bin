import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import '../src/freshness/index.ts';
import '../src/announcer/index.ts';
import '../src/live-price/index.ts';

/** A fixed clock, so the screenshots do not move. */
const NOW = Date.UTC(2026, 11, 21, 12, 0, 0);
const min = (n: number): number => n * 60_000;
const hours = (n: number): number => n * 3_600_000;
const days = (n: number): number => n * 86_400_000;

interface Args {
  asOf: number | null;
  state: 'connecting' | 'fresh' | 'stale' | 'reconnecting' | 'offline';
  staleAfter: number | null;
  label: string;
  ageText: string;
  showAge: boolean;
  now: number;
}

const bids = html`<ul style="margin:0;padding:0;list-style:none">
  <li>Bidder 3 <strong>$15.00</strong></li>
  <li>Bidder 1 <strong>$13.00</strong></li>
  <li>Bidder 3 <strong>$11.00</strong></li>
</ul>`;

const meta: Meta<Args> = {
  title: 'Components/Freshness',
  component: 'pb-freshness',
  tags: ['status:prototype'],
  args: {
    asOf: NOW - min(4),
    state: 'fresh',
    staleAfter: null,
    label: 'Last known',
    ageText: '',
    showAge: false,
    now: NOW,
  },
  render: (a) =>
    html`<div style="max-width:360px">
      <pb-freshness
        .asOf=${a.asOf}
        .staleAfter=${a.staleAfter}
        .now=${a.now}
        state=${a.state}
        label=${a.label}
        age-text=${a.ageText}
        ?show-age=${a.showAge}
        >${bids}</pb-freshness
      >
    </div>`,
};

export default meta;
type Story = StoryObj<Args>;

const wrapper = (canvas: HTMLElement): HTMLElementTagNameMap['pb-freshness'] => {
  const found = canvas.querySelector('pb-freshness');
  if (!found) throw new Error('no pb-freshness in the story');
  return found;
};
const shadow = (canvas: HTMLElement): ShadowRoot => {
  const found = wrapper(canvas).shadowRoot;
  if (!found) throw new Error('no shadow root');
  return found;
};
const caption = (canvas: HTMLElement): string =>
  shadow(canvas).querySelector('.bar')?.textContent.replace(/\s+/g, ' ').trim() ?? '';

/** Fresh makes no claim: no bar, no outline. */
export const Fresh: Story = {
  play: async ({ canvasElement }) => {
    await expect(shadow(canvasElement).querySelector('.bar')).toBeNull();
    await expect(shadow(canvasElement).querySelector('.plain')).not.toBeNull();
  },
};
/** Aging: a quiet "as of" in a solid outline, only when asked. */
export const FreshShowingItsAge: Story = {
  args: { showAge: true },
  play: async ({ canvasElement }) => {
    await expect(caption(canvasElement)).toBe('As of 4 minutes ago');
    await expect(shadow(canvasElement).querySelector('.quiet')).not.toBeNull();
  },
};
export const Stale: Story = {
  args: { state: 'stale', asOf: NOW - days(3) },
  play: async ({ canvasElement }) => {
    await expect(caption(canvasElement)).toBe('Last known, as of 3 days ago');
    await expect(shadow(canvasElement).querySelector('.old')).not.toBeNull();
    // The old mark is drawn, so the dashed outline is not the only sign beside the words.
    await expect(shadow(canvasElement).querySelector('.bar svg')).not.toBeNull();
  },
};
export const Reconnecting: Story = {
  args: { state: 'reconnecting', asOf: NOW - min(5) },
  play: async ({ canvasElement }) => {
    await expect(caption(canvasElement)).toBe('Last known, as of 5 minutes ago, reconnecting');
  },
};
export const Offline: Story = {
  args: { state: 'offline', asOf: null },
  play: async ({ canvasElement }) => {
    await expect(caption(canvasElement)).toBe('Last known, offline');
  },
};
export const Connecting: Story = {
  args: { state: 'connecting', asOf: null },
  play: async ({ canvasElement }) => {
    await expect(caption(canvasElement)).toBe('Connecting\u2026');
  },
};
/** No age at all is "not known", never "0 seconds ago", and fresh content makes no claim. */
export const NotKnown: Story = {
  args: { state: 'stale', asOf: null },
  play: async ({ canvasElement }) => {
    await expect(caption(canvasElement)).toBe('Last known, age not known');
    await expect(canvasElement.textContent).not.toMatch(/\b0 seconds?\b/);
  },
};
export const NotKnownWhileFreshAndShowing: Story = {
  args: { asOf: null, showAge: true },
  play: async ({ canvasElement }) => {
    await expect(caption(canvasElement)).toBe('Not known when this was last updated');
  },
};
/** An age the server already wrote, used as given with no client clock. */
export const AgeTextFromTheServer: Story = {
  args: { state: 'stale', asOf: null, ageText: 'about 5 minutes ago' },
  play: async ({ canvasElement }) => {
    await expect(caption(canvasElement)).toBe('Last known, as of about 5 minutes ago');
  },
};
export const OlderThanStaleAfter: Story = {
  args: { asOf: NOW - hours(7), staleAfter: 6 * 3600 },
  play: async ({ canvasElement }) => {
    await expect(caption(canvasElement)).toBe('Last known, as of 7 hours ago');
  },
};
export const AppWordsInTheLead: Story = {
  args: { state: 'stale', asOf: NOW - days(3), label: 'Last sync' },
  play: async ({ canvasElement }) => {
    await expect(caption(canvasElement)).toBe('Last sync, as of 3 days ago');
  },
};

/** A sentence, respiratory-view's last-sync line. */
export const AroundASentence: Story = {
  render: () =>
    html`<div style="max-width:360px">
      <pb-freshness state="stale" .asOf=${NOW - days(3)} .now=${NOW} label="Last sync"
        ><p style="margin:0">
          Last sync: 2026-12-10 (3 days before the record ends).
        </p></pb-freshness
      >
    </div>`,
};
/** A panel body, token-keeper's stale snapshot. */
export const AroundAPanelBody: Story = {
  render: () =>
    html`<div style="max-width:360px">
      <pb-freshness state="stale" age-text="5 minutes ago"
        ><h3 style="margin:0 0 4px;font-size:14px">Account</h3>
        <p style="margin:0">Needs re-auth. Token Keeper told this app: 12 events.</p></pb-freshness
      >
    </div>`,
};
/** The app's own caption in the caption slot replaces the generated one. */
export const AppCaption: Story = {
  render: () =>
    html`<div style="max-width:360px">
      <pb-freshness state="stale" .asOf=${NOW - hours(2)} .now=${NOW}
        ><span slot="caption">Shown from this morning’s record</span>${bids}</pb-freshness
      >
    </div>`,
  play: async ({ canvasElement }) => {
    const slot = shadow(canvasElement).querySelector<HTMLSlotElement>('slot[name="caption"]');
    await expect(slot?.assignedNodes().length).toBe(1);
  },
};
/** The nested case, drawn so it can be seen: a piece that already captions itself says it twice. */
export const NestedOverASelfCaptionedPiece: Story = {
  render: () =>
    html`<div style="max-width:360px">
      <pb-freshness state="reconnecting"
        ><pb-live-price label="Current high bid" state="reconnecting" .value=${1500}
          ><span>$15.00</span></pb-live-price
        ></pb-freshness
      >
    </div>`,
};
/** At 360 px the caption wraps and nothing has a fixed width. */
export const NarrowAndLong: Story = {
  args: {
    state: 'reconnecting',
    asOf: NOW - days(2),
    label: 'Last known data from the shared record',
  },
  render: (a) =>
    html`<div style="width:320px">
      <pb-freshness .asOf=${a.asOf} .now=${a.now} state=${a.state} label=${a.label}
        >${bids}</pb-freshness
      >
    </div>`,
  play: async ({ canvasElement }) => {
    const host = wrapper(canvasElement);
    await expect(host.scrollWidth).toBeLessThanOrEqual(host.clientWidth);
  },
};

/** Old is shown without touching the content: its colour is the same fresh or stale. */
export const StaleDoesNotRecolourTheContent: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const item = canvasElement.querySelector('li');
    if (!item) throw new Error('no list item');
    const before = getComputedStyle(item).color;
    const element = wrapper(canvasElement);
    element.state = 'stale';
    await element.updateComplete;
    await expect(getComputedStyle(item).color).toBe(before);
    await expect(getComputedStyle(item).opacity).toBe('1');
  },
};

/** The caption is the group's description, so it is read with the content. */
export const CaptionDescribesTheRegion: Story = {
  tags: ['no-visual'],
  args: { state: 'stale', asOf: NOW - days(3) },
  play: async ({ canvasElement }) => {
    const group = shadow(canvasElement).querySelector('[role="group"]');
    await expect(group?.getAttribute('aria-describedby')).toBe('caption');
    await expect(shadow(canvasElement).querySelector('#caption')).not.toBeNull();
  },
};

/** A clock that moves a fresh region to stale, by itself. */
export const MovesToStaleByItself: Story = {
  tags: ['no-visual'],
  args: { asOf: NOW - min(4), staleAfter: 300 },
  play: async ({ canvasElement }) => {
    const element = wrapper(canvasElement);
    await element.updateComplete;
    await expect(shadow(canvasElement).querySelector('.bar')).toBeNull();
    element.now = NOW + min(2);
    await element.updateComplete;
    await waitFor(() => expect(caption(canvasElement)).toBe('Last known, as of 6 minutes ago'));
  },
};

/** A change of state is said once; the first look, a first connection and the age ticking are not. */
export const SaysAChangeOnce: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<pb-announcer></pb-announcer>
      <pb-freshness state="connecting" .asOf=${NOW - min(1)} .now=${NOW}>${bids}</pb-freshness>`,
  play: async ({ canvasElement }) => {
    const announcer = canvasElement.querySelector('pb-announcer');
    if (!announcer) throw new Error('no announcer');
    const said: string[] = [];
    announcer.announce = (message: string) => {
      said.push(message);
      return Promise.resolve();
    };
    const element = wrapper(canvasElement);
    await element.updateComplete;
    element.state = 'fresh'; // a first connection is not news
    await element.updateComplete;
    element.state = 'reconnecting';
    await element.updateComplete;
    for (let m = 1; m <= 5; m++) {
      element.now = NOW + min(m); // the age moves on; nothing is said
      await element.updateComplete;
    }
    element.state = 'reconnecting'; // a replay of the same state
    await element.updateComplete;
    element.state = 'fresh';
    await element.updateComplete;
    await expect(said).toEqual(['Reconnecting: this may be out of date', 'Up to date']);
  },
};

export const SpokenWithoutAnAnnouncer: Story = {
  tags: ['no-visual'],
  args: { asOf: NOW - min(1) },
  play: async ({ canvasElement }) => {
    const element = wrapper(canvasElement);
    await element.updateComplete;
    element.state = 'offline';
    await element.updateComplete;
    await waitFor(() =>
      expect(shadow(canvasElement).querySelector('.spoken')?.textContent.trim()).toBe(
        'Offline: this may be out of date',
      ),
    );
  },
};
