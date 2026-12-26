import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent } from 'storybook/test';
import '../src/field/index.ts';
import '../src/button/index.ts';

interface Args {
  label: string;
  hint: string;
  error: string;
  value: string;
  required: boolean;
  disabled: boolean;
  readonly: boolean;
}

const meta: Meta<Args> = {
  title: 'Components/Field',
  component: 'pb-field',
  tags: ['status:prototype'],
  args: {
    label: 'Bid amount',
    hint: '',
    error: '',
    value: '',
    required: false,
    disabled: false,
    readonly: false,
  },
  render: ({ label, hint, error, value, required, disabled, readonly }) =>
    html`<div style="max-width:320px">
      <pb-field
        label=${label}
        hint=${hint}
        error=${error}
        value=${value}
        ?required=${required}
        ?disabled=${disabled}
        ?readonly=${readonly}
      ></pb-field>
    </div>`,
};

export default meta;
type Story = StoryObj<Args>;

const field = (canvas: HTMLElement): HTMLElementTagNameMap['pb-field'] => {
  const found = canvas.querySelector('pb-field');
  if (!found) throw new Error('no pb-field in the story');
  return found;
};
const input = (canvas: HTMLElement): HTMLInputElement => {
  const found = field(canvas).shadowRoot?.querySelector('input');
  if (!found) throw new Error('no inner input');
  return found;
};
const text = (canvas: HTMLElement, selector: string): string =>
  field(canvas).shadowRoot?.querySelector(selector)?.textContent.trim() ?? '';

export const Empty: Story = {};
export const Filled: Story = { args: { value: '$42' } };
export const WithHint: Story = {
  args: { hint: 'Whole dollars' },
  play: async ({ canvasElement }) => {
    const described = input(canvasElement).getAttribute('aria-describedby');
    await expect(described).toBe('hint');
    await expect(text(canvasElement, '#hint')).toBe('Whole dollars');
  },
};
export const Required: Story = {
  args: { required: true },
  play: async ({ canvasElement }) => {
    await expect(input(canvasElement).required).toBe(true);
  },
};
export const Disabled: Story = { args: { disabled: true, value: '$42', hint: 'Auction closed' } };
export const ReadOnly: Story = { args: { readonly: true, value: '$42' } };

/** The app's own error shows at once, as text with a glyph and not only a red border. */
export const WithError: Story = {
  args: { value: '$4', error: 'Must be at least $5' },
  play: async ({ canvasElement }) => {
    await expect(text(canvasElement, '#error')).toContain('Must be at least $5');
    await expect(input(canvasElement).getAttribute('aria-invalid')).toBe('true');
    await expect(input(canvasElement).getAttribute('aria-describedby')).toBe('error');
  },
};

export const ErrorAndHint: Story = {
  args: { value: '$4', hint: 'Whole dollars', error: 'Must be at least $5' },
  play: async ({ canvasElement }) => {
    await expect(input(canvasElement).getAttribute('aria-describedby')).toBe('hint error');
  },
};

/** Every state together, to compare them as a set. */
export const AllStates: Story = {
  render: () =>
    html`<div style="display:grid;grid-template-columns:repeat(2,minmax(0,280px));gap:24px">
      <pb-field label="Bid amount"></pb-field>
      <pb-field label="Bid amount" value="$42"></pb-field>
      <pb-field label="Bid amount" hint="Whole dollars"></pb-field>
      <pb-field label="Bid amount" required></pb-field>
      <pb-field label="Bid amount" value="$4" error="Must be at least $5"></pb-field>
      <pb-field label="Bid amount" value="$42" disabled hint="Auction closed"></pb-field>
      <pb-field label="Bid amount" value="$42" readonly></pb-field>
    </div>`,
};

// Behaviour stories drive the field, so they have no stable picture to compare.

export const LabelNamesTheInput: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await expect(input(canvasElement).labels?.[0]?.textContent.trim()).toBe('Bid amount');
    // Clicking the label focuses the input.
    const label = field(canvasElement).shadowRoot?.querySelector('label');
    if (!label) throw new Error('no label');
    await userEvent.click(label);
    await expect(field(canvasElement).shadowRoot?.activeElement).toBe(input(canvasElement));
  },
};

export const TypingUpdatesTheValue: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const heard = fn();
    const changed = fn();
    field(canvasElement).addEventListener('input', heard);
    field(canvasElement).addEventListener('change', changed);
    await userEvent.type(input(canvasElement), '42');
    await expect(field(canvasElement).value).toBe('42');
    await expect(heard).toHaveBeenCalled();
    // `change` does not cross the shadow boundary by itself: the field says it again from the
    // element. (The test helper cannot tab out of a shadow root, so the inner event is sent.)
    input(canvasElement).dispatchEvent(new Event('change', { bubbles: true }));
    await expect(changed).toHaveBeenCalledTimes(1);
  },
};

const formStory = (): Story => ({
  tags: ['no-visual'],
  render: () =>
    html`<form id="form" style="max-width:320px">
      <pb-field label="Bid amount" name="bid" value="10"></pb-field>
    </form>`,
});

export const SubmitsItsValue: Story = {
  ...formStory(),
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    const seen = fn();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      seen(Object.fromEntries(new FormData(form)));
    });
    await userEvent.type(input(canvasElement), '5');
    form.requestSubmit();
    await expect(seen).toHaveBeenCalledWith({ bid: '105' });
  },
};

export const EnterSubmitsTheForm: Story = {
  ...formStory(),
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    const seen = fn();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      seen(Object.fromEntries(new FormData(form)));
    });
    await userEvent.type(input(canvasElement), '5{Enter}');
    await expect(seen).toHaveBeenCalledWith({ bid: '105' });
  },
};

export const EnterOnAnInvalidFieldDoesNotSubmit: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<form id="form" style="max-width:320px">
      <pb-field label="Bid amount" name="bid" required></pb-field>
    </form>`,
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    const seen = fn();
    form.addEventListener('submit', seen);
    await userEvent.click(input(canvasElement));
    await userEvent.keyboard('{Enter}');
    await expect(seen).not.toHaveBeenCalled();
  },
};

export const ResetRestoresTheStartingValue: Story = {
  ...formStory(),
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    await userEvent.type(input(canvasElement), '99');
    form.reset();
    await field(canvasElement).updateComplete;
    await expect(input(canvasElement).value).toBe('10');
  },
};

export const RequiredBlocksSubmitAndSaysWhy: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<form id="form" style="max-width:320px">
      <pb-field label="Bid amount" name="bid" required></pb-field>
    </form>`,
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    const seen = fn();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      seen();
    });
    // Nothing is said while the field is untouched.
    await expect(field(canvasElement).shadowRoot?.querySelector('#error')).toBeNull();
    form.requestSubmit();
    await expect(seen).not.toHaveBeenCalled();
    await field(canvasElement).updateComplete;
    await expect(text(canvasElement, '#error')).not.toBe('');
    await expect(input(canvasElement).getAttribute('aria-invalid')).toBe('true');
  },
};

export const AppErrorBlocksSubmit: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<form id="form">
      <pb-field label="Bid amount" name="bid" value="1" error="Too low"></pb-field>
    </form>`,
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    await field(canvasElement).updateComplete;
    await expect(form.checkValidity()).toBe(false);
    field(canvasElement).error = '';
    await field(canvasElement).updateComplete;
    await expect(form.checkValidity()).toBe(true);
  },
};

export const DisabledSendsNothing: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<form id="form">
      <pb-field label="Bid amount" name="bid" value="1" disabled></pb-field>
    </form>`,
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    await expect(input(canvasElement).disabled).toBe(true);
    await expect(Object.fromEntries(new FormData(form))).toEqual({});
  },
};

export const TargetIsAtLeast44Pixels: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const box = field(canvasElement).shadowRoot?.querySelector('.box')?.getBoundingClientRect();
    await expect(box?.height).toBeGreaterThanOrEqual(44);
  },
};

export const ErrorAppearsAfterLeavingARequiredField: Story = {
  tags: ['no-visual'],
  args: { required: true },
  play: async ({ canvasElement }) => {
    await expect(field(canvasElement).shadowRoot?.querySelector('#error')).toBeNull();
    input(canvasElement).focus();
    input(canvasElement).blur();
    await field(canvasElement).updateComplete;
    await expect(text(canvasElement, '#error')).not.toBe('');
  },
};

/**
 * A field beside a button, as in an "amount, then Place bid" row. In a plain flex row the button
 * lines up with the bottom of the whole field, hint and all, so with a hint it sits below the box
 * (measured: 26 px low). Putting the button in the `action` slot keeps it level with the box.
 */
const box = (c: HTMLElement): DOMRect | undefined =>
  c.querySelector('pb-field')?.shadowRoot?.querySelector('.box')?.getBoundingClientRect();
const button = (c: HTMLElement): DOMRect | undefined =>
  c.querySelector('pb-button')?.shadowRoot?.querySelector('button')?.getBoundingClientRect();
const level = (c: HTMLElement): number =>
  Math.abs((box(c)?.bottom ?? 0) - (button(c)?.bottom ?? 999));

export const ButtonInTheActionSlot: Story = {
  render: () =>
    html`<div style="max-width:360px">
      <pb-field label="Bid amount" hint="Whole chips only" value="12"
        ><pb-button slot="action">Place bid</pb-button></pb-field
      >
    </div>`,
  play: async ({ canvasElement }) => {
    await expect(level(canvasElement)).toBeLessThan(1);
  },
};
export const ButtonInTheActionSlotWithAnError: Story = {
  render: () =>
    html`<div style="max-width:360px">
      <pb-field label="Bid amount" hint="Whole chips only" error="Over your stack" value="120"
        ><pb-button slot="action">Place bid</pb-button></pb-field
      >
    </div>`,
  play: async ({ canvasElement }) => {
    await expect(level(canvasElement)).toBeLessThan(1);
  },
};
export const ButtonBesideInAPlainRowSitsLow: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<div style="display:flex;gap:12px;align-items:flex-end;max-width:360px">
      <pb-field style="flex:1" label="Bid amount" hint="Whole chips only" value="12"></pb-field
      ><pb-button>Place bid</pb-button>
    </div>`,
  play: async ({ canvasElement }) => {
    // Records why the slot exists: this arrangement is not level.
    await expect(
      (button(canvasElement)?.bottom ?? 0) - (box(canvasElement)?.bottom ?? 0),
    ).toBeGreaterThan(4);
  },
};

export const DescriptionInASlot: Story = {
  render: () =>
    html`<div style="max-width:320px">
      <pb-field label="Invite code" value="">
        <span slot="description">Six letters. Ask whoever sent you the link.</span>
      </pb-field>
    </div>`,
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector('pb-field')?.shadowRoot?.querySelector('input');
    await expect(input?.getAttribute('aria-describedby')).toBe('hint');
    await expect(input?.getAttribute('aria-describedby')).not.toBeNull();
  },
};
export const NoDescriptionNoLink: Story = {
  render: () => html`<div style="max-width:320px"><pb-field label="Name"></pb-field></div>`,
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector('pb-field')?.shadowRoot?.querySelector('input');
    await expect(input?.getAttribute('aria-describedby')).toBeNull();
  },
};

export const HiddenLabelStillNamesTheInput: Story = {
  tags: ['no-visual'],
  render: () => html`<pb-field label="Name" label-hidden placeholder="Name"></pb-field>`,
  play: async ({ canvasElement }) => {
    const label = field(canvasElement).shadowRoot?.querySelector('label');
    if (!label) throw new Error('no label');
    // Present and tied to the input, so it names it; one pixel and clipped, so it is not seen.
    await expect(input(canvasElement).labels?.[0]).toBe(label);
    await expect(label.textContent.trim()).toBe('Name');
    await expect(Math.round(label.getBoundingClientRect().width)).toBe(1);
    // It takes no room: the field is just the box.
    await expect(Math.round(field(canvasElement).getBoundingClientRect().height)).toBe(44);
  },
};

/** A hidden label in the look rack-clock uses it: a name box with its Enter key set to "done". */
export const HiddenLabelNameField: Story = {
  render: () =>
    html`<pb-field
      label="Player name"
      label-hidden
      placeholder="Name"
      autocapitalize="characters"
      enterkeyhint="done"
    ></pb-field>`,
};

export const PhoneKeyboardAttributesReachTheInput: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<pb-field label="Name" autocapitalize="characters" enterkeyhint="done"></pb-field
      ><pb-field label="Other" autocapitalize="shouting" enterkeyhint="launch"></pb-field>`,
  play: async ({ canvasElement }) => {
    const [first, second] = Array.from(canvasElement.querySelectorAll('pb-field'));
    const a = first?.shadowRoot?.querySelector('input');
    const b = second?.shadowRoot?.querySelector('input');
    if (!a || !b) throw new Error('no inputs');
    await expect(a.getAttribute('autocapitalize')).toBe('characters');
    await expect(a.enterKeyHint).toBe('done');
    // A value the browser does not know is dropped, not passed on.
    await expect(b.hasAttribute('autocapitalize')).toBe(false);
    await expect(b.hasAttribute('enterkeyhint')).toBe(false);
  },
};

export const FocusFocusesTheInput: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    field(canvasElement).focus();
    await expect(field(canvasElement).shadowRoot?.activeElement).toBe(input(canvasElement));
  },
};

export const SetsNoMaxlengthOfItsOwn: Story = {
  tags: ['no-visual'],
  render: () => html`<pb-field label="Name" value="${'x'.repeat(40)}"></pb-field>`,
  play: async ({ canvasElement }) => {
    // An app that cuts length itself (rack-clock's cleanName) must not find the field cutting first.
    await expect(input(canvasElement).hasAttribute('maxlength')).toBe(false);
    await expect(input(canvasElement).value.length).toBe(40);
  },
};
