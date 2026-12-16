import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn } from 'storybook/test';
import '../src/announcer/index.ts';
import '../src/button/index.ts';
import type { PbAnnouncer } from '../src/announcer/index.ts';

// The announcer has no visual surface (it is for screen readers), so these stories are checked by
// interaction tests, and the `visible` attribute shows the message for the workshop.

const meta: Meta = {
  title: 'Components/Announcer',
  component: 'pb-announcer',
  tags: ['status:prototype', 'no-visual'],
  render: () => html`<pb-announcer visible clear-after="100"></pb-announcer>`,
};

export default meta;
type Story = StoryObj;

const announcer = (canvas: HTMLElement): PbAnnouncer => {
  const found = canvas.querySelector('pb-announcer');
  if (!found) throw new Error('no pb-announcer in the story');
  return found;
};
const region = (canvas: HTMLElement, kind: string): HTMLElement => {
  const found = announcer(canvas).shadowRoot?.querySelector<HTMLElement>(`[data-kind="${kind}"]`);
  if (!found) throw new Error(`no ${kind} region`);
  return found;
};
const frame = (): Promise<void> =>
  new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        resolve();
      });
    });
  });

/** Counts how many times a region's text was set, to tell "said once" from "said twice". */
const watch = (target: HTMLElement): { sets: () => number; stop: () => void } => {
  let sets = 0;
  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'childList' && target.textContent !== '') sets += 1;
    }
  });
  observer.observe(target, { childList: true });
  return {
    sets: () => sets,
    stop: () => {
      observer.disconnect();
    },
  };
};

export const Empty: Story = {
  play: async ({ canvasElement }) => {
    // The regions are in the page from the start, politely or assertively, with nothing in them.
    const polite = region(canvasElement, 'polite');
    await expect(polite.getAttribute('role')).toBe('status');
    await expect(polite.getAttribute('aria-live')).toBe('polite');
    await expect(polite.getAttribute('aria-atomic')).toBe('true');
    await expect(polite.textContent).toBe('');
    const assertive = region(canvasElement, 'assertive');
    await expect(assertive.getAttribute('role')).toBe('alert');
    await expect(assertive.getAttribute('aria-live')).toBe('assertive');
  },
};

export const SpeaksAMessageThenClearsIt: Story = {
  play: async ({ canvasElement }) => {
    const polite = region(canvasElement, 'polite');
    await announcer(canvasElement).announce('Bid placed: $42');
    await expect(polite.textContent).toBe('Bid placed: $42');
    // Cleared after the delay, so it does not linger.
    await new Promise((resolve) => setTimeout(resolve, 250));
    await expect(polite.textContent).toBe('');
  },
};

export const ARepeatIsSaidOnce: Story = {
  play: async ({ canvasElement }) => {
    const polite = region(canvasElement, 'polite');
    const seen = watch(polite);
    await announcer(canvasElement).announce('Price now $45');
    await announcer(canvasElement).announce('Price now $45');
    await frame();
    await expect(seen.sets()).toBe(1);
    seen.stop();
  },
};

export const AForcedRepeatIsSaidAgain: Story = {
  play: async ({ canvasElement }) => {
    const polite = region(canvasElement, 'polite');
    const seen = watch(polite);
    await announcer(canvasElement).announce('Price now $45');
    await announcer(canvasElement).announce('Price now $45', { force: true });
    await frame();
    await expect(seen.sets()).toBe(2);
    seen.stop();
  },
};

export const UrgentMessagesUseTheAssertiveRegion: Story = {
  play: async ({ canvasElement }) => {
    await announcer(canvasElement).announce('Connection lost', { assertive: true });
    await expect(region(canvasElement, 'assertive').textContent).toBe('Connection lost');
    await expect(region(canvasElement, 'polite').textContent).toBe('');
  },
};

export const VisibleShowsTheLastMessageOnly: Story = {
  play: async ({ canvasElement }) => {
    await announcer(canvasElement).announce('First');
    await announcer(canvasElement).announce('Second');
    await announcer(canvasElement).updateComplete;
    const shown = announcer(canvasElement).shadowRoot?.querySelector('.shown');
    await expect(shown?.textContent.trim()).toBe('Second');
    // The visible copy is for people; the live region is what is spoken, so it is not read twice.
    await expect(shown?.getAttribute('aria-hidden')).toBe('true');
  },
};

export const IsHiddenWithoutBeingRemoved: Story = {
  play: async ({ canvasElement }) => {
    const polite = region(canvasElement, 'polite');
    const style = getComputedStyle(polite);
    // `display: none` or `hidden` would stop it being announced.
    await expect(style.display).not.toBe('none');
    await expect(polite.hasAttribute('hidden')).toBe(false);
    const box = polite.getBoundingClientRect();
    await expect(box.width).toBeLessThanOrEqual(1);
    await expect(box.height).toBeLessThanOrEqual(1);
  },
};

export const TakesNoFocus: Story = {
  play: async ({ canvasElement }) => {
    const root = announcer(canvasElement).shadowRoot;
    const focusable = root?.querySelectorAll('a[href],button,input,select,textarea,[tabindex]');
    await expect(focusable?.length).toBe(0);
  },
};

export const BlankMessagesAreIgnored: Story = {
  play: async ({ canvasElement }) => {
    await announcer(canvasElement).announce('   ');
    await expect(region(canvasElement, 'polite').textContent).toBe('');
  },
};

export const AWarningIsLoggedForASecondAnnouncer: Story = {
  render: () => html`<pb-announcer></pb-announcer>`,
  play: async ({ canvasElement }) => {
    const warn = fn();
    const original = console.warn;
    console.warn = warn;
    const second = document.createElement('pb-announcer');
    canvasElement.append(second);
    console.warn = original;
    second.remove();
    await expect(warn).toHaveBeenCalledTimes(1);
  },
};

/** A playground for the workshop: send messages with `visible` on, and press again to repeat one. */
export const Playground: Story = {
  render: () =>
    html`<div style="display:flex;flex-direction:column;gap:16px;max-width:360px">
      <pb-announcer visible></pb-announcer>
      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <pb-button
          @click=${(event: Event) => {
            const root = (event.currentTarget as HTMLElement).getRootNode() as Document;
            void root.querySelector('pb-announcer')?.announce('Bid placed: $42');
          }}
          >Send</pb-button
        >
        <pb-button
          variant="secondary"
          @click=${(event: Event) => {
            const root = (event.currentTarget as HTMLElement).getRootNode() as Document;
            void root.querySelector('pb-announcer')?.announce('Bid placed: $42', { force: true });
          }}
          >Force a repeat</pb-button
        >
      </div>
    </div>`,
};
