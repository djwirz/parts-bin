import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent } from 'storybook/test';
import '../src/button/index.ts';

interface Args {
  variant: string;
  label: string;
  disabled: boolean;
  loading: boolean;
}

const meta: Meta<Args> = {
  title: 'Components/Button',
  component: 'pb-button',
  tags: ['status:prototype'],
  args: { variant: 'primary', label: 'Place bid', disabled: false, loading: false },
  argTypes: { variant: { control: 'select', options: ['primary', 'secondary', 'quiet'] } },
  render: ({ variant, label, disabled, loading }) =>
    html`<pb-button variant=${variant} ?disabled=${disabled} ?loading=${loading}
      >${label}</pb-button
    >`,
};

export default meta;
type Story = StoryObj<Args>;

const button = (canvas: HTMLElement): HTMLElementTagNameMap['pb-button'] => {
  const found = canvas.querySelector('pb-button');
  if (!found) throw new Error('no pb-button in the story');
  return found;
};
const inner = (canvas: HTMLElement): HTMLButtonElement => {
  const found = button(canvas).shadowRoot?.querySelector('button');
  if (!found) throw new Error('no inner button');
  return found;
};

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary', label: 'Watch' } };
export const Quiet: Story = { args: { variant: 'quiet', label: 'Cancel' } };

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    await expect(inner(canvasElement).disabled).toBe(true);
  },
};

export const EnablesAgain: Story = {
  play: async ({ canvasElement }) => {
    const el = button(canvasElement);
    // A second look is allowed: the first update may end by asking for another (Lit resolves false).
    const settled = async (): Promise<void> => {
      while (!(await el.updateComplete)) continue;
    };
    el.disabled = true;
    await settled();
    await expect(inner(canvasElement).disabled).toBe(true);
    el.disabled = false;
    await settled();
    await expect(inner(canvasElement).disabled).toBe(false);
  },
};

export const Loading: Story = {
  args: { loading: true, label: 'Placing bid' },
  play: async ({ canvasElement }) => {
    await expect(inner(canvasElement).getAttribute('aria-busy')).toBe('true');
    // The label is unchanged: the app announces progress through the announcer.
    await expect(button(canvasElement).textContent.trim()).toBe('Placing bid');
  },
};

export const WithLeadingIcon: Story = {
  render: () =>
    html`<pb-button
      ><svg slot="leading" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
        <path d="M6 1v10M1 6h10" stroke="currentColor" stroke-width="1.5" fill="none" /></svg
      >Add</pb-button
    >`,
};

/** Every variant and state together, to compare them as a set. */
export const AllVariants: Story = {
  render: () =>
    html`<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center">
      <pb-button>Place bid</pb-button>
      <pb-button variant="secondary">Watch</pb-button>
      <pb-button variant="quiet">Cancel</pb-button>
      <pb-button disabled>Disabled</pb-button>
      <pb-button variant="secondary" disabled>Disabled</pb-button>
      <pb-button loading>Placing bid</pb-button>
    </div>`,
};

// Behaviour stories drive the button, so they have no stable picture to compare.

const formStory = (type: string, extra = ''): Story => ({
  tags: ['no-visual'],
  render: () =>
    html`<form id="form" style="display:flex;gap:12px;align-items:center">
      <input name="note" value="typed" aria-label="Note" />
      <pb-button
        id="b"
        type=${type}
        name="action"
        value="go"
        ?disabled=${extra === 'disabled'}
        ?loading=${extra === 'loading'}
        >Go</pb-button
      >
    </form>`,
});

export const SubmitsItsForm: Story = {
  ...formStory('submit'),
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    const seen = fn();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      seen(Object.fromEntries(new FormData(form)));
    });
    await userEvent.click(inner(canvasElement));
    await expect(seen).toHaveBeenCalledTimes(1);
    // The pressed button's name and value go with the form, as for a native button.
    await expect(seen).toHaveBeenCalledWith({ note: 'typed', action: 'go' });
  },
};

export const ResetsItsForm: Story = {
  ...formStory('reset'),
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector('input');
    if (!input) throw new Error('no input');
    await userEvent.clear(input);
    await userEvent.type(input, 'changed');
    await userEvent.click(inner(canvasElement));
    await expect(input.value).toBe('typed');
  },
};

export const DisabledDoesNotSubmit: Story = {
  ...formStory('submit', 'disabled'),
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    const seen = fn();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      seen();
    });
    await userEvent.click(inner(canvasElement));
    await expect(seen).not.toHaveBeenCalled();
  },
};

export const LoadingIgnoresPresses: Story = {
  ...formStory('submit', 'loading'),
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    const submitted = fn();
    const clicked = fn();
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submitted();
    });
    button(canvasElement).addEventListener('click', clicked);
    await userEvent.click(inner(canvasElement));
    await expect(submitted).not.toHaveBeenCalled();
    await expect(clicked).not.toHaveBeenCalled();
  },
};

export const KeyboardActivates: Story = {
  tags: ['no-visual'],
  render: () => html`<pb-button>Place bid</pb-button>`,
  play: async ({ canvasElement }) => {
    const clicked = fn();
    button(canvasElement).addEventListener('click', clicked);
    // The browser's own Tab reaches the inner button through delegatesFocus; the test helper cannot
    // tab into a shadow root, so focus is set directly.
    button(canvasElement).focus();
    await expect(document.activeElement).toBe(button(canvasElement));
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(clicked).toHaveBeenCalledTimes(2);
  },
};

export const LoadingKeepsItsWidth: Story = {
  tags: ['no-visual'],
  render: () => html`<pb-button>Place bid</pb-button>`,
  play: async ({ canvasElement }) => {
    const target = button(canvasElement);
    const before = target.getBoundingClientRect().width;
    target.loading = true;
    await target.updateComplete;
    await expect(target.getBoundingClientRect().width).toBe(before);
  },
};

export const TargetIsAtLeast44Pixels: Story = {
  tags: ['no-visual'],
  args: { label: 'OK' },
  play: async ({ canvasElement }) => {
    const box = button(canvasElement).getBoundingClientRect();
    await expect(box.height).toBeGreaterThanOrEqual(44);
    await expect(box.width).toBeGreaterThanOrEqual(44);
  },
};
