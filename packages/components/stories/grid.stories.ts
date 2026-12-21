import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import '../src/grid/index.ts';

type S = 'confirmed' | 'provisional' | 'not-known';
interface Cell {
  key: string;
  row: number;
  column: number;
  state: S;
  mark?: string;
  level?: number;
  label: string;
  amended?: boolean;
  updated?: boolean;
}
interface Args {
  cells: Cell[];
  selected: string | null;
  wrap: boolean;
  hideKey: boolean;
  width: number;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** 13 weeks from a Monday: the first five not known, then proven days and one provisional last day. */
function days(start = 0, tone = 0): Cell[] {
  const out: Cell[] = [];
  for (let i = start; i < 91; i++) {
    const week = Math.floor(i / 7);
    const row = i % 7;
    const key = `d${String(i).padStart(2, '0')}`;
    const when = `${WEEKDAYS[row] ?? ''}, week ${String(week + 1)}`;
    if (i < 35) {
      out.push({
        key,
        row,
        column: week,
        state: 'not-known',
        label: `${when}: not known. Nothing proves this day.`,
      });
    } else if (i === 90) {
      out.push({
        key,
        row,
        column: week,
        state: 'provisional',
        mark: '≥2',
        label: `${when}: provisional, at least 2. It may still change.`,
      });
    } else {
      const puffs = i === 52 ? 0 : (i * 7 + tone) % 10;
      const level = puffs === 0 ? 0 : puffs < 3 ? 1 : puffs < 6 ? 2 : puffs < 9 ? 3 : 4;
      out.push({
        key,
        row,
        column: week,
        state: 'confirmed',
        mark: String(puffs),
        level,
        label: `${when}: confirmed, ${String(puffs)} puffs.`,
        amended: i === 50,
        updated: i === 70,
      });
    }
  }
  return out;
}

const meta: Meta<Args> = {
  title: 'Components/Grid',
  component: 'pb-grid',
  tags: ['status:prototype'],
  args: { cells: days(), selected: 'd60', wrap: false, hideKey: false, width: 360 },
  decorators: [
    (story, ctx) => html`<div style="width:${String(ctx.args.width)}px">${story()}</div>`,
  ],
  render: (a) =>
    html`<pb-grid
      label="Controller inhaler, day by day"
      .cells=${a.cells}
      .rows=${WEEKDAYS}
      .selected=${a.selected}
      ?wrap=${a.wrap}
      ?hide-key=${a.hideKey}
    ></pb-grid>`,
};
export default meta;
type Story = StoryObj<Args>;

const grid = (c: HTMLElement): HTMLElementTagNameMap['pb-grid'] => {
  const el = c.querySelector('pb-grid');
  if (!el) throw new Error('no pb-grid');
  return el;
};
const cellEls = (c: HTMLElement): HTMLElement[] => [
  ...(grid(c).shadowRoot?.querySelectorAll<HTMLElement>('.grid .cell') ?? []),
];
const cell = (c: HTMLElement, key: string): HTMLElement => {
  const el = cellEls(c).find((e) => e.dataset['key'] === key);
  if (!el) throw new Error(key);
  return el;
};
const focused = (c: HTMLElement): string | undefined =>
  (grid(c).shadowRoot?.activeElement as HTMLElement | null | undefined)?.dataset['key'];
const layout = (c: HTMLElement): string | undefined =>
  grid(c).shadowRoot?.querySelector<HTMLElement>('.grid')?.dataset['layout'];
const ready = async (c: HTMLElement): Promise<void> => {
  await grid(c).updateComplete;
};

// ---- Looks ----

export const NarrowWeeksDown: Story = {
  play: async ({ canvasElement }) => {
    await ready(canvasElement);
    await expect(layout(canvasElement)).toBe('down');
    await expect(grid(canvasElement).shadowRoot?.querySelectorAll('[role="row"]').length).toBe(14);
    await expect(cellEls(canvasElement)).toHaveLength(91);
    // Nothing reaches past the width: no sideways scroll at 360 px.
    await expect(grid(canvasElement).scrollWidth).toBeLessThanOrEqual(360);
  },
};
export const WideWeeksAcross: Story = {
  args: { width: 720 },
  play: async ({ canvasElement }) => {
    await ready(canvasElement);
    await expect(layout(canvasElement)).toBe('across');
    await expect(grid(canvasElement).shadowRoot?.querySelectorAll('[role="row"]').length).toBe(7);
  },
};
export const FewWeeksFitAcrossAtPhoneWidth: Story = {
  args: { cells: days(56).map((c) => ({ ...c, column: c.column - 8 })), selected: null },
  play: async ({ canvasElement }) => {
    await ready(canvasElement);
    // Only the last five weeks: they all fit across 360 px.
    await expect(layout(canvasElement)).toBe('across');
  },
};
export const Selected: Story = {
  play: async ({ canvasElement }) => {
    await expect(cell(canvasElement, 'd60').getAttribute('aria-selected')).toBe('true');
    await expect(
      cellEls(canvasElement).filter((e) => e.getAttribute('aria-selected') === 'true'),
    ).toHaveLength(1);
  },
};
export const NothingSelected: Story = { args: { selected: null } };
export const KeyHidden: Story = { args: { hideKey: true } };

// ---- States ----

export const ThreeStatesAreNotColourAlone: Story = {
  args: { width: 720 },
  play: async ({ canvasElement }) => {
    const style = (key: string): string =>
      getComputedStyle(cell(canvasElement, key)).borderTopStyle;
    await expect(style('d60')).toBe('solid');
    await expect(style('d90')).toBe('dashed');
    await expect(style('d00')).toBe('dotted');
    await expect(style('d50')).toBe('double');
    // Each carries its own mark and its state in its name.
    await expect(cell(canvasElement, 'd90').textContent.trim()).toBe('≥2');
    await expect(cell(canvasElement, 'd00').getAttribute('aria-label')).toMatch(/not known/i);
    await expect(cell(canvasElement, 'd90').getAttribute('aria-label')).toMatch(/provisional/i);
  },
};
export const NotKnownIsNeverZero: Story = {
  args: {
    // The app sends a zero and a shade with a not-known day: the grid still says "?".
    cells: [
      {
        key: 'a',
        row: 0,
        column: 0,
        state: 'not-known',
        mark: '0',
        level: 4,
        label: 'Mon: not known.',
      },
      {
        key: 'b',
        row: 1,
        column: 0,
        state: 'confirmed',
        mark: '0',
        level: 0,
        label: 'Tue: confirmed, 0 puffs.',
      },
      {
        key: 'c',
        row: 2,
        column: 0,
        state: 'provisional',
        label: 'Wed: provisional, none seen yet.',
      },
    ],
    selected: null,
  },
  play: async ({ canvasElement }) => {
    await expect(cell(canvasElement, 'a').textContent.trim()).toBe('?');
    await expect(cell(canvasElement, 'a').dataset['level']).toBe('0');
    await expect(cell(canvasElement, 'b').textContent.trim()).toBe('0');
    await expect(cell(canvasElement, 'c').textContent.trim()).toBe('…');
  },
};
export const AmendedAndUpdated: Story = {
  args: { width: 720 },
  play: async ({ canvasElement }) => {
    await expect(cell(canvasElement, 'd50').hasAttribute('data-amended')).toBe(true);
    await expect(cell(canvasElement, 'd70').querySelector('.dot')).not.toBeNull();
  },
};
export const WholeWeekNotKnown: Story = {
  args: { cells: days(21), selected: null },
  play: async ({ canvasElement }) => {
    const unknown = cellEls(canvasElement).filter((e) => e.dataset['state'] === 'not-known');
    await expect(unknown).toHaveLength(14);
    for (const el of unknown) await expect(el.textContent.trim()).toBe('?');
  },
};
export const RecordStartsMidWeek: Story = {
  args: {
    cells: days(0).filter((c) => !(c.column === 0 && c.row < 3)),
    selected: null,
  },
  play: async ({ canvasElement }) => {
    await expect(cellEls(canvasElement)).toHaveLength(88);
  },
};
export const TwoTones: Story = {
  args: { cells: days(0, 3), selected: null, hideKey: true },
  render: (a) =>
    html`<pb-grid label="Controller" .cells=${days()} .rows=${WEEKDAYS} hide-key></pb-grid>
      <pb-grid
        label="Rescue"
        style="--pb-grid-tone: var(--pb-color-warn); --pb-grid-tone-text: var(--pb-color-bg); margin-top: 16px"
        .cells=${a.cells}
        .rows=${WEEKDAYS}
        hide-key
      ></pb-grid>`,
};

// ---- Keyboard ----

export const OneTabStop: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await ready(canvasElement);
    const stops = cellEls(canvasElement).filter((e) => e.tabIndex === 0);
    await expect(stops).toHaveLength(1);
    await expect(stops[0]?.dataset['key']).toBe('d60');
    await expect(grid(canvasElement).shadowRoot?.querySelector('[role="grid"]')).not.toBeNull();
  },
};
export const ArrowsMoveFocusNotSelection: Story = {
  tags: ['no-visual'],
  args: { width: 720 },
  play: async ({ canvasElement }) => {
    await ready(canvasElement);
    cell(canvasElement, 'd60').focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(focused(canvasElement)).toBe('d61');
    await userEvent.keyboard('{ArrowRight}');
    await expect(focused(canvasElement)).toBe('d68');
    await userEvent.keyboard('{ArrowUp}{ArrowLeft}');
    await expect(focused(canvasElement)).toBe('d60');
    // Still the one selected.
    await expect(cell(canvasElement, 'd60').getAttribute('aria-selected')).toBe('true');
    await expect(cell(canvasElement, 'd61').tabIndex).toBe(-1);
  },
};
export const ArrowsFollowWhatIsDrawnWhenNarrow: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await ready(canvasElement);
    await expect(layout(canvasElement)).toBe('down');
    cell(canvasElement, 'd60').focus();
    // Weeks go down: right is the next day, down is the same weekday a week on.
    await userEvent.keyboard('{ArrowRight}');
    await expect(focused(canvasElement)).toBe('d61');
    await userEvent.keyboard('{ArrowDown}');
    await expect(focused(canvasElement)).toBe('d68');
  },
};
export const HomeEndAndCorners: Story = {
  tags: ['no-visual'],
  args: { width: 720 },
  play: async ({ canvasElement }) => {
    await ready(canvasElement);
    cell(canvasElement, 'd60').focus();
    await userEvent.keyboard('{End}');
    await expect(focused(canvasElement)).toBe('d88');
    await userEvent.keyboard('{Home}');
    await expect(focused(canvasElement)).toBe('d04');
    await userEvent.keyboard('{Control>}{End}{/Control}');
    await expect(focused(canvasElement)).toBe('d90');
    await userEvent.keyboard('{Control>}{Home}{/Control}');
    await expect(focused(canvasElement)).toBe('d00');
  },
};
export const StaysAtAnEdge: Story = {
  tags: ['no-visual'],
  args: { width: 720 },
  play: async ({ canvasElement }) => {
    await ready(canvasElement);
    cell(canvasElement, 'd00').focus();
    await userEvent.keyboard('{ArrowUp}{ArrowLeft}');
    await expect(focused(canvasElement)).toBe('d00');
  },
};
export const WrapReadsInTimeOrder: Story = {
  tags: ['no-visual'],
  args: { width: 720, wrap: true },
  play: async ({ canvasElement }) => {
    await ready(canvasElement);
    cell(canvasElement, 'd62').focus();
    await userEvent.keyboard('{ArrowDown}'.repeat(2));
    await expect(focused(canvasElement)).toBe('d64');
    cell(canvasElement, 'd62').focus();
    await userEvent.keyboard('{ArrowDown}'.repeat(5));
    // Sunday of the week, then on to the next Monday.
    await expect(focused(canvasElement)).toBe('d67');
  },
};
export const EnterAndSpaceSelect: Story = {
  tags: ['no-visual'],
  args: { width: 720 },
  play: async ({ canvasElement }) => {
    await ready(canvasElement);
    const seen = fn();
    grid(canvasElement).addEventListener('pb-select', (e) => {
      seen((e as CustomEvent<{ key: string }>).detail.key);
    });
    cell(canvasElement, 'd60').focus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(seen).not.toHaveBeenCalled();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(seen).toHaveBeenLastCalledWith('d61'));
    await userEvent.keyboard('{ArrowDown} ');
    await waitFor(() => expect(seen).toHaveBeenLastCalledWith('d62'));
    await expect(grid(canvasElement).selected).toBe('d62');
    await userEvent.click(cell(canvasElement, 'd40'));
    await waitFor(() => expect(seen).toHaveBeenLastCalledWith('d40'));
  },
};
export const RovingFocusStaysWhenTheLayoutTurns: Story = {
  tags: ['no-visual'],
  args: { width: 720 },
  play: async ({ canvasElement }) => {
    await ready(canvasElement);
    cell(canvasElement, 'd60').focus();
    const host = grid(canvasElement).parentElement;
    if (!host) throw new Error('no wrapper');
    host.style.width = '360px';
    await waitFor(() => expect(layout(canvasElement)).toBe('down'));
    await waitFor(() => expect(focused(canvasElement)).toBe('d60'));
  },
};
