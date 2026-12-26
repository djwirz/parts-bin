import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import '../src/amount-stepper/index.ts';
import '../src/announcer/index.ts';

interface Args {
  value: number;
  step: number;
  min: number | null;
  max: number | null;
  removable: boolean;
  chips: number[];
  label: string;
  disabled: boolean;
  pending: boolean;
}

const meta: Meta<Args> = {
  title: 'Components/Amount stepper',
  component: 'pb-amount-stepper',
  tags: ['status:prototype'],
  args: {
    value: 24,
    step: 6,
    min: 6,
    max: 498,
    removable: true,
    chips: [],
    label: 'Bet on 6',
    disabled: false,
    pending: false,
  },
  render: (a) =>
    html`<pb-amount-stepper
      label=${a.label}
      .value=${a.value}
      .step=${a.step}
      .min=${a.min}
      .max=${a.max}
      .chips=${a.chips}
      ?removable=${a.removable}
      ?disabled=${a.disabled}
      ?pending=${a.pending}
    ></pb-amount-stepper>`,
};

export default meta;
type Story = StoryObj<Args>;

const stepper = (canvas: HTMLElement): HTMLElementTagNameMap['pb-amount-stepper'] => {
  const found = canvas.querySelector('pb-amount-stepper');
  if (!found) throw new Error('no pb-amount-stepper in the story');
  return found;
};
const root = (canvas: HTMLElement): ShadowRoot => {
  const found = stepper(canvas).shadowRoot;
  if (!found) throw new Error('no shadow root');
  return found;
};
const button = (canvas: HTMLElement, name: string): HTMLButtonElement => {
  const found = root(canvas).querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`);
  if (!found) throw new Error(`no button "${name}"`);
  return found;
};
const number = (canvas: HTMLElement): HTMLElement => {
  const found = root(canvas).querySelector<HTMLElement>('[role="spinbutton"]');
  if (!found) throw new Error('no spinbutton');
  return found;
};
const reason = (canvas: HTMLElement, name: string): string => {
  const id = button(canvas, name).getAttribute('aria-describedby');
  return (id === null ? '' : (root(canvas).getElementById(id)?.textContent ?? '')).trim();
};
const listen = (canvas: HTMLElement) => {
  const seen = fn();
  stepper(canvas).addEventListener('change', (event) => {
    seen((event as CustomEvent<{ value: number; delta: number }>).detail);
  });
  return seen;
};

export const WithinLimits: Story = {
  play: async ({ canvasElement }) => {
    await expect(number(canvasElement).getAttribute('aria-valuenow')).toBe('24');
    await expect(number(canvasElement).getAttribute('aria-valuemin')).toBe('6');
    await expect(number(canvasElement).getAttribute('aria-valuemax')).toBe('498');
    await expect(button(canvasElement, 'Raise by 6').getAttribute('aria-disabled')).toBe('false');
  },
};
export const AtTheMinimum: Story = {
  args: { value: 6, removable: false },
  play: async ({ canvasElement }) => {
    await expect(button(canvasElement, 'Lower by 6').getAttribute('aria-disabled')).toBe('true');
    await expect(reason(canvasElement, 'Lower by 6')).toBe('At the limit of 6');
  },
};
export const AtTheMaximum: Story = {
  args: { value: 498 },
  play: async ({ canvasElement }) => {
    await expect(button(canvasElement, 'Raise by 6').getAttribute('aria-disabled')).toBe('true');
    await expect(reason(canvasElement, 'Raise by 6')).toBe('At the limit of 498');
  },
};
export const ZeroAndRemovable: Story = {
  args: { value: 0, removable: true },
  play: async ({ canvasElement }) => {
    await expect(button(canvasElement, 'Lower by 6').getAttribute('aria-disabled')).toBe('true');
    await expect(reason(canvasElement, 'Lower by 6')).toBe('Nothing to take down');
  },
};
export const ZeroAndNotRemovable: Story = { args: { value: 0, removable: false } };
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    await expect(reason(canvasElement, 'Raise by 6')).toBe('Not available now');
  },
};
export const Pending: Story = {
  args: { pending: true },
  play: async ({ canvasElement }) => {
    await expect(root(canvasElement).querySelector('.stepper')?.getAttribute('aria-busy')).toBe(
      'true',
    );
    await expect(reason(canvasElement, 'Raise by 6')).toBe('Waiting for the table');
  },
};
export const ChangesClosed: Story = {
  args: { value: 0, min: null, max: null },
  play: async ({ canvasElement }) => {
    await expect(reason(canvasElement, 'Raise by 6')).toBe('Not available now');
  },
};
export const WithChips: Story = {
  args: { value: 24, step: 1, min: 1, max: 500, chips: [1, 5, 25], removable: false, label: 'Bid' },
  play: async ({ canvasElement }) => {
    await expect(button(canvasElement, 'Raise by 25')).toBeTruthy();
    await expect(button(canvasElement, 'Lower by 5')).toBeTruthy();
    // 24 − 25 would go under the minimum: a not removable amount stops at 1, not 0.
    await expect(button(canvasElement, 'Lower by 25').getAttribute('aria-disabled')).toBe('false');
  },
};
export const WithChipsRemovable: Story = {
  args: { value: 24, step: 1, min: 1, max: 500, chips: [1, 5, 25], removable: true, label: 'Bid' },
  play: async ({ canvasElement }) => {
    await expect(button(canvasElement, 'Lower by 25').getAttribute('aria-disabled')).toBe('false');
  },
};
export const AppFormattedValue: Story = {
  render: () =>
    html`<pb-amount-stepper
      label="Bid"
      display="$24"
      .value=${24}
      .step=${1}
      .min=${1}
      .max=${500}
    ></pb-amount-stepper>`,
  play: async ({ canvasElement }) => {
    await expect(number(canvasElement).textContent.trim()).toBe('$24');
    await expect(number(canvasElement).getAttribute('aria-valuetext')).toBe('$24');
  },
};

const shotClock = (value: number, text: string) =>
  html`<pb-amount-stepper
    label="Shot clock"
    display=${text}
    display-min="30 s"
    display-max="5 min"
    .value=${value}
    .step=${15}
    .min=${30}
    .max=${300}
  ></pb-amount-stepper>`;

// Behaviour stories drive the stepper, so they have no stable picture to compare.

export const APressAsksAndTheAppAnswers: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(button(canvasElement, 'Raise by 6'));
    await expect(seen).toHaveBeenCalledWith({ value: 30, delta: 6 });
    // The element never changes its own number: the app decides.
    await expect(stepper(canvasElement).value).toBe(24);
    stepper(canvasElement).value = 30;
    await waitFor(() => expect(number(canvasElement).textContent.trim()).toBe('30'));
  },
};

export const ARefusalLeavesTheNumberWhereItWas: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(button(canvasElement, 'Lower by 6'));
    await expect(seen).toHaveBeenCalledWith({ value: 18, delta: -6 });
    // The app says no and does nothing.
    await expect(number(canvasElement).textContent.trim()).toBe('24');
  },
};

export const ABlockedButtonDoesNothing: Story = {
  tags: ['no-visual'],
  args: { value: 498 },
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(button(canvasElement, 'Raise by 6'));
    await expect(seen).not.toHaveBeenCalled();
  },
};

/** The review question: a blocked button stays focusable, so its reason can be heard. */
export const BlockedButtonsStayFocusable: Story = {
  tags: ['no-visual'],
  args: { value: 498 },
  play: async ({ canvasElement }) => {
    const blocked = button(canvasElement, 'Raise by 6');
    await expect(blocked.disabled).toBe(false);
    await expect(blocked.tabIndex).toBe(0);
    blocked.focus();
    await expect(root(canvasElement).activeElement).toBe(blocked);
    await expect(reason(canvasElement, 'Raise by 6')).toBe('At the limit of 498');
    // Enter and Space on it do nothing.
    const seen = listen(canvasElement);
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(seen).not.toHaveBeenCalled();
  },
};

export const ArrowKeysStepByTheStep: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    number(canvasElement).focus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(seen).toHaveBeenLastCalledWith({ value: 30, delta: 6 });
    await userEvent.keyboard('{ArrowDown}');
    await expect(seen).toHaveBeenLastCalledWith({ value: 18, delta: -6 });
  },
};

export const PageKeysUseTheLargestChip: Story = {
  tags: ['no-visual'],
  args: { value: 50, step: 1, min: 1, max: 500, chips: [1, 5, 25], removable: true },
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    number(canvasElement).focus();
    await userEvent.keyboard('{PageUp}');
    await expect(seen).toHaveBeenLastCalledWith({ value: 75, delta: 25 });
    await userEvent.keyboard('{PageDown}');
    await expect(seen).toHaveBeenLastCalledWith({ value: 25, delta: -25 });
  },
};

export const HomeAndEndGoToTheLimits: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    number(canvasElement).focus();
    await userEvent.keyboard('{End}');
    await expect(seen).toHaveBeenLastCalledWith({ value: 498, delta: 474 });
    await userEvent.keyboard('{Home}');
    await expect(seen).toHaveBeenLastCalledWith({ value: 6, delta: -18 });
  },
};

export const KeysDoNothingWhenBlocked: Story = {
  tags: ['no-visual'],
  args: { pending: true },
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    number(canvasElement).focus();
    await userEvent.keyboard('{ArrowUp}{ArrowDown}{PageUp}{Home}{End}');
    await expect(seen).not.toHaveBeenCalled();
  },
};

export const TabReachesEveryButton: Story = {
  tags: ['no-visual'],
  args: { value: 498, chips: [5], step: 6 },
  play: async ({ canvasElement }) => {
    const reachable = [...root(canvasElement).querySelectorAll('button')].every(
      (b) => b.tabIndex === 0 && !b.disabled,
    );
    await expect(reachable).toBe(true);
  },
};

export const ANewTotalIsAnnouncedOnce: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<pb-announcer clear-after="2000"></pb-announcer>
      <pb-amount-stepper label="Bet on 6" .value=${24} .step=${6} .min=${6} .max=${498} removable>
      </pb-amount-stepper>`,
  play: async ({ canvasElement }) => {
    const region = canvasElement
      .querySelector('pb-announcer')
      ?.shadowRoot?.querySelector('[data-kind="polite"]');
    if (!region) throw new Error('no announcer region');
    await new Promise((resolve) => setTimeout(resolve, 200));
    await expect(region.textContent).toBe('');
    stepper(canvasElement).value = 30;
    await waitFor(() => expect(region.textContent).toBe('Bet on 6, 30'));
    await expect(root(canvasElement).querySelector('.spoken')?.textContent.trim()).toBe('');
  },
};

export const ANewTotalIsSpokenWithoutAnAnnouncer: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    stepper(canvasElement).value = 30;
    await waitFor(() =>
      expect(root(canvasElement).querySelector('.spoken')?.textContent.trim()).toBe('Bet on 6, 30'),
    );
  },
};

/** Not removable: lowers to the minimum and stops; never 0. The limits read as the app formats them. */
export const NotRemovableLowersToTheMinimumAndStops: Story = {
  tags: ['no-visual'],
  render: () => shotClock(45, '45 s'),
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(button(canvasElement, 'Lower by 15'));
    await expect(seen).toHaveBeenLastCalledWith({ value: 30, delta: -15 });
    stepper(canvasElement).value = 30;
    stepper(canvasElement).display = '30 s';
    await waitFor(() => expect(number(canvasElement).textContent.trim()).toBe('30 s'));
    const calls = seen.mock.calls.length;
    await expect(button(canvasElement, 'Lower by 15').getAttribute('aria-disabled')).toBe('true');
    await expect(reason(canvasElement, 'Lower by 15')).toBe('At the limit of 30 s');
    await expect(root(canvasElement).querySelector('.hint')?.textContent).toBe(
      'Between 30 s and 5 min',
    );
    await userEvent.click(button(canvasElement, 'Lower by 15'));
    number(canvasElement).focus();
    await userEvent.keyboard('{ArrowDown}{PageDown}');
    await expect(seen.mock.calls.length).toBe(calls);
    await expect(button(canvasElement, 'Raise by 15').getAttribute('aria-disabled')).toBe('false');
  },
};

export const RaisesToTheMaximumAndStops: Story = {
  tags: ['no-visual'],
  render: () => shotClock(285, '4 min 45 s'),
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(button(canvasElement, 'Raise by 15'));
    await expect(seen).toHaveBeenLastCalledWith({ value: 300, delta: 15 });
    stepper(canvasElement).value = 300;
    stepper(canvasElement).display = '5 min';
    await waitFor(() =>
      expect(button(canvasElement, 'Raise by 15').getAttribute('aria-disabled')).toBe('true'),
    );
    await expect(reason(canvasElement, 'Raise by 15')).toBe('At the limit of 5 min');
    const calls = seen.mock.calls.length;
    await userEvent.click(button(canvasElement, 'Raise by 15'));
    await expect(seen.mock.calls.length).toBe(calls);
    await expect(button(canvasElement, 'Lower by 15').getAttribute('aria-disabled')).toBe('false');
  },
};

export const RemovableStillGoesToZero: Story = {
  tags: ['no-visual'],
  args: { value: 6, removable: true },
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(button(canvasElement, 'Lower by 6'));
    await expect(seen).toHaveBeenLastCalledWith({ value: 0, delta: -6 });
  },
};
