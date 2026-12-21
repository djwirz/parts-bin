import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import '../src/countdown/index.ts';
import '../src/announcer/index.ts';

/** A fixed clock, so the screenshots do not move. */
const NOW = Date.UTC(2026, 11, 21, 12, 0, 0);
const sec = (n: number): number => n * 1000;

interface Args {
  target: number | string | null;
  from: number | null;
  mode: 'ends' | 'starts';
  state: 'connecting' | 'live' | 'reconnecting' | 'offline';
  ended: boolean;
  now: number;
}

const meta: Meta<Args> = {
  title: 'Components/Countdown',
  component: 'pb-countdown',
  tags: ['status:prototype'],
  args: {
    target: NOW + sec(252),
    from: NOW - sec(648),
    mode: 'ends',
    state: 'live',
    ended: false,
    now: NOW,
  },
  render: (a) =>
    html`<pb-countdown
      .target=${a.target}
      .from=${a.from}
      .now=${a.now}
      mode=${a.mode}
      state=${a.state}
      ?ended=${a.ended}
    >
      <span slot="caveat">The server’s clock decides the exact moment.</span>
    </pb-countdown>`,
};

export default meta;
type Story = StoryObj<Args>;

const countdown = (canvas: HTMLElement): HTMLElementTagNameMap['pb-countdown'] => {
  const found = canvas.querySelector('pb-countdown');
  if (!found) throw new Error('no pb-countdown in the story');
  return found;
};
const shadow = (canvas: HTMLElement): ShadowRoot => {
  const found = countdown(canvas).shadowRoot;
  if (!found) throw new Error('no shadow root');
  return found;
};
const text = (canvas: HTMLElement, selector: string): string =>
  shadow(canvas).querySelector(selector)?.textContent.trim() ?? '';
const timer = (canvas: HTMLElement): HTMLElement => {
  const found = shadow(canvas).querySelector<HTMLElement>('[role="timer"]');
  if (!found) throw new Error('no timer');
  return found;
};

export const CountingToAnEnd: Story = {
  play: async ({ canvasElement }) => {
    await expect(text(canvasElement, '.time')).toBe('4m 12s');
    await expect(text(canvasElement, '.caption')).toBe('Ends in');
    // The accessible name is coarse, so it does not change every second.
    await expect(timer(canvasElement).getAttribute('aria-label')).toBe('Ends in about 4 minutes');
    // The bar is a picture of the same thing: nothing in it is read.
    await expect(shadow(canvasElement).querySelector('.bar')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
  },
};
export const CountingToAStart: Story = {
  args: { mode: 'starts', target: NOW + sec(3 * 3600 + 5 * 60), from: null },
  play: async ({ canvasElement }) => {
    await expect(text(canvasElement, '.caption')).toBe('Starts in');
    await expect(text(canvasElement, '.time')).toBe('3h 5m');
    await expect(shadow(canvasElement).querySelector('.bar')).toBeNull();
  },
};
export const UnderAMinute: Story = {
  args: { target: NOW + sec(48), from: NOW - sec(852) },
  play: async ({ canvasElement }) => {
    // Tone is never the only sign: the words change and a mark appears.
    await expect(text(canvasElement, '.caption')).toBe('Ending soon');
    await expect(shadow(canvasElement).querySelector('.caption svg')).not.toBeNull();
    await expect(text(canvasElement, '.time')).toBe('48s');
  },
};
export const PastTheTargetNotClosed: Story = {
  args: { target: NOW - sec(2) },
  play: async ({ canvasElement }) => {
    await expect(text(canvasElement, '.time')).toBe('Ending now\u2026');
  },
};
export const Ended: Story = {
  args: { ended: true },
  play: async ({ canvasElement }) => {
    await expect(text(canvasElement, '.time')).toBe('Ended');
    await expect(shadow(canvasElement).querySelector('.bar')).toBeNull();
  },
};
/** "Not known" is never drawn as zero. */
export const NotKnown: Story = {
  args: { target: null },
  play: async ({ canvasElement }) => {
    await expect(text(canvasElement, '.time')).toBe('\u2013');
    await expect(text(canvasElement, '.caption')).toBe('Not known');
    await expect(canvasElement.textContent).not.toMatch(/\b0s\b/);
  },
};
export const InvalidTargetIsNotKnown: Story = {
  args: { target: 'soon' },
  play: async ({ canvasElement }) => {
    await expect(text(canvasElement, '.caption')).toBe('Not known');
  },
};
export const Connecting: Story = {
  args: { state: 'connecting' },
  play: async ({ canvasElement }) => {
    await expect(text(canvasElement, '.note')).toBe('Connecting\u2026');
  },
};
export const Reconnecting: Story = {
  args: { state: 'reconnecting' },
  play: async ({ canvasElement }) => {
    await expect(text(canvasElement, '.note')).toBe('Time may be off: reconnecting');
    await expect(timer(canvasElement).getAttribute('aria-label')).toContain('reconnecting');
  },
};
export const Offline: Story = {
  args: { state: 'offline' },
  play: async ({ canvasElement }) => {
    await expect(text(canvasElement, '.note')).toBe('Time may be off: offline');
  },
};
export const LongDuration: Story = {
  args: { target: NOW + sec(26 * 3600 + 14 * 60), from: NOW - sec(3600) },
  play: async ({ canvasElement }) => {
    await expect(text(canvasElement, '.time')).toBe('26h 14m');
  },
};

/** Five minutes, one minute and ten seconds are said once each, and nothing else is. */
export const MilestonesAreSaidOnce: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<pb-announcer></pb-announcer>
      <pb-countdown .target=${NOW + sec(125)} .now=${NOW}></pb-countdown>`,
  play: async ({ canvasElement }) => {
    const announcer = canvasElement.querySelector('pb-announcer');
    if (!announcer) throw new Error('no announcer');
    const said: string[] = [];
    announcer.announce = (message: string) => {
      said.push(message);
      return Promise.resolve();
    };
    const element = countdown(canvasElement);
    await element.updateComplete;
    // Two minutes of ticks, a second at a time: 120 looks, and only two things are said.
    for (let s = 1; s <= 125; s++) {
      element.now = NOW + sec(s);
      await element.updateComplete;
    }
    await expect(said).toEqual(['1 minute left', '10 seconds left']);
    // Going back in time and forward again does not say them twice.
    element.now = NOW;
    await element.updateComplete;
    for (let s = 1; s <= 125; s++) {
      element.now = NOW + sec(s);
      await element.updateComplete;
    }
    await expect(said).toEqual(['1 minute left', '10 seconds left']);
  },
};

/** A jump of a minute (a sleeping laptop, a hidden tab) says nothing: the news would be old. */
export const AJumpSaysNothing: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<pb-announcer></pb-announcer>
      <pb-countdown .target=${NOW + sec(400)} .now=${NOW}></pb-countdown>`,
  play: async ({ canvasElement }) => {
    const announcer = canvasElement.querySelector('pb-announcer');
    if (!announcer) throw new Error('no announcer');
    const said: string[] = [];
    announcer.announce = (message: string) => {
      said.push(message);
      return Promise.resolve();
    };
    const element = countdown(canvasElement);
    await element.updateComplete;
    element.now = NOW + sec(380);
    await element.updateComplete;
    await expect(said).toEqual([]);
  },
};

/** The timer is not a live region, so the second-by-second text is never read out. */
export const TheTickIsSilent: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await expect(timer(canvasElement).closest('[aria-live]')).toBeNull();
    await expect(timer(canvasElement).getAttribute('role')).toBe('timer');
    const before = timer(canvasElement).getAttribute('aria-label');
    countdown(canvasElement).now = NOW + sec(20);
    await countdown(canvasElement).updateComplete;
    await waitFor(() => expect(text(canvasElement, '.time')).toBe('3m 52s'));
    await expect(timer(canvasElement).getAttribute('aria-label')).toBe(before);
  },
};

export const MilestonesSpokenWithoutAnAnnouncer: Story = {
  tags: ['no-visual'],
  args: { target: NOW + sec(61), from: null },
  play: async ({ canvasElement }) => {
    const element = countdown(canvasElement);
    await element.updateComplete;
    element.now = NOW + sec(1);
    await element.updateComplete;
    await waitFor(() =>
      expect(shadow(canvasElement).querySelector('.spoken')?.textContent.trim()).toBe(
        '1 minute left',
      ),
    );
  },
};

export const NoMilestonesWhenTurnedOff: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<pb-countdown announce-at="" .target=${NOW + sec(61)} .now=${NOW}></pb-countdown>`,
  play: async ({ canvasElement }) => {
    const element = countdown(canvasElement);
    await element.updateComplete;
    element.now = NOW + sec(1);
    await element.updateComplete;
    await expect(shadow(canvasElement).querySelector('.spoken')?.textContent.trim()).toBe('');
  },
};
