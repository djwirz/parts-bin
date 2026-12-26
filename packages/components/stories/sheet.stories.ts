import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, type TemplateResult } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import '../src/sheet/index.ts';
import '../src/button/index.ts';
import '../src/field/index.ts';
import '../src/switch/index.ts';
import '../src/confirm-button/index.ts';

interface Args {
  placement: string;
  open: boolean;
  headingLevel: number;
  hideClose?: boolean;
}

const players = (count: number): TemplateResult =>
  html`<ul style="margin:0;padding:0;list-style:none;display:grid;gap:12px">
    ${Array.from(
      { length: count },
      (_, i) =>
        html`<li style="display:flex;justify-content:space-between">
          <span>Player ${i + 1}</span><span>Seat ${(i % 8) + 1}</span>
        </li>`,
    )}
  </ul>`;

// The app's own control: it closes the sheet by setting `open`, as an app would.
const footer = html`<pb-button
  slot="footer"
  style="width:100%"
  @click=${(event: Event) => {
    const host = (event.currentTarget as HTMLElement).closest('pb-sheet');
    if (host) host.open = false;
  }}
  >Back to the table</pb-button
>`;

/**
 * A page with something to open the sheet and something behind it. `min-height` gives the frame a
 * size, because an open sheet is drawn over the viewport, not inside the frame.
 */
const page = (
  { placement, open, headingLevel, hideClose }: Args,
  body: TemplateResult,
  withFooter = true,
  refuseClose = false,
): TemplateResult =>
  html`<div style="min-height:520px">
    <pb-button id="opener" variant="secondary">Players</pb-button>
    <pb-button id="behind" variant="quiet">Something behind</pb-button>
    <pb-sheet
      label="Players"
      placement=${placement}
      heading-level=${headingLevel}
      ?open=${open}
      ?hide-close=${hideClose === true}
      @pb-close=${(event: Event) => {
        // The app's side of the contract: it closes the sheet when it has not stopped it.
        if (refuseClose) event.preventDefault();
        else if (!event.defaultPrevented)
          (event.currentTarget as HTMLElementTagNameMap['pb-sheet']).open = false;
      }}
      >${body}${withFooter ? footer : ''}</pb-sheet
    >
  </div>`;

const meta: Meta<Args> = {
  title: 'Components/Sheet',
  component: 'pb-sheet',
  tags: ['status:prototype'],
  args: { placement: 'bottom', open: true, headingLevel: 2 },
  argTypes: {
    placement: {
      control: 'select',
      options: ['auto', 'bottom', 'side', 'center', 'top', 'orientation'],
    },
  },
  render: (args) => page(args, players(5)),
};

export default meta;
type Story = StoryObj<Args>;

const sheet = (canvas: HTMLElement): HTMLElementTagNameMap['pb-sheet'] => {
  const found = canvas.querySelector('pb-sheet');
  if (!found) throw new Error('no pb-sheet in the story');
  return found;
};
const part = (canvas: HTMLElement, selector: string): HTMLElement => {
  const found = sheet(canvas).shadowRoot?.querySelector<HTMLElement>(selector);
  if (!found) throw new Error(`no ${selector} in the sheet`);
  return found;
};
const dialogOf = (canvas: HTMLElement): HTMLDialogElement => {
  const found = sheet(canvas).shadowRoot?.querySelector('dialog');
  if (!found) throw new Error('no dialog in the sheet');
  return found;
};
const opener = (canvas: HTMLElement): HTMLElement => {
  const found = canvas.querySelector<HTMLElement>('#opener');
  if (!found) throw new Error('no opener');
  return found;
};
/** The real button inside a pb-button. */
const pressable = (host: Element): HTMLButtonElement => {
  const found = host.shadowRoot?.querySelector('button');
  if (!found) throw new Error('no inner button');
  return found;
};
const deepActive = (): Element | null => {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
};
const listen = (canvas: HTMLElement) => {
  const opened = fn();
  const closed = fn();
  sheet(canvas).addEventListener('pb-open', opened);
  sheet(canvas).addEventListener('pb-close', (event) => {
    closed((event as CustomEvent<{ reason: string }>).detail.reason);
  });
  return { opened, closed };
};
const openIt = async (canvas: HTMLElement): Promise<void> => {
  await userEvent.click(pressable(opener(canvas)));
  sheet(canvas).open = true;
  await waitFor(() => expect(dialogOf(canvas).open).toBe(true));
};
/** Waits for the sheet's slide to finish, so positions can be measured. */
const settled = async (canvas: HTMLElement): Promise<void> => {
  await Promise.all(
    part(canvas, 'dialog')
      .getAnimations()
      .map((a) => a.finished),
  );
};
const closed: Args = { placement: 'bottom', open: false, headingLevel: 2 };

// The pictures: an open sheet is set by the `open` attribute, so it is the same every time.
export const Closed: Story = { args: { open: false } };
export const OpenBottom: Story = {};
export const OpenSide: Story = { args: { placement: 'side' } };
export const OpenCenter: Story = { args: { placement: 'center' } };
export const OpenTop: Story = {
  args: { placement: 'top' },
  render: (args) => page(args, html`<pb-field label="Name" value="AV"></pb-field>`, true),
};
export const HiddenClose: Story = { args: { placement: 'center', hideClose: true } };
// A sheet the app will not let go: no close button, and the app refuses every `pb-close`.
export const CannotBeDismissed: Story = {
  args: { placement: 'center', hideClose: true },
  render: (args) => page(args, players(3), true, true),
};
export const ShortBody: Story = {
  render: (args) => page(args, html`<p style="margin:0">Nobody else is here yet.</p>`),
};
export const LongBody: Story = { render: (args) => page(args, players(40)) };
export const WithoutFooter: Story = { render: (args) => page(args, players(5), false) };
export const RulesWithNothingToFocus: Story = {
  render: (args) =>
    page(
      args,
      html`<p style="margin:0 0 12px">Roll two dice. A 7 or 11 on the come-out wins.</p>
        <p style="margin:0">A 2, 3 or 12 loses. Any other number becomes the point.</p>`,
    ),
  play: async ({ canvasElement }) => {
    // There is nothing to focus in the body, so focus goes to the title.
    await expect(sheet(canvasElement).shadowRoot?.activeElement).toBe(
      part(canvasElement, '.title'),
    );
  },
};
export const WithControls: Story = {
  render: (args) =>
    page(
      args,
      html`<div style="display:grid;gap:16px">
        <pb-field label="Your name" value="Ana"></pb-field>
        <pb-switch
          >Pedantic mode<span slot="description"
            >Place 2, 3, 11, 12 from 5, with the 1 chip</span
          ></pb-switch
        >
      </div>`,
    ),
};

// A confirm button in the sheet: Escape on the armed button only disarms it (visual/sheet.spec.ts
// presses the real keys). No stable picture, so no visual baseline.
export const WithConfirmButton: Story = {
  tags: ['no-visual'],
  render: (args) =>
    page(
      args,
      html`<pb-confirm-button id="leave" variant="secondary" confirm-label="Tap again to leave"
        >Leave table</pb-confirm-button
      >`,
    ),
};

// Behaviour stories drive the sheet, so they have no stable picture to compare.

export const OpensFromTheApp: Story = {
  tags: ['no-visual'],
  args: closed,
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await expect(dialogOf(canvasElement).open).toBe(false);
    await openIt(canvasElement);
    await expect(seen.opened).toHaveBeenCalledTimes(1);
    await expect(dialogOf(canvasElement).matches(':modal')).toBe(true);
  },
};

export const ClosesByTheCloseButton: Story = {
  tags: ['no-visual'],
  args: closed,
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await openIt(canvasElement);
    await userEvent.click(part(canvasElement, '.close'));
    await expect(seen.closed).toHaveBeenCalledWith('button');
    await expect(sheet(canvasElement).open).toBe(false);
    await expect(dialogOf(canvasElement).open).toBe(false);
  },
};

export const ClosesByTheFooterButton: Story = {
  tags: ['no-visual'],
  args: closed,
  play: async ({ canvasElement }) => {
    await openIt(canvasElement);
    const seen = listen(canvasElement);
    const back = canvasElement.querySelector('pb-button[slot="footer"]');
    if (!back) throw new Error('no footer button');
    await userEvent.click(pressable(back));
    await waitFor(() => expect(seen.closed).toHaveBeenCalledWith('app'));
    await expect(dialogOf(canvasElement).open).toBe(false);
  },
};

export const ClosesByEscape: Story = {
  tags: ['no-visual'],
  args: closed,
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await openIt(canvasElement);
    // The browser's own Escape sends `cancel` to the dialog; a real key press is in visual/sheet.spec.ts.
    dialogOf(canvasElement).dispatchEvent(new Event('cancel', { cancelable: true }));
    await expect(seen.closed).toHaveBeenCalledWith('escape');
    await expect(sheet(canvasElement).open).toBe(false);
  },
};

export const ClosesByTheBackdrop: Story = {
  tags: ['no-visual'],
  args: closed,
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await openIt(canvasElement);
    const dialog = dialogOf(canvasElement);
    // A press inside the panel is not a backdrop press.
    await userEvent.click(part(canvasElement, '.body'));
    await expect(sheet(canvasElement).open).toBe(true);
    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: dialog },
      { keys: '[/MouseLeft]', target: dialog },
    ]);
    await expect(seen.closed).toHaveBeenCalledWith('backdrop');
    await expect(sheet(canvasElement).open).toBe(false);
  },
};

export const DragFromInsideToBackdropDoesNotClose: Story = {
  tags: ['no-visual'],
  args: closed,
  play: async ({ canvasElement }) => {
    await openIt(canvasElement);
    const dialog = dialogOf(canvasElement);
    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: part(canvasElement, '.body') },
      { keys: '[/MouseLeft]', target: dialog },
    ]);
    await expect(sheet(canvasElement).open).toBe(true);
  },
};

export const TheAppCanStopTheClose: Story = {
  tags: ['no-visual'],
  args: closed,
  render: (args) => page(args, players(5), true, true),
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await openIt(canvasElement);
    await userEvent.click(part(canvasElement, '.close'));
    dialogOf(canvasElement).dispatchEvent(new Event('cancel', { cancelable: true }));
    await expect(seen.closed.mock.calls).toEqual([['button'], ['escape']]);
    await expect(sheet(canvasElement).open).toBe(true);
    await expect(dialogOf(canvasElement).open).toBe(true);
  },
};

export const FocusGoesToTheFirstControlInTheBody: Story = {
  tags: ['no-visual'],
  args: closed,
  render: (args) =>
    page(args, html`<pb-field label="Your name" value="Ana"></pb-field>${players(3)}`),
  play: async ({ canvasElement }) => {
    await openIt(canvasElement);
    const field = canvasElement.querySelector('pb-field');
    // Not the close button, which comes first in the markup: the first control of the body.
    await expect(deepActive()).toBe(field?.shadowRoot?.querySelector('input'));
  },
};

export const FocusGoesToTheTitleWhenThereIsNoControl: Story = {
  tags: ['no-visual'],
  args: closed,
  render: (args) => page(args, html`<p style="margin:0">Roll two dice.</p>`, false),
  play: async ({ canvasElement }) => {
    await openIt(canvasElement);
    await expect(deepActive()).toBe(part(canvasElement, '.title'));
  },
};

export const FocusReturnsToTheOpener: Story = {
  tags: ['no-visual'],
  args: closed,
  play: async ({ canvasElement }) => {
    const button = pressable(opener(canvasElement));
    button.focus();
    sheet(canvasElement).open = true;
    await waitFor(() => expect(dialogOf(canvasElement).open).toBe(true));
    await expect(deepActive()).not.toBe(button);
    await userEvent.click(part(canvasElement, '.close'));
    await waitFor(() => expect(deepActive()).toBe(button));
  },
};

export const ThePageBehindIsInert: Story = {
  tags: ['no-visual'],
  args: closed,
  play: async ({ canvasElement }) => {
    await openIt(canvasElement);
    const behind = canvasElement.querySelector<HTMLElement>('#behind');
    if (!behind) throw new Error('no element behind');
    behind.focus();
    await expect(behind.matches(':focus-within')).toBe(false);
    // Focus is still where the sheet put it: asking for the page behind did nothing.
    await expect(sheet(canvasElement).shadowRoot?.contains(deepActive())).toBe(true);
  },
};

export const ThePageDoesNotScrollWhileOpen: Story = {
  tags: ['no-visual'],
  args: closed,
  play: async ({ canvasElement }) => {
    const before = document.documentElement.style.overflow;
    await openIt(canvasElement);
    await expect(document.documentElement.style.overflow).toBe('hidden');
    await userEvent.click(part(canvasElement, '.close'));
    await waitFor(() => expect(document.documentElement.style.overflow).toBe(before));
  },
};

export const OnlyTheBodyScrolls: Story = {
  tags: ['no-visual'],
  render: (args) => page(args, players(40)),
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const body = part(canvasElement, '.body');
    const foot = part(canvasElement, 'footer');
    const dialog = dialogOf(canvasElement);
    await expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    const before = foot.getBoundingClientRect().top;
    body.scrollTop = 9999;
    await expect(foot.getBoundingClientRect().top).toBe(before);
    await expect(dialog.scrollTop).toBe(0);
    // The footer is inside the panel and in view.
    await expect(foot.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight);
    await expect(getComputedStyle(body).overscrollBehaviorY).toBe('contain');
  },
};

export const ABodyThatScrollsWithNoControlsCanBeFocused: Story = {
  tags: ['no-visual'],
  render: (args) => page(args, html`<div>${players(60)}</div>`),
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(part(canvasElement, '.body').getAttribute('tabindex')).toBe('0'));
  },
};

export const ABodyWithControlsNeedsNoExtraTabStop: Story = {
  tags: ['no-visual'],
  render: (args) => page(args, html`<pb-field label="Name"></pb-field>${players(60)}`),
  play: async ({ canvasElement }) => {
    await expect(part(canvasElement, '.body').hasAttribute('tabindex')).toBe(false);
  },
};

export const IsADialogNamedByItsLabel: Story = {
  tags: ['no-visual'],
  args: { headingLevel: 3 },
  play: async ({ canvasElement }) => {
    const dialog = dialogOf(canvasElement);
    const title = part(canvasElement, '.title');
    await expect(dialog.tagName).toBe('DIALOG');
    await expect(dialog.getAttribute('aria-modal')).toBe('true');
    await expect(dialog.getAttribute('aria-labelledby')).toBe('title');
    await expect(title.textContent.trim()).toBe('Players');
    await expect(title.getAttribute('role')).toBe('heading');
    await expect(title.getAttribute('aria-level')).toBe('3');
  },
};

export const CloseButtonIsALargeTarget: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const box = part(canvasElement, '.close').getBoundingClientRect();
    await expect(box.width).toBeGreaterThanOrEqual(44);
    await expect(box.height).toBeGreaterThanOrEqual(44);
  },
};

export const AutoIsBottomOnAPhoneAndSideWhenWide: Story = {
  tags: ['no-visual'],
  args: { placement: 'auto' },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const box = dialogOf(canvasElement).getBoundingClientRect();
    // Storybook's test viewport is wide, so `auto` is the side panel; `bottom` and `side` are
    // forced by the attribute in the stories above.
    if (window.innerWidth >= 640) {
      await expect(box.right).toBeCloseTo(window.innerWidth, 0);
      await expect(box.height).toBeCloseTo(window.innerHeight, 0);
    } else {
      await expect(box.bottom).toBeCloseTo(window.innerHeight, 0);
      await expect(box.width).toBeCloseTo(window.innerWidth, 0);
    }
  },
};

export const CenterIsInTheMiddle: Story = {
  tags: ['no-visual'],
  args: { placement: 'center' },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const box = dialogOf(canvasElement).getBoundingClientRect();
    await expect(box.left + box.width / 2).toBeCloseTo(window.innerWidth / 2, 0);
    await expect(box.top + box.height / 2).toBeCloseTo(window.innerHeight / 2, 0);
    await expect(box.width).toBeLessThanOrEqual(560);
  },
};

export const TopIsAgainstTheTopEdge: Story = {
  tags: ['no-visual'],
  args: { placement: 'top' },
  play: async ({ canvasElement }) => {
    await settled(canvasElement);
    const box = dialogOf(canvasElement).getBoundingClientRect();
    await expect(box.bottom).toBeLessThanOrEqual(window.innerHeight / 2 + 1);
    await expect(box.top).toBeLessThanOrEqual(16);
  },
};

export const HideCloseLeavesOutTheButton: Story = {
  tags: ['no-visual'],
  args: { hideClose: true },
  play: async ({ canvasElement }) => {
    await expect(sheet(canvasElement).shadowRoot?.querySelector('.close')).toBeNull();
    // The title is still there, and focus still lands in the sheet.
    await expect(part(canvasElement, '.title').textContent.trim()).toBe('Players');
  },
};

export const ASheetThatCannotBeDismissedStaysOpen: Story = {
  tags: ['no-visual'],
  args: closed,
  render: (args) => page({ ...args, hideClose: true }, players(3), true, true),
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await openIt(canvasElement);
    const dialog = dialogOf(canvasElement);
    // Escape twice, then a press on the backdrop: each asks the app, and each is refused.
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: dialog },
      { keys: '[/MouseLeft]', target: dialog },
    ]);
    await expect(seen.closed.mock.calls).toEqual([['escape'], ['escape'], ['backdrop']]);
    await expect(sheet(canvasElement).open).toBe(true);
    await expect(dialog.open).toBe(true);
  },
};
