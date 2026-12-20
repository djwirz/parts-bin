import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import '../src/invite-link/index.ts';
import '../src/announcer/index.ts';

const LINK = 'https://crapless.example/#t=k7Qp2x';

interface Args {
  url: string;
  label: string;
}

const meta: Meta<Args> = {
  title: 'Components/Invite link',
  component: 'pb-invite-link',
  tags: ['status:prototype'],
  args: { url: LINK, label: 'Invite' },
  render: ({ url, label }) =>
    html`<pb-invite-link url=${url} title="Join my table" label=${label}></pb-invite-link>`,
};

export default meta;
type Story = StoryObj<Args>;

const invite = (canvas: HTMLElement): HTMLElementTagNameMap['pb-invite-link'] => {
  const found = canvas.querySelector('pb-invite-link');
  if (!found) throw new Error('no pb-invite-link in the story');
  return found;
};
const press = (canvas: HTMLElement): HTMLButtonElement => {
  const found = invite(canvas)
    .shadowRoot?.querySelector('pb-button')
    ?.shadowRoot?.querySelector('button');
  if (!found) throw new Error('no button');
  return found;
};
const box = (canvas: HTMLElement): HTMLInputElement | null =>
  invite(canvas).shadowRoot?.querySelector('input') ?? null;
const labelText = (canvas: HTMLElement): string =>
  invite(canvas).shadowRoot?.querySelector('label')?.textContent.trim() ?? '';
const listen = (canvas: HTMLElement) => {
  const seen = fn();
  invite(canvas).addEventListener('pb-invite', (event) => {
    seen((event as CustomEvent<{ method: string }>).detail.method);
  });
  return seen;
};

/** Replace what the browser offers for the length of one story, so each case is the same anywhere. */
const withBrowser = async (
  parts: { share?: unknown; writeText?: unknown },
  run: () => Promise<void>,
): Promise<void> => {
  const shareBefore = Object.getOwnPropertyDescriptor(navigator, 'share');
  const clipboardBefore = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  Object.defineProperty(navigator, 'share', { value: parts.share, configurable: true });
  Object.defineProperty(navigator, 'clipboard', {
    value: parts.writeText === undefined ? undefined : { writeText: parts.writeText },
    configurable: true,
  });
  try {
    await run();
  } finally {
    // Put back what was there (on the instance or, if nothing, the prototype's own).
    if (shareBefore) Object.defineProperty(navigator, 'share', shareBefore);
    else Reflect.deleteProperty(navigator, 'share');
    if (clipboardBefore) Object.defineProperty(navigator, 'clipboard', clipboardBefore);
    else Reflect.deleteProperty(navigator, 'clipboard');
  }
};

export const Idle: Story = {
  play: async ({ canvasElement }) => {
    await expect(box(canvasElement)).toBeNull();
  },
};

// The shown states are drawn by pressing with the browser's parts replaced, so they look the same
// on every machine.
const shown = (parts: { share?: unknown; writeText?: unknown }, method: string): Story => ({
  play: async ({ canvasElement }) => {
    await withBrowser(parts, async () => {
      await userEvent.click(press(canvasElement));
      await waitFor(() => expect(box(canvasElement)).not.toBeNull());
      await expect(box(canvasElement)?.value).toBe(LINK);
      await expect(labelText(canvasElement)).toBe(
        method === 'copy' ? 'Link copied' : 'Invite link',
      );
    });
  },
});
export const Copied: Story = shown({ writeText: fn().mockResolvedValue(undefined) }, 'copy');
export const Shared: Story = shown({ share: fn().mockResolvedValue(undefined) }, 'share');
export const Manual: Story = shown({}, 'manual');

export const NoLink: Story = {
  args: { url: '' },
  play: async ({ canvasElement }) => {
    await expect(press(canvasElement).disabled).toBe(true);
  },
};

// Behaviour stories drive the element, so they have no stable picture to compare.

export const SharesWhenTheBrowserCan: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const share = fn().mockResolvedValue(undefined);
    const writeText = fn().mockResolvedValue(undefined);
    await withBrowser({ share, writeText }, async () => {
      const seen = listen(canvasElement);
      await userEvent.click(press(canvasElement));
      await waitFor(() => expect(seen).toHaveBeenCalledTimes(1));
      await expect(seen).toHaveBeenCalledWith('share');
      await expect(share).toHaveBeenCalledWith({ title: 'Join my table', url: LINK });
      await expect(writeText).not.toHaveBeenCalled();
      // The link is shown whatever happened, and the label is not "copied".
      await expect(box(canvasElement)?.value).toBe(LINK);
      await expect(labelText(canvasElement)).toBe('Invite link');
    });
  },
};

export const CopiesWhenItCannotShare: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const writeText = fn().mockResolvedValue(undefined);
    await withBrowser({ writeText }, async () => {
      const seen = listen(canvasElement);
      await userEvent.click(press(canvasElement));
      await waitFor(() => expect(seen).toHaveBeenCalledWith('copy'));
      await expect(writeText).toHaveBeenCalledWith(LINK);
      await expect(labelText(canvasElement)).toBe('Link copied');
    });
  },
};

export const CancelledShareIsNotAnError: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const share = fn().mockRejectedValue(new DOMException('cancelled', 'AbortError'));
    const writeText = fn().mockResolvedValue(undefined);
    await withBrowser({ share, writeText }, async () => {
      const seen = listen(canvasElement);
      await userEvent.click(press(canvasElement));
      await waitFor(() => expect(seen).toHaveBeenCalledTimes(1));
      // Nothing is copied behind the person's back, and the link is there to use.
      await expect(writeText).not.toHaveBeenCalled();
      await expect(seen).toHaveBeenCalledWith('manual');
      await expect(box(canvasElement)?.value).toBe(LINK);
    });
  },
};

export const FailedShareFallsBackToTheClipboard: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const share = fn().mockRejectedValue(new DOMException('no', 'NotAllowedError'));
    const writeText = fn().mockResolvedValue(undefined);
    await withBrowser({ share, writeText }, async () => {
      const seen = listen(canvasElement);
      await userEvent.click(press(canvasElement));
      await waitFor(() => expect(seen).toHaveBeenCalledWith('copy'));
    });
  },
};

export const ClipboardDeniedShowsTheLink: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const writeText = fn().mockRejectedValue(new DOMException('no', 'NotAllowedError'));
    await withBrowser({ writeText }, async () => {
      const seen = listen(canvasElement);
      await userEvent.click(press(canvasElement));
      await waitFor(() => expect(seen).toHaveBeenCalledWith('manual'));
      await expect(box(canvasElement)?.value).toBe(LINK);
      await expect(labelText(canvasElement)).toBe('Invite link');
    });
  },
};

export const NeitherShareNorClipboard: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await withBrowser({}, async () => {
      const seen = listen(canvasElement);
      await userEvent.click(press(canvasElement));
      await waitFor(() => expect(seen).toHaveBeenCalledWith('manual'));
    });
  },
};

export const TheLinkSelectsOnFocus: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await withBrowser({}, async () => {
      await userEvent.click(press(canvasElement));
      await waitFor(() => expect(box(canvasElement)).not.toBeNull());
      const input = box(canvasElement);
      if (!input) throw new Error('no link box');
      // Showing the link does not move focus.
      await expect(input.matches(':focus')).toBe(false);
      await expect(input.readOnly).toBe(true);
      input.focus();
      await expect(input.selectionStart).toBe(0);
      await expect(input.selectionEnd).toBe(LINK.length);
    });
  },
};

export const KeyboardOnly: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const writeText = fn().mockResolvedValue(undefined);
    await withBrowser({ writeText }, async () => {
      const seen = listen(canvasElement);
      press(canvasElement).focus();
      await userEvent.keyboard('{Enter}');
      await waitFor(() => expect(seen).toHaveBeenCalledTimes(1));
    });
  },
};

export const CopiedIsAnnouncedOnceAndNeverTheLink: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<pb-announcer clear-after="2000"></pb-announcer>
      <pb-invite-link .url=${LINK}></pb-invite-link>`,
  play: async ({ canvasElement }) => {
    const region = canvasElement
      .querySelector('pb-announcer')
      ?.shadowRoot?.querySelector('[data-kind="polite"]');
    if (!region) throw new Error('no announcer region');
    await withBrowser({ writeText: fn().mockResolvedValue(undefined) }, async () => {
      await userEvent.click(press(canvasElement));
      await waitFor(() => expect(region.textContent).toBe('Link copied'));
      // The link is only ever the box's value.
      const element = invite(canvasElement);
      await expect(element.shadowRoot?.querySelector('.spoken')?.textContent.trim()).toBe('');
      await expect(element.outerHTML).not.toContain('k7Qp2x');
      await expect(region.textContent).not.toContain('k7Qp2x');
    });
  },
};

export const CopiedIsSpokenWithoutAnAnnouncer: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await withBrowser({ writeText: fn().mockResolvedValue(undefined) }, async () => {
      await userEvent.click(press(canvasElement));
      await waitFor(() =>
        expect(invite(canvasElement).shadowRoot?.querySelector('.spoken')?.textContent.trim()).toBe(
          'Link copied',
        ),
      );
    });
  },
};
