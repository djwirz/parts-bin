import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, waitFor } from 'storybook/test';
import '../src/score-board/index.ts';
import '../src/announcer/index.ts';

interface Row {
  label: string;
  value: number | null;
  change?: number | null;
}
interface Args {
  rows: Row[];
  target: number | null;
  you: number | null;
  winner: number | null;
  lastHand: string;
}

const meta: Meta<Args> = {
  title: 'Components/Score board',
  component: 'pb-score-board',
  tags: ['status:prototype'],
  args: {
    rows: [
      { label: 'Your team', value: 24, change: 6 },
      { label: 'Them', value: 18, change: 2 },
    ],
    target: 40,
    you: 0,
    winner: null,
    lastHand: 'Bid six hearts, made with eight tricks',
  },
  render: (a) =>
    html`<div style="max-width:340px">
      <pb-score-board
        .rows=${a.rows}
        .target=${a.target}
        .you=${a.you}
        .winner=${a.winner}
        last-hand=${a.lastHand}
      ></pb-score-board>
    </div>`,
};

export default meta;
type Story = StoryObj<Args>;

const board = (canvas: HTMLElement): HTMLElementTagNameMap['pb-score-board'] => {
  const found = canvas.querySelector('pb-score-board');
  if (!found) throw new Error('no pb-score-board in the story');
  return found;
};
/** The board's own text and the text inside each of its rows. */
const text = (canvas: HTMLElement): string => {
  const root = board(canvas).shadowRoot;
  const rows = [...(root?.querySelectorAll('pb-score-row') ?? [])];
  return [root?.textContent ?? '', ...rows.map((r) => r.shadowRoot?.textContent ?? '')].join(' ');
};
const rowCount = (canvas: HTMLElement): number =>
  board(canvas).shadowRoot?.querySelectorAll('pb-score-row').length ?? 0;

export const MidGame: Story = {
  play: async ({ canvasElement }) => {
    await expect(rowCount(canvasElement)).toBe(2);
    await expect(text(canvasElement)).toContain('First to 40');
    await expect(text(canvasElement)).toContain('Bid six hearts, made with eight tricks');
    // The person's own side is a list item marked as theirs, and says so in words.
    await expect(text(canvasElement)).toContain('Your side');
  },
};
export const NegativeScore: Story = {
  args: {
    rows: [
      { label: 'Your team', value: -6, change: -20 },
      { label: 'Them', value: 12, change: 0 },
    ],
    lastHand: 'Bid six hearts alone, missed',
  },
  play: async ({ canvasElement }) => {
    await expect(text(canvasElement)).toContain('\u22126');
    await expect(text(canvasElement)).toContain('\u221220');
  },
};
export const Tied: Story = {
  args: {
    rows: [
      { label: 'Your team', value: 24, change: null },
      { label: 'Them', value: 24, change: null },
    ],
    lastHand: '',
  },
};
export const GameOver: Story = {
  args: {
    rows: [
      { label: 'Your team', value: 42, change: 6 },
      { label: 'Them', value: 18, change: 2 },
    ],
    winner: 0,
  },
  play: async ({ canvasElement }) => {
    await expect(text(canvasElement)).toContain('Winner');
    await expect(board(canvasElement).shadowRoot?.querySelectorAll('.winner').length).toBe(1);
  },
};
export const ThrowIn: Story = {
  args: {
    rows: [
      { label: 'Your team', value: 24, change: 0 },
      { label: 'Them', value: 18, change: 0 },
    ],
    lastHand: 'Everyone passed: thrown in',
  },
};
export const BeforeTheGameStarts: Story = {
  args: {
    rows: [
      { label: 'Your team', value: null },
      { label: 'Them', value: null },
    ],
    you: null,
    lastHand: '',
  },
  play: async ({ canvasElement }) => {
    await expect(text(canvasElement)).toContain('Not known');
    await expect(text(canvasElement)).not.toContain('Winner');
  },
};
export const ThreeRows: Story = {
  args: {
    rows: [
      { label: 'Team 1', value: 24, change: 6 },
      { label: 'Team 2', value: -3, change: -4 },
      { label: 'Team 3', value: 12, change: 0 },
    ],
    you: 1,
  },
};
export const ANarrowColumn: Story = {
  render: (a) =>
    html`<div style="width:240px">
      <pb-score-board
        .rows=${[
          { label: 'Bartholomew and Somebody Else', value: 24, change: 6 },
          { label: 'Them', value: 18, change: 2 },
        ]}
        .target=${a.target}
        last-hand=${a.lastHand}
      ></pb-score-board>
    </div>`,
};
/** Values and changes end at one edge down the board, whatever their length. */
export const ValuesLineUp: Story = {
  args: {
    rows: [
      { label: 'Your team', value: 5, change: 6 },
      { label: 'Them', value: -13, change: -20 },
    ],
  },
  play: async ({ canvasElement }) => {
    const rows = [...(board(canvasElement).shadowRoot?.querySelectorAll('pb-score-row') ?? [])];
    const edge = (selector: string): number[] =>
      rows.flatMap((r) => {
        const cell = r.shadowRoot?.querySelector(selector);
        return cell ? [Math.round(cell.getBoundingClientRect().right)] : [];
      });
    await expect(new Set(edge('.value')).size).toBe(1);
    await expect(new Set(edge('.change')).size).toBe(1);
  },
};

// Behaviour stories drive the board, so they have no stable picture to compare.

export const FirstDrawIsNotSaid: Story = {
  tags: ['no-visual'],
  render: (a) =>
    html`<pb-announcer clear-after="2000"></pb-announcer>
      <pb-score-board .rows=${a.rows} .target=${a.target}></pb-score-board>`,
  play: async ({ canvasElement }) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const region = canvasElement
      .querySelector('pb-announcer')
      ?.shadowRoot?.querySelector('[data-kind="polite"]');
    await expect(region?.textContent).toBe('');
  },
};

/** One sentence for the whole hand, not one line per row. */
export const AHandEndingIsSaidOnce: Story = {
  tags: ['no-visual'],
  render: (a) =>
    html`<pb-announcer clear-after="3000"></pb-announcer>
      <pb-score-board .rows=${a.rows} .target=${a.target}></pb-score-board>`,
  play: async ({ canvasElement }) => {
    const b = board(canvasElement);
    b.rows = [
      { label: 'Your team', value: 30, change: 6 },
      { label: 'Them', value: 20, change: 2 },
    ];
    const region = canvasElement
      .querySelector('pb-announcer')
      ?.shadowRoot?.querySelector('[data-kind="polite"]');
    await waitFor(() =>
      expect(region?.textContent).toBe('Your team, 30, plus 6. Them, 20, plus 2.'),
    );
    // Rows are quiet: nothing else was queued behind it.
    const quiet = [...(b.shadowRoot?.querySelectorAll('pb-score-row') ?? [])].every((r) =>
      r.hasAttribute('quiet'),
    );
    await expect(quiet).toBe(true);
  },
};
