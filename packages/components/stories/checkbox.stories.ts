import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import '../src/checkbox/index.ts';

interface Args {
  label: string;
  checked: boolean;
  disabled: boolean;
}

const meta: Meta<Args> = {
  title: 'Components/Checkbox',
  component: 'pb-checkbox',
  tags: ['status:prototype'],
  args: { label: 'Loser is back in line', checked: false, disabled: false },
  render: ({ label, checked, disabled }) =>
    html`<div style="max-width:360px">
      <pb-checkbox ?checked=${checked} ?disabled=${disabled}>${label}</pb-checkbox>
    </div>`,
};

export default meta;
type Story = StoryObj<Args>;

const target = (canvas: HTMLElement): HTMLElementTagNameMap['pb-checkbox'] => {
  const found = canvas.querySelector('pb-checkbox');
  if (!found) throw new Error('no pb-checkbox in the story');
  return found;
};
const inner = (canvas: HTMLElement): HTMLButtonElement => {
  const found = target(canvas).shadowRoot?.querySelector('button');
  if (!found) throw new Error('no inner button');
  return found;
};

export const Unticked: Story = {
  play: async ({ canvasElement }) => {
    await expect(inner(canvasElement).getAttribute('role')).toBe('checkbox');
    await expect(inner(canvasElement).getAttribute('aria-checked')).toBe('false');
  },
};
export const Ticked: Story = {
  args: { checked: true },
  play: async ({ canvasElement }) => {
    await expect(inner(canvasElement).getAttribute('aria-checked')).toBe('true');
  },
};
export const Disabled: Story = { args: { disabled: true } };
export const DisabledTicked: Story = { args: { disabled: true, checked: true } };
export const WithALongLabel: Story = {
  args: {
    label:
      'Loser is back in line, at the end of the queue, behind everyone who is already waiting for the table',
  },
};

/** Every state together, to compare them as a set. */
export const AllStates: Story = {
  render: () =>
    html`<div style="display:grid;gap:4px;max-width:360px">
      <pb-checkbox>Loser is back in line</pb-checkbox>
      <pb-checkbox checked>Winner leaves</pb-checkbox>
      <pb-checkbox disabled>Loser is back in line</pb-checkbox>
      <pb-checkbox disabled checked>Winner leaves</pb-checkbox>
    </div>`,
};

export const FocusVisible: Story = {
  play: async ({ canvasElement }) => {
    target(canvasElement).focus();
    await expect(target(canvasElement).matches(':focus-within')).toBe(true);
  },
};

// Behaviour stories drive the checkbox, so they have no stable picture to compare.

export const Toggles: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const seen = fn();
    target(canvasElement).addEventListener('change', (event) => {
      seen((event as CustomEvent<{ checked: boolean }>).detail.checked);
    });
    await userEvent.click(inner(canvasElement));
    await expect(target(canvasElement).checked).toBe(true);
    await userEvent.click(inner(canvasElement));
    await expect(target(canvasElement).checked).toBe(false);
    await expect(seen).toHaveBeenNthCalledWith(1, true);
    await expect(seen).toHaveBeenNthCalledWith(2, false);
  },
};

export const RefusedByTheApp: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const el = target(canvasElement);
    el.addEventListener('change', (event) => {
      event.preventDefault();
    });
    await userEvent.click(inner(canvasElement));
    await expect(el.checked).toBe(false);
    await expect(inner(canvasElement).getAttribute('aria-checked')).toBe('false');
  },
};

export const DisabledIgnoresPresses: Story = {
  tags: ['no-visual'],
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const seen = fn();
    target(canvasElement).addEventListener('change', seen);
    await userEvent.click(inner(canvasElement));
    await expect(seen).not.toHaveBeenCalled();
    await expect(target(canvasElement).checked).toBe(false);
  },
};

export const SpaceToggles: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    target(canvasElement).focus();
    await expect(target(canvasElement).matches(':focus-within')).toBe(true);
    await userEvent.keyboard(' ');
    await expect(target(canvasElement).checked).toBe(true);
    await userEvent.keyboard(' ');
    await expect(target(canvasElement).checked).toBe(false);
  },
};

export const EnterDoesNotToggle: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    target(canvasElement).focus();
    await userEvent.keyboard('{Enter}');
    await expect(target(canvasElement).checked).toBe(false);
  },
};

export const NamedByItsLabel: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const root = target(canvasElement).shadowRoot;
    const id = inner(canvasElement).getAttribute('aria-labelledby');
    const slot = id ? root?.getElementById(id)?.querySelector('slot') : null;
    const text = (slot?.assignedNodes({ flatten: true }) ?? []).map((n) => n.textContent).join('');
    await expect(text).toBe('Loser is back in line');
  },
};

export const WholeRowIsTheTarget: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const box = inner(canvasElement).getBoundingClientRect();
    await expect(box.height).toBeGreaterThanOrEqual(44);
    await expect(box.width).toBe(target(canvasElement).getBoundingClientRect().width);
    const tick = target(canvasElement).shadowRoot?.querySelector('.box')?.getBoundingClientRect();
    await expect(tick?.width).toBeGreaterThanOrEqual(26);
  },
};

const formWith = (checked: boolean): Story => ({
  tags: ['no-visual'],
  render: () =>
    html`<form id="form">
      <pb-checkbox name="winnerLeaves" value="yes" ?checked=${checked}>Winner leaves</pb-checkbox>
    </form>`,
});

export const InAFormUntickedSubmitsNothing: Story = {
  ...formWith(false),
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    await expect(Object.fromEntries(new FormData(form))).toEqual({});
  },
};

export const InAFormTickedSubmitsItsValue: Story = {
  ...formWith(true),
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    await expect(Object.fromEntries(new FormData(form))).toEqual({ winnerLeaves: 'yes' });
    await userEvent.click(inner(canvasElement));
    await expect(Object.fromEntries(new FormData(form))).toEqual({});
  },
};

export const InAFormResetGoesBack: Story = {
  ...formWith(true),
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    await userEvent.click(inner(canvasElement));
    await expect(target(canvasElement).checked).toBe(false);
    form.reset();
    await waitFor(() => expect(target(canvasElement).checked).toBe(true));
  },
};

export const InADisabledFieldset: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<fieldset disabled style="border:0;padding:0">
      <pb-checkbox>Winner leaves</pb-checkbox>
    </fieldset>`,
  play: async ({ canvasElement }) => {
    await expect(inner(canvasElement).disabled).toBe(true);
  },
};
