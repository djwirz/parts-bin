import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import '../src/confirm-button/index.ts';
import '../src/announcer/index.ts';

interface Args {
  variant: string;
  label: string;
  confirmLabel: string;
  timeout: number;
  disabled: boolean;
  loading: boolean;
}

const meta: Meta<Args> = {
  title: 'Components/Confirm button',
  component: 'pb-confirm-button',
  tags: ['status:prototype'],
  args: {
    variant: 'primary',
    label: 'Leave',
    confirmLabel: 'Tap again to leave',
    timeout: 5000,
    disabled: false,
    loading: false,
  },
  argTypes: { variant: { control: 'select', options: ['primary', 'secondary', 'quiet'] } },
  render: ({ variant, label, confirmLabel, timeout, disabled, loading }) =>
    html`<pb-confirm-button
      variant=${variant}
      confirm-label=${confirmLabel}
      .timeout=${timeout}
      ?disabled=${disabled}
      ?loading=${loading}
      >${label}</pb-confirm-button
    >`,
};

export default meta;
type Story = StoryObj<Args>;

const confirmButton = (canvas: HTMLElement): HTMLElementTagNameMap['pb-confirm-button'] => {
  const found = canvas.querySelector('pb-confirm-button');
  if (!found) throw new Error('no pb-confirm-button in the story');
  return found;
};
/** The real button inside pb-button inside pb-confirm-button. */
const inner = (canvas: HTMLElement): HTMLButtonElement => {
  const found = confirmButton(canvas)
    .shadowRoot?.querySelector('pb-button')
    ?.shadowRoot?.querySelector('button');
  if (!found) throw new Error('no inner button');
  return found;
};
const listen = (canvas: HTMLElement) => {
  const arm = fn();
  const confirm = fn();
  const disarm = fn();
  const target = confirmButton(canvas);
  target.addEventListener('pb-arm', arm);
  target.addEventListener('pb-confirm', confirm);
  target.addEventListener('pb-disarm', (event) => {
    disarm((event as CustomEvent<{ reason: string }>).detail.reason);
  });
  return { arm, confirm, disarm };
};

export const Idle: Story = {};
export const IdleSecondary: Story = { args: { variant: 'secondary' } };
export const IdleQuiet: Story = { args: { variant: 'quiet' } };

// An armed button is drawn by pressing it. `timeout` 0 keeps it armed for the picture, and the
// press leaves focus on the button, so it is not disarmed by a blur.
const armed = (variant: string): Story => ({
  args: { variant, timeout: 0 },
  play: async ({ canvasElement }) => {
    await userEvent.click(inner(canvasElement));
    await expect(confirmButton(canvasElement).hasAttribute('armed')).toBe(true);
  },
});
export const Armed: Story = armed('primary');
export const ArmedSecondary: Story = armed('secondary');
export const ArmedQuiet: Story = armed('quiet');

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    await expect(inner(canvasElement).disabled).toBe(true);
  },
};

export const Loading: Story = {
  args: { loading: true },
  play: async ({ canvasElement }) => {
    await expect(inner(canvasElement).getAttribute('aria-busy')).toBe('true');
  },
};

/** The way it sits in Crapless's players sheet: next to other controls, at their size. */
export const InARow: Story = {
  render: () =>
    html`<div style="display:flex;gap:16px;align-items:center">
      <pb-button variant="secondary">Back to the table</pb-button>
      <pb-confirm-button variant="secondary" confirm-label="Tap again to leave"
        >Leave</pb-confirm-button
      >
    </div>`,
};

// Behaviour stories drive the button, so they have no stable picture to compare.

export const ArmThenConfirm: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(inner(canvasElement));
    await expect(seen.arm).toHaveBeenCalledTimes(1);
    await expect(seen.confirm).not.toHaveBeenCalled();
    await expect(
      confirmButton(canvasElement).shadowRoot?.querySelector('.armed-label')?.textContent,
    ).toContain('Tap again to leave');
    await userEvent.click(inner(canvasElement));
    await expect(seen.confirm).toHaveBeenCalledTimes(1);
    // Confirming resets it, and does not report a disarm.
    await expect(confirmButton(canvasElement).armed).toBe(false);
    await expect(seen.disarm).not.toHaveBeenCalled();
    // A third press starts again: one confirm needs two presses.
    await userEvent.click(inner(canvasElement));
    await expect(seen.confirm).toHaveBeenCalledTimes(1);
    await expect(seen.arm).toHaveBeenCalledTimes(2);
  },
};

export const ArmThenWait: Story = {
  tags: ['no-visual'],
  args: { timeout: 150 },
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(inner(canvasElement));
    await expect(confirmButton(canvasElement).armed).toBe(true);
    await waitFor(() => expect(seen.disarm).toHaveBeenCalledWith('timeout'));
    await expect(confirmButton(canvasElement).armed).toBe(false);
    await expect(seen.confirm).not.toHaveBeenCalled();
    // The time-out steals no focus.
    await expect(confirmButton(canvasElement).matches(':focus-within')).toBe(true);
  },
};

export const TimeoutZeroNeverDisarms: Story = {
  tags: ['no-visual'],
  args: { timeout: 0 },
  play: async ({ canvasElement }) => {
    await userEvent.click(inner(canvasElement));
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(confirmButton(canvasElement).armed).toBe(true);
  },
};

export const ArmThenBlur: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<div style="display:flex;gap:16px">
      <pb-confirm-button confirm-label="Tap again to leave">Leave</pb-confirm-button>
      <button id="elsewhere">Elsewhere</button>
    </div>`,
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(inner(canvasElement));
    await expect(confirmButton(canvasElement).armed).toBe(true);
    const elsewhere = canvasElement.querySelector<HTMLElement>('#elsewhere');
    if (!elsewhere) throw new Error('no other button');
    elsewhere.focus();
    await waitFor(() => expect(seen.disarm).toHaveBeenCalledWith('blur'));
    await expect(confirmButton(canvasElement).armed).toBe(false);
    await expect(seen.confirm).not.toHaveBeenCalled();
  },
};

export const ArmThenEscape: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    const outer = fn();
    canvasElement.addEventListener('keydown', outer);
    await userEvent.click(inner(canvasElement));
    await userEvent.keyboard('{Escape}');
    await expect(seen.disarm).toHaveBeenCalledWith('escape');
    await expect(seen.confirm).not.toHaveBeenCalled();
    // Focus stays on the button.
    await expect(confirmButton(canvasElement).matches(':focus-within')).toBe(true);
    // An armed button's Escape belongs to it; an idle one's goes on (to a sheet, say).
    await expect(outer).not.toHaveBeenCalled();
  },
};

export const EscapeWhenIdleGoesOn: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const outer = fn();
    canvasElement.addEventListener('keydown', outer);
    confirmButton(canvasElement).focus();
    await userEvent.keyboard('{Escape}');
    await expect(outer).toHaveBeenCalledTimes(1);
  },
};

export const KeyboardOnly: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    confirmButton(canvasElement).focus();
    await userEvent.keyboard('{Enter}');
    await expect(confirmButton(canvasElement).armed).toBe(true);
    await userEvent.keyboard(' ');
    await expect(seen.confirm).toHaveBeenCalledTimes(1);
  },
};

export const AnnouncesThroughTheAnnouncer: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<pb-announcer clear-after="2000"></pb-announcer>
      <pb-confirm-button confirm-label="Tap again to leave">Leave</pb-confirm-button>`,
  play: async ({ canvasElement }) => {
    const region = canvasElement
      .querySelector('pb-announcer')
      ?.shadowRoot?.querySelector('[data-kind="polite"]');
    if (!region) throw new Error('no announcer region');
    await userEvent.click(inner(canvasElement));
    await waitFor(() => expect(region.textContent).toBe('Tap again to leave'));
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(region.textContent).toBe('Cancelled'));
    // Its own live region stays silent when the page has an announcer, so nothing is said twice.
    const own = confirmButton(canvasElement).shadowRoot?.querySelector('.spoken');
    await expect(own?.textContent.trim()).toBe('');
  },
};

export const AnnouncesWithoutAnAnnouncer: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const own = confirmButton(canvasElement).shadowRoot?.querySelector('.spoken');
    if (!own) throw new Error('no live region');
    await expect(own.getAttribute('role')).toBe('status');
    await userEvent.click(inner(canvasElement));
    await waitFor(() => expect(own.textContent.trim()).toBe('Tap again to leave'));
  },
};

export const ClicksAreNotPassedOn: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const clicked = fn();
    confirmButton(canvasElement).addEventListener('click', clicked);
    await userEvent.click(inner(canvasElement));
    await userEvent.click(inner(canvasElement));
    await expect(clicked).not.toHaveBeenCalled();
  },
};

export const DisabledNeverArms: Story = {
  tags: ['no-visual'],
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(inner(canvasElement));
    await expect(seen.arm).not.toHaveBeenCalled();
    await expect(confirmButton(canvasElement).armed).toBe(false);
  },
};

export const LoadingNeverArms: Story = {
  tags: ['no-visual'],
  args: { loading: true },
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(inner(canvasElement));
    await expect(seen.arm).not.toHaveBeenCalled();
  },
};

export const DisarmsWhenItBecomesDisabled: Story = {
  tags: ['no-visual'],
  args: { timeout: 0 },
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(inner(canvasElement));
    const target = confirmButton(canvasElement);
    target.loading = true;
    await target.updateComplete;
    await expect(target.armed).toBe(false);
    await expect(seen.disarm).toHaveBeenCalledWith('disabled');
    await expect(seen.confirm).not.toHaveBeenCalled();
  },
};

export const ArmingKeepsTheWidth: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const target = confirmButton(canvasElement);
    const before = target.getBoundingClientRect();
    await userEvent.click(inner(canvasElement));
    const after = target.getBoundingClientRect();
    await expect(after.width).toBe(before.width);
    await expect(after.height).toBe(before.height);
  },
};

export const OnlyTheShownLabelIsNamed: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    // The hidden label is out of the accessibility tree: exactly one label is in it at a time.
    const labels = (): string[] =>
      [...(confirmButton(canvasElement).shadowRoot?.querySelectorAll('.stack > *') ?? [])]
        .filter((el) => getComputedStyle(el).visibility !== 'hidden')
        .map((el) => el.className);
    await expect(labels()).toEqual(['idle-label']);
    await userEvent.click(inner(canvasElement));
    await expect(labels()).toEqual(['armed-label']);
  },
};
