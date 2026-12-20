import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, nothing } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import '../src/switch/index.ts';

interface Args {
  label: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  pending: boolean;
}

const crapless = 'Place 2, 3, 11, 12 from 5, with the 1 chip';

const meta: Meta<Args> = {
  title: 'Components/Switch',
  component: 'pb-switch',
  tags: ['status:prototype'],
  args: {
    label: 'Pedantic mode',
    description: crapless,
    checked: false,
    disabled: false,
    pending: false,
  },
  render: ({ label, description, checked, disabled, pending }) =>
    html`<div style="max-width:360px">
      <pb-switch ?checked=${checked} ?disabled=${disabled} ?pending=${pending}
        >${label}${
          description === '' ? nothing : html`<span slot="description">${description}</span>`
        }</pb-switch
      >
    </div>`,
};

export default meta;
type Story = StoryObj<Args>;

const target = (canvas: HTMLElement): HTMLElementTagNameMap['pb-switch'] => {
  const found = canvas.querySelector('pb-switch');
  if (!found) throw new Error('no pb-switch in the story');
  return found;
};
const inner = (canvas: HTMLElement): HTMLButtonElement => {
  const found = target(canvas).shadowRoot?.querySelector('button');
  if (!found) throw new Error('no inner button');
  return found;
};

export const Off: Story = {
  play: async ({ canvasElement }) => {
    await expect(inner(canvasElement).getAttribute('role')).toBe('switch');
    await expect(inner(canvasElement).getAttribute('aria-checked')).toBe('false');
  },
};
export const On: Story = {
  args: { checked: true },
  play: async ({ canvasElement }) => {
    await expect(inner(canvasElement).getAttribute('aria-checked')).toBe('true');
  },
};
export const Disabled: Story = { args: { disabled: true } };
export const DisabledOn: Story = { args: { disabled: true, checked: true } };
export const Pending: Story = {
  args: { pending: true },
  play: async ({ canvasElement }) => {
    await expect(inner(canvasElement).getAttribute('aria-busy')).toBe('true');
  },
};
export const PendingOn: Story = { args: { pending: true, checked: true } };
export const WithoutDescription: Story = { args: { description: '' } };
export const WithALongDescription: Story = {
  args: {
    description:
      'Place 2, 3, 11 and 12 only from the 5, and only with the 1 chip, so a table that wants a stricter game has one switch to turn on and no other settings to read first.',
  },
};

/** Every state together, to compare them as a set. */
export const AllStates: Story = {
  render: () =>
    html`<div style="display:grid;gap:8px;max-width:360px">
      <pb-switch>Pedantic mode<span slot="description">${crapless}</span></pb-switch>
      <pb-switch checked>Pedantic mode<span slot="description">${crapless}</span></pb-switch>
      <pb-switch disabled>Pedantic mode<span slot="description">${crapless}</span></pb-switch>
      <pb-switch disabled checked
        >Pedantic mode<span slot="description">${crapless}</span></pb-switch
      >
      <pb-switch pending>Pedantic mode<span slot="description">${crapless}</span></pb-switch>
      <pb-switch checked>Sound</pb-switch>
    </div>`,
};

export const FocusVisible: Story = {
  play: async ({ canvasElement }) => {
    // Focus with no mouse press shows the ring; the picture is taken with it on. (The test helper
    // cannot tab into a shadow root, so focus is set directly, as in the button's stories.)
    target(canvasElement).focus();
    await expect(target(canvasElement).matches(':focus-within')).toBe(true);
  },
};

// Behaviour stories drive the switch, so they have no stable picture to compare.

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
    // The app says no (a server that refuses): the switch stays where it was.
    el.addEventListener('change', (event) => {
      event.preventDefault();
    });
    await userEvent.click(inner(canvasElement));
    await expect(el.checked).toBe(false);
    await expect(inner(canvasElement).getAttribute('aria-checked')).toBe('false');
    await expect(el.shadowRoot?.querySelector('.state')?.textContent).toBe('Off');
  },
};

export const AnsweredLaterByTheApp: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const el = target(canvasElement);
    const seen = fn();
    el.addEventListener('change', (event) => {
      event.preventDefault();
      el.pending = true;
      seen((event as CustomEvent<{ checked: boolean }>).detail.checked);
    });
    await userEvent.click(inner(canvasElement));
    await expect(seen).toHaveBeenCalledWith(true);
    await expect(el.checked).toBe(false);
    // Presses are ignored while the app waits.
    await userEvent.click(inner(canvasElement));
    await expect(seen).toHaveBeenCalledTimes(1);
    // The answer comes: the app sets `checked` and clears `pending`.
    el.checked = true;
    el.pending = false;
    await el.updateComplete;
    await expect(inner(canvasElement).getAttribute('aria-checked')).toBe('true');
    await expect(inner(canvasElement).getAttribute('aria-busy')).toBe('false');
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

export const NamedByItsLabelAndDescription: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const root = target(canvasElement).shadowRoot;
    const button = inner(canvasElement);
    const text = (id: string | null): string => {
      const slot = id ? root?.getElementById(id)?.querySelector('slot') : null;
      return (slot?.assignedNodes({ flatten: true }) ?? []).map((n) => n.textContent).join('');
    };
    await expect(text(button.getAttribute('aria-labelledby'))).toBe('Pedantic mode');
    await expect(text(button.getAttribute('aria-describedby'))).toBe(crapless);
  },
};

export const StateIsWordsAsWellAsAThumb: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const words = (): string | null | undefined =>
      target(canvasElement).shadowRoot?.querySelector('.state')?.textContent;
    await expect(words()).toBe('Off');
    await userEvent.click(inner(canvasElement));
    await expect(words()).toBe('On');
  },
};

export const WholeRowIsTheTarget: Story = {
  tags: ['no-visual'],
  args: { description: '' },
  play: async ({ canvasElement }) => {
    const box = inner(canvasElement).getBoundingClientRect();
    await expect(box.height).toBeGreaterThanOrEqual(44);
    await expect(box.width).toBe(target(canvasElement).getBoundingClientRect().width);
  },
};

const formWith = (checked: boolean): Story => ({
  tags: ['no-visual'],
  render: () =>
    html`<form id="form">
      <pb-switch name="pedantic" value="yes" ?checked=${checked}>Pedantic mode</pb-switch>
    </form>`,
});

export const InAFormOffSubmitsNothing: Story = {
  ...formWith(false),
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    await expect(Object.fromEntries(new FormData(form))).toEqual({});
  },
};

export const InAFormOnSubmitsItsValue: Story = {
  ...formWith(true),
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    await expect(Object.fromEntries(new FormData(form))).toEqual({ pedantic: 'yes' });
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
      <pb-switch>Pedantic mode</pb-switch>
    </fieldset>`,
  play: async ({ canvasElement }) => {
    await expect(inner(canvasElement).disabled).toBe(true);
  },
};
