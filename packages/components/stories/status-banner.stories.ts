import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import '../src/status-banner/index.ts';
import '../src/announcer/index.ts';

interface Args {
  status: string;
  slow: boolean;
  href: string;
  label: string;
}

const meta: Meta<Args> = {
  title: 'Components/Status banner',
  component: 'pb-status-banner',
  tags: ['status:prototype'],
  args: { status: 'connecting', slow: false, href: '', label: '' },
  argTypes: {
    status: {
      control: 'select',
      options: ['', 'connecting', 'elsewhere', 'outdated', 'full', 'left', 'missing'],
    },
  },
  render: ({ status, slow, href, label }) =>
    html`<pb-status-banner
      status=${status}
      href=${href}
      label=${label}
      ?slow=${slow}
    ></pb-status-banner>`,
};

export default meta;
type Story = StoryObj<Args>;

const banner = (canvas: HTMLElement): HTMLElementTagNameMap['pb-status-banner'] => {
  const found = canvas.querySelector('pb-status-banner');
  if (!found) throw new Error('no pb-status-banner in the story');
  return found;
};
const bar = (canvas: HTMLElement): Element | null =>
  banner(canvas).shadowRoot?.querySelector('.bar') ?? null;
const action = (canvas: HTMLElement): HTMLElement => {
  const root = banner(canvas).shadowRoot;
  const found =
    root?.querySelector<HTMLElement>('a.action') ??
    root?.querySelector('pb-button')?.shadowRoot?.querySelector('button');
  if (!found) throw new Error('no action');
  return found;
};

export const Connecting: Story = {};
export const ConnectingOnASleepingServer: Story = {
  args: { slow: true },
  play: async ({ canvasElement }) => {
    await expect(bar(canvasElement)?.textContent).toContain('sleeping server');
  },
};
export const Elsewhere: Story = { args: { status: 'elsewhere' } };
export const Outdated: Story = { args: { status: 'outdated' } };
export const Full: Story = { args: { status: 'full' } };
/** The way Crapless uses it: the action opens a new table, so it is a link. */
export const FullAsALink: Story = {
  args: { status: 'full', href: 'https://example.com/' },
  play: async ({ canvasElement }) => {
    const link = action(canvasElement);
    await expect(link.localName).toBe('a');
    await expect(link.getAttribute('href')).toBe('https://example.com/');
  },
};
export const Left: Story = { args: { status: 'left' } };
export const Missing: Story = { args: { status: 'missing' } };
export const AppWording: Story = { args: { status: 'outdated', label: 'A new version is out.' } };
export const UnknownStatusIsShownNotHidden: Story = {
  args: { status: 'melted' },
  play: async ({ canvasElement }) => {
    await expect(bar(canvasElement)?.textContent).toContain('Connection status not known');
  },
};
export const NoStatusDrawsNothing: Story = {
  args: { status: '' },
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await expect(bar(canvasElement)).toBeNull();
    await expect(banner(canvasElement).getBoundingClientRect().height).toBe(0);
  },
};

// Behaviour stories drive the banner, so they have no stable picture to compare.

export const TheActionFiresPbAction: Story = {
  tags: ['no-visual'],
  args: { status: 'left' },
  play: async ({ canvasElement }) => {
    const seen = fn();
    const clicked = fn();
    banner(canvasElement).addEventListener('pb-action', (event) => {
      seen((event as CustomEvent<{ status: string }>).detail.status);
    });
    banner(canvasElement).addEventListener('click', clicked);
    await userEvent.click(action(canvasElement));
    await expect(seen).toHaveBeenCalledTimes(1);
    await expect(seen).toHaveBeenCalledWith('left');
    await expect(clicked).not.toHaveBeenCalled();
  },
};

export const KeyboardActivatesTheAction: Story = {
  tags: ['no-visual'],
  args: { status: 'outdated' },
  play: async ({ canvasElement }) => {
    const seen = fn();
    banner(canvasElement).addEventListener('pb-action', seen);
    action(canvasElement).focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(seen).toHaveBeenCalledTimes(2);
  },
};

export const ConnectingHasNoAction: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await expect(banner(canvasElement).shadowRoot?.querySelector('pb-button')).toBeNull();
    await expect(banner(canvasElement).shadowRoot?.querySelector('a')).toBeNull();
  },
};

export const FocusDoesNotMoveOnAChange: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<input id="other" aria-label="elsewhere" />
      <pb-status-banner status="connecting"></pb-status-banner>`,
  play: async ({ canvasElement }) => {
    const other = canvasElement.querySelector('input');
    other?.focus();
    banner(canvasElement).status = 'outdated';
    await banner(canvasElement).updateComplete;
    await expect(document.activeElement).toBe(other);
    // The element has no live-region role of its own: the announcer speaks.
    await expect(banner(canvasElement).getAttribute('role')).toBeNull();
    await expect(
      banner(canvasElement).shadowRoot?.querySelector('.bar')?.getAttribute('role'),
    ).toBeNull();
  },
};

export const AChangeIsAnnouncedOnce: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<pb-announcer clear-after="2000"></pb-announcer>
      <pb-status-banner status="connecting"></pb-status-banner>`,
  play: async ({ canvasElement }) => {
    const region = canvasElement
      .querySelector('pb-announcer')
      ?.shadowRoot?.querySelector('[data-kind="polite"]');
    if (!region) throw new Error('no announcer region');
    await waitFor(() => expect(region.textContent).toBe('Connecting…'));
    banner(canvasElement).status = 'full';
    await waitFor(() => expect(region.textContent).toBe('That table is full.'));
    // Its own live region stays silent when the page has an announcer, so nothing is said twice.
    await expect(
      banner(canvasElement).shadowRoot?.querySelector('.spoken')?.textContent.trim(),
    ).toBe('');
  },
};

export const AChangeIsSpokenWithoutAnAnnouncer: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    banner(canvasElement).status = 'missing';
    await waitFor(() =>
      expect(
        banner(canvasElement).shadowRoot?.querySelector('.spoken')?.textContent.trim(),
      ).toContain('No such table'),
    );
  },
};

export const GlyphIsHiddenAndWordsAreTheName: Story = {
  tags: ['no-visual'],
  args: { status: 'full' },
  play: async ({ canvasElement }) => {
    const svg = banner(canvasElement).shadowRoot?.querySelector('svg');
    await expect(svg?.getAttribute('aria-hidden')).toBe('true');
    await expect(bar(canvasElement)?.textContent).toContain('That table is full.');
  },
};

export const SixStatusesTogether: Story = {
  render: () =>
    html`<div style="display:flex;flex-direction:column;gap:8px">
      ${['connecting', 'elsewhere', 'outdated', 'full', 'left', 'missing'].map(
        (status) => html`<pb-status-banner status=${status}></pb-status-banner>`,
      )}
    </div>`,
};
