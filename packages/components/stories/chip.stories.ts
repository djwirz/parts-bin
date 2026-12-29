import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html, type TemplateResult } from 'lit';
import { expect, fn, userEvent } from 'storybook/test';
import '../src/chip/index.ts';

interface Args {
  look: string;
  text: string;
  disabled: boolean;
}

const meta: Meta<Args> = {
  title: 'Components/Chip',
  component: 'pb-chip',
  tags: ['status:prototype'],
  args: { look: 'filled', text: 'Marcus', disabled: false },
  argTypes: { look: { control: 'select', options: ['filled', 'circled', 'add'] } },
  render: ({ look, text, disabled }) =>
    html`<pb-chip look=${look} ?disabled=${disabled} label=${look === 'add' ? 'Add a name' : ''}
      >${look === 'add' ? '' : text}</pb-chip
    >`,
};

export default meta;
type Story = StoryObj<Args>;

const inner = (root: HTMLElement): HTMLButtonElement => {
  const found = root.querySelector('pb-chip')?.shadowRoot?.querySelector('button');
  if (!found) throw new Error('no chip button');
  return found;
};

export const Filled: Story = {};
export const Circled: Story = {
  args: { look: 'circled', text: 'AV' },
  play: async ({ canvasElement }) => {
    await expect(inner(canvasElement).getAttribute('aria-label')).toBe('AV, circled');
  },
};
export const Add: Story = {
  args: { look: 'add' },
  play: async ({ canvasElement }) => {
    await expect(inner(canvasElement).getAttribute('aria-label')).toBe('Add a name');
  },
};
export const LongText: Story = {
  args: { text: 'Dominic-Alexander Whitfield-Montgomery' },
  play: async ({ canvasElement }) => {
    // The ellipsis only draws; the whole text stays in the name.
    await expect(inner(canvasElement).getAttribute('aria-label')).toBe(
      'Dominic-Alexander Whitfield-Montgomery',
    );
  },
};
export const OneCharacter: Story = { args: { text: 'K' } };
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    await expect(inner(canvasElement).disabled).toBe(true);
  },
};

export const TapIsAClick: Story = {
  render: () => html`<pb-chip>Jo</pb-chip>`,
  play: async ({ canvasElement }) => {
    const chip = canvasElement.querySelector('pb-chip');
    if (!chip) throw new Error('no chip');
    const onClick = fn();
    chip.addEventListener('click', onClick);
    // The test browser does not tab into a shadow root, so focus is set directly.
    chip.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(onClick).toHaveBeenCalledTimes(2);
  },
};

const names = [
  ['AV', true],
  ['Marcus', false],
  ['Jo', false],
  ['Priya', false],
  ['Dominic-Alexander Whitfield', false],
  ['K', true],
  ['Lee', false],
  ['Sam', false],
  ['Tess', false],
  ['Rui', false],
  ['Mo', false],
  ['Dee', false],
] as const;

const strip = (count: number, wrap: string, width: string): TemplateResult =>
  html`<pb-chip-strip
    style="width: ${width}; --pb-chip-strip-max: 200px"
    label="NEXT"
    empty-text="Nobody waiting"
    wrap=${wrap}
  >
    ${names
      .slice(0, count)
      .map(([n, c]) => html`<pb-chip look=${c ? 'circled' : 'filled'}>${n}</pb-chip>`)}
    <pb-chip slot="add" look="add" label="Add a name to the line"></pb-chip>
  </pb-chip-strip>`;

export const StripFewChips: Story = { render: () => strip(3, 'auto', '360px') };
export const StripEmpty: Story = {
  render: () => strip(0, 'auto', '360px'),
  play: async ({ canvasElement }) => {
    const text = canvasElement.querySelector('pb-chip-strip')?.shadowRoot?.textContent ?? '';
    await expect(text).toContain('Nobody waiting');
  },
};
export const StripRowScrollsAlong: Story = {
  render: () => strip(12, 'row', '420px'),
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector('pb-chip-strip')?.shadowRoot?.querySelector('.strip');
    if (!group) throw new Error('no strip');
    await expect(group.scrollWidth).toBeGreaterThan(group.clientWidth);
    await expect(group.getAttribute('role')).toBe('group');
    await expect(group.getAttribute('aria-label')).toBe('NEXT');
  },
};
export const StripWrapsAndScrollsInside: Story = {
  render: () => strip(12, 'wrap', '330px'),
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector('pb-chip-strip')?.shadowRoot?.querySelector('.strip');
    if (!group) throw new Error('no strip');
    await expect(group.scrollHeight).toBeGreaterThan(group.clientHeight);
    await expect(group.scrollWidth).toBeLessThanOrEqual(group.clientWidth);
  },
};

const nameOf = (chip: Element | null | undefined): string | null =>
  chip?.shadowRoot?.querySelector('button')?.getAttribute('aria-label') ?? null;

const textOf = (el: Element): Node => {
  const node = el.firstChild;
  if (!node) throw new Error('no text');
  return node;
};

/** The same element, new words: a list that reuses its chips changes the text in place. */
const settle = (): Promise<void> => new Promise((done) => setTimeout(done, 50));

export const NameFollowsTextChangedInPlace: Story = {
  tags: ['no-visual'],
  render: () => html`<pb-chip>AV</pb-chip>`,
  play: async ({ canvasElement }) => {
    const chip = canvasElement.querySelector('pb-chip');
    if (!chip) throw new Error('no chip');
    await settle();
    await expect(nameOf(chip)).toBe('AV');
    // Edit the text node itself: no slotchange fires for this.
    const node = chip.firstChild;
    if (!node) throw new Error('no text');
    node.textContent = 'Scott';
    await settle();
    await expect(nameOf(chip)).toBe('Scott');
    // Replace the children, and clear them.
    chip.textContent = 'Jo';
    await settle();
    await expect(nameOf(chip)).toBe('Jo');
    chip.append(document.createElement('b'));
    const b = chip.lastElementChild;
    if (!b) throw new Error('no child');
    b.textContent = 'ny';
    await settle();
    await expect(nameOf(chip)).toBe('Jony');
  },
};

export const NameFollowsCircledChipReused: Story = {
  tags: ['no-visual'],
  render: () => html`<pb-chip look="circled">AV</pb-chip>`,
  play: async ({ canvasElement }) => {
    const chip = canvasElement.querySelector('pb-chip');
    if (!chip) throw new Error('no chip');
    await settle();
    await expect(nameOf(chip)).toBe('AV, circled');
    textOf(chip).textContent = 'Scott';
    await settle();
    await expect(nameOf(chip)).toBe('Scott, circled');
  },
};

export const LabelBeatsChangedText: Story = {
  tags: ['no-visual'],
  render: () => html`<pb-chip label="Pick Scott">AV</pb-chip>`,
  play: async ({ canvasElement }) => {
    const chip = canvasElement.querySelector('pb-chip');
    if (!chip) throw new Error('no chip');
    textOf(chip).textContent = 'Scott';
    await settle();
    await expect(nameOf(chip)).toBe('Pick Scott');
  },
};

/** What rack-clock does: a list rerenders into the same chips, with new words. */
export const StripChipsReusedWithNewText: Story = {
  tags: ['no-visual'],
  render: () => {
    const rows = ['AV', 'Marcus'];
    return html`<pb-chip-strip label="NEXT">
      ${rows.map((n) => html`<pb-chip>${n}</pb-chip>`)}
    </pb-chip-strip>`;
  },
  play: async ({ canvasElement }) => {
    const chips = [...canvasElement.querySelectorAll('pb-chip')];
    await settle();
    await expect(chips.map(nameOf)).toEqual(['AV', 'Marcus']);
    // Lit reuses each chip and sets the text node's data: the shape of a keyed-less list rerender.
    const [a, b] = chips;
    const texts = [...(a?.childNodes ?? []), ...(b?.childNodes ?? [])].filter(
      (n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? '').trim() !== '',
    );
    const [t0, t1] = texts;
    if (!t0 || !t1) throw new Error('no text');
    t0.textContent = 'Scott';
    t1.textContent = 'Priya';
    await settle();
    await expect(chips.map(nameOf)).toEqual(['Scott', 'Priya']);
  },
};
