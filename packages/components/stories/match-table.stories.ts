import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import '../src/match-table/index.ts';
import feltNight from '@djwirzz/tokens/felt-night.css?raw';
import type { MatchLayout, MatchSide, MatchStatus } from '../src/match-table/index.ts';

interface Args {
  sides: [MatchSide, MatchSide];
  score: [number, number];
  raceTo: number;
  status: MatchStatus;
  winner: string | null;
  breaker: string | null;
  canScore: string[];
  canUndo: boolean;
  canConfirm: boolean;
  canDispute: boolean;
  busy: boolean;
  layout: MatchLayout;
  band: string;
  footer: string;
  mode: 'default' | 'felt-night' | 'tournament';
  width: number;
}

// The workshop loads only the holdfast theme, so the tournament layer is read from felt-night's own
// CSS (ADR 0017) and added as a rule, not copied by hand; the attribute on the root switches it on.
const tournamentRule = /:root\[data-mode='tournament'\] \{[^}]*\}/.exec(feltNight)?.[0] ?? '';

// The tournament accent is made for felt-night's dark page (ADR 0017), so those stories also take
// felt-night's own colours on their wrapper, the way the crapless stories take the seat palette.
const feltNightColours = [...feltNight.matchAll(/--pb-color-[a-z0-9-]+: #[0-9a-f]{6};/gi)]
  .map((m) => m[0])
  .join(' ');

const sides: [MatchSide, MatchSide] = [
  { id: 'sam', name: 'Sam' },
  { id: 'dan', name: 'DJW' },
];

const events = { rack: fn(), undo: fn(), confirm: fn(), dispute: fn() };

const meta: Meta<Args> = {
  title: 'Components/Match table',
  component: 'pb-match-table',
  tags: ['status:prototype'],
  args: {
    sides,
    score: [3, 2],
    raceTo: 7,
    status: 'inProgress',
    winner: null,
    breaker: 'dan',
    canScore: ['sam', 'dan'],
    canUndo: true,
    canConfirm: false,
    canDispute: false,
    busy: false,
    layout: 'landscape',
    band: '',
    footer: '',
    mode: 'default',
    width: 760,
  },
  render: (a) => {
    let style = document.getElementById('tournament-layer');
    if (!style) {
      style = document.createElement('style');
      style.id = 'tournament-layer';
      style.textContent = tournamentRule;
      document.head.append(style);
    }
    // The mode lives on the root (ADR 0017); every story here sets it, so none leaks into the next.
    if (a.mode === 'tournament') document.documentElement.dataset['mode'] = 'tournament';
    else delete document.documentElement.dataset['mode'];
    return html`<div
      style="width:${a.width}px;height:${a.layout === 'portrait' ? 640 : 380}px;${a.mode === 'default' ? '' : `${feltNightColours} color-scheme:dark;`}"
    >
      <pb-match-table
        style="height:100%"
        .sides=${a.sides}
        .score=${a.score}
        race-to=${a.raceTo}
        status=${a.status}
        winner=${a.winner ?? ''}
        breaker=${a.breaker ?? ''}
        .canScore=${a.canScore}
        ?can-undo=${a.canUndo}
        ?can-confirm=${a.canConfirm}
        ?can-dispute=${a.canDispute}
        ?busy=${a.busy}
        layout=${a.layout}
        @pb-rack-won=${events.rack}
        @pb-undo=${events.undo}
        @pb-confirm=${events.confirm}
        @pb-dispute=${events.dispute}
      >
        ${a.band === '' ? '' : html`<div slot="band">${a.band}</div>`}
        ${a.footer === '' ? '' : html`<div slot="footer">${a.footer}</div>`}
      </pb-match-table>
    </div>`;
  },
};

export default meta;
type Story = StoryObj<Args>;

const table = (canvas: HTMLElement): HTMLElementTagNameMap['pb-match-table'] => {
  const found = canvas.querySelector('pb-match-table');
  if (!found) throw new Error('no pb-match-table in the story');
  return found;
};
const buttons = (canvas: HTMLElement): HTMLElement[] => [
  ...(table(canvas).shadowRoot?.querySelectorAll<HTMLElement>('pb-button') ?? []),
];
const button = (canvas: HTMLElement, text: string): HTMLElement => {
  const found = buttons(canvas).find((b) => b.textContent.trim() === text);
  if (!found) throw new Error(`no button "${text}"`);
  return found;
};
const spoken = (canvas: HTMLElement): string =>
  table(canvas).shadowRoot?.querySelector('[role="status"]')?.textContent.trim() ?? '';
const reset = (): void => {
  for (const spy of Object.values(events)) spy.mockClear();
};

export const InProgress: Story = {
  play: async ({ canvasElement }) => {
    reset();
    const root = table(canvasElement).shadowRoot;
    await expect(root?.textContent).toContain('Race to 7');
    await expect(root?.textContent).toContain('Rack 6');
    await expect(root?.textContent).toContain('DJW breaks');
    await userEvent.click(button(canvasElement, 'DJW won the rack'));
    await expect(events.rack).toHaveBeenCalledTimes(1);
    const event = events.rack.mock.calls[0]?.[0] as CustomEvent<{ side: string }>;
    await expect(event.detail).toEqual({ side: 'dan' });
    await expect(event.bubbles && event.composed).toBe(true);
    await userEvent.click(button(canvasElement, 'Undo last rack'));
    await expect(events.undo).toHaveBeenCalledTimes(1);
  },
};

export const Buttons56px: Story = {
  name: 'Targets are at least 56 px',
  play: async ({ canvasElement }) => {
    for (const b of buttons(canvasElement)) {
      const { height, width } = b.getBoundingClientRect();
      await expect(height).toBeGreaterThanOrEqual(56);
      await expect(width).toBeGreaterThanOrEqual(56);
    }
  },
};

export const HammerHill: Story = { args: { score: [6, 6], breaker: 'sam' } };

export const NoBreaker: Story = {
  args: { breaker: null },
  play: async ({ canvasElement }) => {
    await expect(table(canvasElement).shadowRoot?.textContent).not.toContain('breaks');
  },
};

export const OnlyOneSideMayScore: Story = {
  args: { canScore: ['sam'], canUndo: false },
  play: async ({ canvasElement }) => {
    reset();
    await userEvent.click(button(canvasElement, 'DJW won the rack'));
    await expect(events.rack).not.toHaveBeenCalled();
    await userEvent.click(button(canvasElement, 'Sam won the rack'));
    await expect(events.rack).toHaveBeenCalledTimes(1);
  },
};

export const ReadOnly: Story = {
  args: { canScore: [], canUndo: false },
  play: async ({ canvasElement }) => {
    reset();
    for (const b of buttons(canvasElement)) await userEvent.click(b);
    await expect(events.rack).not.toHaveBeenCalled();
  },
};

export const Busy: Story = {
  args: { busy: true },
  play: async ({ canvasElement }) => {
    reset();
    for (const b of buttons(canvasElement)) await userEvent.click(b);
    await expect(events.rack).not.toHaveBeenCalled();
    await expect(events.undo).not.toHaveBeenCalled();
  },
};

export const Provisional: Story = {
  args: {
    score: [3, 7],
    status: 'provisional',
    winner: 'dan',
    canScore: ['sam', 'dan'],
    canConfirm: true,
    canDispute: true,
  },
  play: async ({ canvasElement }) => {
    reset();
    const root = table(canvasElement).shadowRoot;
    await expect(root?.textContent).toContain('Provisional: DJW wins 7–3');
    await expect(root?.textContent).toContain('✓ Winner');
    await expect(buttons(canvasElement).map((b) => b.textContent.trim())).toEqual([
      'Confirm result',
      'Dispute',
      'Undo last rack',
    ]);
    await userEvent.click(button(canvasElement, 'Confirm result'));
    await userEvent.click(button(canvasElement, 'Dispute'));
    await expect(events.confirm).toHaveBeenCalledTimes(1);
    await expect(events.dispute).toHaveBeenCalledTimes(1);
    await expect(events.rack).not.toHaveBeenCalled();
  },
};

export const ProvisionalReadOnly: Story = {
  args: { score: [3, 7], status: 'provisional', winner: 'dan', canScore: [], canUndo: false },
  play: async ({ canvasElement }) => {
    await expect(buttons(canvasElement)).toHaveLength(0);
    await expect(table(canvasElement).shadowRoot?.textContent).toContain('Provisional');
  },
};

export const Confirmed: Story = {
  args: { score: [3, 7], status: 'confirmed', winner: 'dan', canUndo: true },
  play: async ({ canvasElement }) => {
    await expect(table(canvasElement).shadowRoot?.textContent).toContain('Final: DJW wins 7–3');
    await expect(buttons(canvasElement)).toHaveLength(0);
  },
};

export const SpeaksOnChange: Story = {
  play: async ({ canvasElement }) => {
    const el = table(canvasElement);
    await expect(spoken(canvasElement)).toBe('');
    el.score = [4, 2];
    await waitFor(() => expect(spoken(canvasElement)).toBe('Sam 4, DJW 2. Race to 7.'));
    el.score = [4, 2];
    el.status = 'provisional';
    el.winner = 'sam';
    el.score = [7, 2];
    await waitFor(() => expect(spoken(canvasElement)).toBe('Provisional result: Sam wins 7 to 2.'));
    await expect(el.shadowRoot?.querySelector('[role="status"]')?.getAttribute('aria-live')).toBe(
      'polite',
    );
  },
};

export const BandAndFooter: Story = {
  args: {
    band: 'Round 2 · vs Sam Lee · race to 7',
    footer: 'Director: Dan',
    canScore: ['dan'],
  },
  play: async ({ canvasElement }) => {
    const root = table(canvasElement).shadowRoot;
    await waitFor(() => expect(root?.querySelector('.band')?.hasAttribute('hidden')).toBe(false));
    await waitFor(() => expect(root?.querySelector('.footer')?.hasAttribute('hidden')).toBe(false));
  },
};

export const NoBandNoFooter: Story = {
  play: async ({ canvasElement }) => {
    const root = table(canvasElement).shadowRoot;
    await expect(root?.querySelector('.band')?.hasAttribute('hidden')).toBe(true);
    await expect(root?.querySelector('.footer')?.hasAttribute('hidden')).toBe(true);
  },
};

export const FeltNight: Story = {
  args: { mode: 'felt-night', canScore: ['dan'] },
};

export const TournamentMode: Story = {
  args: {
    mode: 'tournament',
    band: 'Round 2 · vs Sam Lee · race to 7',
    canScore: ['dan'],
  },
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dataset['mode']).toBe('tournament');
    const band = table(canvasElement).shadowRoot?.querySelector('.band');
    if (!band) throw new Error('no band');
    await waitFor(() =>
      expect(getComputedStyle(band).borderBottomColor).toBe('rgb(159, 184, 255)'),
    );
  },
};

export const Portrait: Story = {
  args: {
    layout: 'portrait',
    width: 390,
    band: 'Round 2 · vs Sam Lee',
    canScore: ['dan'],
  },
};

export const PortraitProvisional: Story = {
  args: {
    layout: 'portrait',
    width: 390,
    mode: 'tournament',
    band: 'Final · race to 9',
    score: [4, 9],
    raceTo: 9,
    status: 'provisional',
    winner: 'dan',
    canConfirm: true,
    canDispute: true,
    canUndo: false,
  },
};

export const NarrowLandscape: Story = { args: { width: 568, layout: 'landscape' } };

export const LongNames: Story = {
  args: {
    sides: [
      { id: 'a', name: 'Alexandria Ocasio-Cortez' },
      { id: 'b', name: '👨‍👩‍👧‍👦 The Rackettes' },
    ],
    canScore: ['a', 'b'],
  },
};
