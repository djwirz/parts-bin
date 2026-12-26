import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import '../src/choice-group/index.ts';

interface Args {
  legend: string;
  value: string;
  disabled: boolean;
}

const rules = [
  ['off', 'Not shown'],
  ['alternate', 'Alternate'],
  ['winnerBreaks', 'Winner breaks'],
  ['loserBreaks', 'Loser breaks'],
] as const;

const four = (value: string, disabled = false): ReturnType<typeof html> =>
  html`<pb-choice-group name="rule" value=${value} ?disabled=${disabled}>
    <span slot="legend">Show who breaks</span>
    ${rules.map(([v, label]) => html`<pb-choice value=${v}>${label}</pb-choice>`)}
  </pb-choice-group>`;

const meta: Meta<Args> = {
  title: 'Components/Choice group',
  component: 'pb-choice-group',
  tags: ['status:prototype'],
  args: { legend: 'Show who breaks', value: 'alternate', disabled: false },
  render: ({ value, disabled }) =>
    html`<div style="max-width:360px">${four(value, disabled)}</div>`,
};

export default meta;
type Story = StoryObj<Args>;

const group = (canvas: HTMLElement): HTMLElementTagNameMap['pb-choice-group'] => {
  const found = canvas.querySelector('pb-choice-group');
  if (!found) throw new Error('no pb-choice-group in the story');
  return found;
};
const choices = (canvas: HTMLElement): HTMLElementTagNameMap['pb-choice'][] => [
  ...canvas.querySelectorAll('pb-choice'),
];
const at = (canvas: HTMLElement, i: number): HTMLElementTagNameMap['pb-choice'] => {
  const found = choices(canvas)[i];
  if (!found) throw new Error(`no choice ${String(i)}`);
  return found;
};

export const Chosen: Story = {
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(at(canvasElement, 1).checked).toBe(true));
    await expect(at(canvasElement, 0).checked).toBe(false);
  },
};
export const NoChoice: Story = { args: { value: '' } };
export const Disabled: Story = { args: { disabled: true } };

export const TwoChoices: Story = {
  render: () =>
    html`<div style="max-width:360px">
      <pb-choice-group value="b">
        <span slot="legend">Who breaks the first rack</span>
        <pb-choice value="a">Dan</pb-choice><pb-choice value="b">Sam</pb-choice>
      </pb-choice-group>
    </div>`,
};

export const OneChoiceDisabled: Story = {
  render: () =>
    html`<div style="max-width:360px">
      <pb-choice-group value="alternate">
        <span slot="legend">Show who breaks</span>
        <pb-choice value="off">Not shown</pb-choice>
        <pb-choice value="alternate">Alternate</pb-choice>
        <pb-choice value="winnerBreaks" disabled>Winner breaks</pb-choice>
      </pb-choice-group>
    </div>`,
};

export const WithLongLabels: Story = {
  render: () =>
    html`<div style="max-width:360px">
      <pb-choice-group value="b">
        <span slot="legend">Who breaks</span>
        <pb-choice value="a">Alexandria von Bergenstein</pb-choice>
        <pb-choice value="b">Bartholomew Featherstonehaugh</pb-choice>
      </pb-choice-group>
    </div>`,
};

export const Narrow: Story = {
  render: () => html`<div style="max-width:200px">${four('alternate')}</div>`,
};

export const FocusVisible: Story = {
  play: async ({ canvasElement }) => {
    at(canvasElement, 1).focus();
    await expect(at(canvasElement, 1).matches(':focus-visible')).toBe(true);
  },
};

// Behaviour stories drive the group, so they have no stable picture to compare.

export const ClickChooses: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const seen = fn();
    group(canvasElement).addEventListener('change', (event) => {
      seen((event as CustomEvent<{ value: string }>).detail.value);
    });
    await userEvent.click(at(canvasElement, 3));
    await expect(group(canvasElement).value).toBe('loserBreaks');
    await expect(at(canvasElement, 3).checked).toBe(true);
    await expect(at(canvasElement, 1).checked).toBe(false);
    await expect(seen).toHaveBeenCalledWith('loserBreaks');
  },
};

export const OneTabStopAndArrowsChoose: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(at(canvasElement, 1).tabIndex).toBe(0));
    await expect(choices(canvasElement).map((c) => c.tabIndex)).toEqual([-1, 0, -1, -1]);
    at(canvasElement, 1).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(group(canvasElement).value).toBe('winnerBreaks');
    await expect(document.activeElement).toBe(at(canvasElement, 2));
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}');
    await expect(group(canvasElement).value).toBe('loserBreaks');
    await userEvent.keyboard('{Home}');
    await expect(group(canvasElement).value).toBe('off');
    await userEvent.keyboard('{End}');
    await expect(group(canvasElement).value).toBe('loserBreaks');
  },
};

export const SpaceChoosesEnterDoesNot: Story = {
  tags: ['no-visual'],
  args: { value: '' },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(at(canvasElement, 0).tabIndex).toBe(0));
    at(canvasElement, 0).focus();
    await userEvent.keyboard('{Enter}');
    await expect(group(canvasElement).value).toBe('');
    await userEvent.keyboard(' ');
    await expect(group(canvasElement).value).toBe('off');
  },
};

export const SkipsDisabledChoices: Story = {
  ...OneChoiceDisabled,
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(at(canvasElement, 1).tabIndex).toBe(0));
    at(canvasElement, 1).focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(group(canvasElement).value).toBe('off');
    await userEvent.click(at(canvasElement, 2));
    await expect(group(canvasElement).value).toBe('off');
  },
};

export const DisabledIgnoresPresses: Story = {
  tags: ['no-visual'],
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const seen = fn();
    group(canvasElement).addEventListener('change', seen);
    await userEvent.click(at(canvasElement, 3));
    await expect(seen).not.toHaveBeenCalled();
    await expect(group(canvasElement).value).toBe('alternate');
  },
};

export const RefusedByTheApp: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    group(canvasElement).addEventListener('change', (event) => {
      event.preventDefault();
    });
    await userEvent.click(at(canvasElement, 3));
    await expect(group(canvasElement).value).toBe('alternate');
    await expect(at(canvasElement, 3).checked).toBe(false);
  },
};

export const NamedByItsLegend: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const slot =
      group(canvasElement).shadowRoot?.querySelector<HTMLSlotElement>('slot[name=legend]');
    await expect((slot?.assignedNodes() ?? []).map((n) => n.textContent).join('')).toBe(
      'Show who breaks',
    );
  },
};

export const EveryCellIsAtLeast44px: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    for (const choice of choices(canvasElement)) {
      const box = choice.getBoundingClientRect();
      await expect(box.height).toBeGreaterThanOrEqual(44);
      await expect(box.width).toBeGreaterThanOrEqual(44);
    }
  },
};

export const InAFormSubmitsTheValue: Story = {
  tags: ['no-visual'],
  render: () => html`<form id="form">${four('alternate')}</form>`,
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    await waitFor(() =>
      expect(Object.fromEntries(new FormData(form))).toEqual({ rule: 'alternate' }),
    );
    await userEvent.click(at(canvasElement, 2));
    await expect(Object.fromEntries(new FormData(form))).toEqual({ rule: 'winnerBreaks' });
  },
};

export const InAFormWithNoChoiceSubmitsNothing: Story = {
  tags: ['no-visual'],
  render: () => html`<form id="form">${four('')}</form>`,
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    await expect(Object.fromEntries(new FormData(form))).toEqual({});
  },
};

export const InAFormResetGoesBack: Story = {
  tags: ['no-visual'],
  render: () => html`<form id="form">${four('alternate')}</form>`,
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('form');
    if (!form) throw new Error('no form');
    await userEvent.click(at(canvasElement, 3));
    await expect(group(canvasElement).value).toBe('loserBreaks');
    form.reset();
    await waitFor(() => expect(group(canvasElement).value).toBe('alternate'));
  },
};

export const InADisabledFieldset: Story = {
  tags: ['no-visual'],
  render: () => html`<fieldset disabled style="border:0;padding:0">${four('alternate')}</fieldset>`,
  play: async ({ canvasElement }) => {
    await userEvent.click(at(canvasElement, 3));
    await expect(group(canvasElement).value).toBe('alternate');
  },
};
