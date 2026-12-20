import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import '../src/join-form/index.ts';
import '../src/announcer/index.ts';

interface Args {
  value: string;
  error: string;
  loading: boolean;
  submitLabel: string;
}

const meta: Meta<Args> = {
  title: 'Components/Join form',
  component: 'pb-join-form',
  tags: ['status:prototype'],
  args: { value: '', error: '', loading: false, submitLabel: 'Sit down' },
  render: ({ value, error, loading, submitLabel }) =>
    html`<pb-join-form
      .value=${value}
      .error=${error}
      .submitLabel=${submitLabel}
      ?loading=${loading}
    >
      <h2 slot="heading">Crapless</h2>
      Play money only. Nothing is sold and nothing can be won.
      <pb-button slot="secondary" variant="quiet">How to play</pb-button>
    </pb-join-form>`,
};

export default meta;
type Story = StoryObj<Args>;

const form = (canvas: HTMLElement): HTMLElementTagNameMap['pb-join-form'] => {
  const found = canvas.querySelector('pb-join-form');
  if (!found) throw new Error('no pb-join-form in the story');
  return found;
};
const field = (canvas: HTMLElement): HTMLElementTagNameMap['pb-field'] => {
  const found = form(canvas).shadowRoot?.querySelector('pb-field');
  if (!found) throw new Error('no field');
  return found;
};
const input = (canvas: HTMLElement): HTMLInputElement => {
  const found = field(canvas).shadowRoot?.querySelector('input');
  if (!found) throw new Error('no input');
  return found;
};
const submit = (canvas: HTMLElement): HTMLButtonElement => {
  const found = form(canvas)
    .shadowRoot?.querySelector('pb-button[type="submit"]')
    ?.shadowRoot?.querySelector('button');
  if (!found) throw new Error('no submit button');
  return found;
};
const listen = (canvas: HTMLElement) => {
  const join = fn();
  form(canvas).addEventListener('pb-join', (event) => {
    join((event as CustomEvent<{ name: string }>).detail.name);
  });
  return join;
};

export const Empty: Story = {
  play: async ({ canvasElement }) => {
    await expect(submit(canvasElement).disabled).toBe(true);
    await expect(field(canvasElement).shadowRoot?.querySelector('#hint')?.textContent).toContain(
      'Enter a name to sit down',
    );
  },
};
export const Filled: Story = {
  args: { value: 'Sam' },
  play: async ({ canvasElement }) => {
    await expect(submit(canvasElement).disabled).toBe(false);
  },
};
export const AtTheLimit: Story = { args: { value: 'abcdefghijkl' } };
export const WithError: Story = { args: { value: 'Sam', error: 'That name is taken.' } };
export const Loading: Story = { args: { value: 'Sam', loading: true } };
export const PreFilled: Story = { args: { value: 'Remembered' } };

export const InsideAForm: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<form id="outer">
      <pb-join-form .value=${'Sam'}></pb-join-form>
    </form>`,
  play: async ({ canvasElement }) => {
    // The form is inside the element's shadow, so an outer form is not submitted by it.
    const outer = canvasElement.querySelector<HTMLFormElement>('#outer');
    const submitted = fn();
    outer?.addEventListener('submit', submitted);
    const join = listen(canvasElement);
    await userEvent.click(submit(canvasElement));
    await expect(join).toHaveBeenCalledWith('Sam');
    await expect(submitted).not.toHaveBeenCalled();
  },
};

// Behaviour stories drive the form, so they have no stable picture to compare.

export const ThirteenthCharacterIsNotAccepted: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await userEvent.type(input(canvasElement), 'abcdefghijklm');
    await expect(input(canvasElement).value).toBe('abcdefghijkl');
    await expect(form(canvasElement).value).toBe('abcdefghijkl');
  },
};

export const SubmitTrimsTheName: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const join = listen(canvasElement);
    await userEvent.type(input(canvasElement), '  Sam  ');
    await userEvent.click(submit(canvasElement));
    await expect(join).toHaveBeenCalledTimes(1);
    await expect(join).toHaveBeenCalledWith('Sam');
  },
};

export const EnterSubmitsWhenValid: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const join = listen(canvasElement);
    await userEvent.type(input(canvasElement), 'Sam{Enter}');
    await expect(join).toHaveBeenCalledWith('Sam');
  },
};

export const EnterOnEmptyDoesNothing: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const join = listen(canvasElement);
    await userEvent.click(input(canvasElement));
    await userEvent.keyboard('{Enter}');
    await userEvent.type(input(canvasElement), '   {Enter}');
    await expect(join).not.toHaveBeenCalled();
    // Focus stays in the field.
    await expect(field(canvasElement).matches(':focus-within')).toBe(true);
  },
};

export const DisabledSubmitDoesNotFire: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const join = listen(canvasElement);
    await userEvent.click(submit(canvasElement));
    await expect(join).not.toHaveBeenCalled();
  },
};

export const LoadingDoesNotFire: Story = {
  tags: ['no-visual'],
  args: { value: 'Sam', loading: true },
  play: async ({ canvasElement }) => {
    const join = listen(canvasElement);
    await userEvent.click(input(canvasElement));
    await userEvent.keyboard('{Enter}');
    await userEvent.click(submit(canvasElement));
    await expect(join).not.toHaveBeenCalled();
  },
};

export const KeyboardOnly: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const join = listen(canvasElement);
    form(canvasElement).focus();
    await userEvent.keyboard('Sam');
    await expect(input(canvasElement).value).toBe('Sam');
    // The simulated Tab of the test library does not cross shadow roots, so focus the button
    // directly; the keys are real.
    await waitFor(() => expect(submit(canvasElement).disabled).toBe(false));
    submit(canvasElement).focus();
    await userEvent.keyboard(' ');
    await expect(join).toHaveBeenCalledWith('Sam');
  },
};

export const ErrorIsSpokenOnceThroughTheAnnouncer: Story = {
  tags: ['no-visual'],
  render: () =>
    html`<pb-announcer clear-after="2000"></pb-announcer>
      <pb-join-form .value=${'Sam'}></pb-join-form>`,
  play: async ({ canvasElement }) => {
    const region = canvasElement
      .querySelector('pb-announcer')
      ?.shadowRoot?.querySelector('[data-kind="polite"]');
    if (!region) throw new Error('no announcer region');
    form(canvasElement).error = 'That name is taken.';
    await waitFor(() => expect(region.textContent).toBe('That name is taken.'));
    // It is under the field, tied to the input.
    await waitFor(() =>
      expect(field(canvasElement).shadowRoot?.querySelector('#error')?.textContent).toContain(
        'That name is taken.',
      ),
    );
    await expect(input(canvasElement).getAttribute('aria-describedby')).toContain('error');
  },
};

export const ErrorIsSpokenWithoutAnAnnouncer: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    form(canvasElement).error = 'That name is taken.';
    await waitFor(() =>
      expect(form(canvasElement).shadowRoot?.querySelector('.spoken')?.textContent.trim()).toBe(
        'That name is taken.',
      ),
    );
  },
};
