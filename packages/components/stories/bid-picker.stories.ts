import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { html } from 'lit';
import { expect, fn, userEvent } from 'storybook/test';
import '../src/bid-picker/index.ts';
import type { LegalMove, Trump } from '../src/bid-picker/index.ts';

const SUITS: Trump[] = ['C', 'D', 'H', 'S', null];
const bid = (tricks: number, trump: Trump, alone = false): LegalMove => ({
  kind: 'bid',
  bid: { tricks, trump, alone },
  card: null,
  count: null,
});
const pass: LegalMove = { kind: 'pass', bid: null, card: null, count: null };

/** What the server lists at the opening: 1 to 10 in every trump, and alone at 10. */
const opening: LegalMove[] = [
  pass,
  ...Array.from({ length: 10 }, (_, i) => SUITS.map((t) => bid(i + 1, t))).flat(),
  ...SUITS.map((t) => bid(10, t, true)),
];
/** After 6 hearts: 7 to 10, and alone at 10. */
const afterSix = opening.filter((e) => e.kind === 'pass' || (e.bid?.tricks ?? 0) > 6);
/** After a plain 10, alone outranks it: every legal bid at 10 is alone. */
const afterPlainTen: LegalMove[] = [pass, ...SUITS.map((t) => bid(10, t, true))];
const passOnly: LegalMove[] = [pass];

interface Args {
  legal: LegalMove[] | null;
  busy: boolean;
  reason: string;
  disabled: boolean;
}

const meta: Meta<Args> = {
  title: 'Components/Bid picker',
  component: 'pb-bid-picker',
  tags: ['status:prototype'],
  args: { legal: opening, busy: false, reason: '', disabled: false },
  decorators: [(story) => html`<div style="width:360px">${story()}</div>`],
  render: (a) =>
    html`<pb-bid-picker
      .legal=${a.legal}
      ?busy=${a.busy}
      .reason=${a.reason}
      ?disabled=${a.disabled}
    ></pb-bid-picker>`,
};

export default meta;
type Story = StoryObj<Args>;

const picker = (canvas: HTMLElement): HTMLElementTagNameMap['pb-bid-picker'] => {
  const found = canvas.querySelector('pb-bid-picker');
  if (!found) throw new Error('no pb-bid-picker in the story');
  return found;
};
const root = (canvas: HTMLElement): ShadowRoot => {
  const found = picker(canvas).shadowRoot;
  if (!found) throw new Error('no shadow root');
  return found;
};
const control = (canvas: HTMLElement, id: string): HTMLButtonElement => {
  const found = root(canvas).querySelector<HTMLButtonElement>(`button[data-control="${id}"]`);
  if (!found) throw new Error(`no control "${id}"`);
  return found;
};
const blocked = (canvas: HTMLElement, id: string): boolean =>
  control(canvas, id).getAttribute('aria-disabled') === 'true';
const reason = (canvas: HTMLElement, id: string): string => {
  const described = control(canvas, id).getAttribute('aria-describedby');
  return (
    described === null ? '' : (root(canvas).getElementById(described)?.textContent ?? '')
  ).trim();
};
const spin = (canvas: HTMLElement): HTMLElement => {
  const found = root(canvas).querySelector<HTMLElement>('[role="spinbutton"]');
  if (!found) throw new Error('no spinbutton');
  return found;
};
const listen = (canvas: HTMLElement) => {
  const bids = fn();
  const passes = fn();
  picker(canvas).addEventListener('pb-bid', (event) => {
    bids((event as CustomEvent<{ bid: unknown }>).detail);
  });
  picker(canvas).addEventListener('pb-pass', () => {
    passes();
  });
  return { bids, passes };
};
const settle = async (canvas: HTMLElement): Promise<void> => {
  await picker(canvas).updateComplete;
};

export const Opening: Story = {
  play: async ({ canvasElement }) => {
    await expect(spin(canvasElement).getAttribute('aria-valuenow')).toBe('1');
    await expect(spin(canvasElement).getAttribute('aria-valuemax')).toBe('10');
    await expect(blocked(canvasElement, 'bid')).toBe(true);
    await expect(reason(canvasElement, 'bid')).toBe('Choose a trump first');
    await expect(blocked(canvasElement, 'pass')).toBe(false);
  },
};
export const AfterSixHearts: Story = {
  args: { legal: afterSix },
  play: async ({ canvasElement }) => {
    await expect(spin(canvasElement).getAttribute('aria-valuenow')).toBe('7');
    await expect(spin(canvasElement).getAttribute('aria-valuemin')).toBe('7');
    await expect(root(canvasElement).getElementById('range')?.textContent).toBe('Open: 7 to 10');
    await expect(blocked(canvasElement, 'lower')).toBe(true);
    await expect(reason(canvasElement, 'lower')).toBe('This is the lowest bid open');
  },
};
export const AfterAPlainTen: Story = {
  args: { legal: afterPlainTen },
  play: async ({ canvasElement }) => {
    // Alone is the only kind at 10: shown on and locked, and the trumps can still be chosen.
    const alone = control(canvasElement, 'alone');
    await expect(alone.getAttribute('aria-pressed')).toBe('true');
    await expect(alone.getAttribute('aria-disabled')).toBe('true');
    for (const id of ['trump-C', 'trump-D', 'trump-H', 'trump-S', 'trump-N']) {
      await expect(blocked(canvasElement, id)).toBe(false);
    }
    await expect(root(canvasElement).getElementById('range')?.textContent).toBe('Only 10 is open');
  },
};
export const PassOnly: Story = {
  args: { legal: passOnly },
  play: async ({ canvasElement }) => {
    await expect(blocked(canvasElement, 'pass')).toBe(false);
    await expect(blocked(canvasElement, 'bid')).toBe(true);
    await expect(blocked(canvasElement, 'trump-H')).toBe(true);
    await expect(reason(canvasElement, 'lower')).toBe('No bid is open to you');
  },
};
export const NotYourTurn: Story = {
  args: { legal: [] },
  play: async ({ canvasElement }) => {
    for (const id of ['lower', 'higher', 'trump-H', 'pass', 'bid']) {
      await expect(blocked(canvasElement, id)).toBe(true);
    }
  },
};
export const NotKnown: Story = {
  args: { legal: null },
  play: async ({ canvasElement }) => {
    await expect(root(canvasElement).getElementById('line')?.textContent).toBe(
      'Waiting for the table',
    );
    await expect(blocked(canvasElement, 'pass')).toBe(true);
    await expect(reason(canvasElement, 'pass')).toBe('Waiting for the table');
  },
};
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    await expect(reason(canvasElement, 'pass')).toBe('Not available now');
  },
};
export const Busy: Story = {
  args: { busy: true },
  play: async ({ canvasElement }) => {
    await expect(root(canvasElement).querySelector('.picker')?.getAttribute('aria-busy')).toBe(
      'true',
    );
    await expect(control(canvasElement, 'bid').textContent.trim()).toBe('Working\u2026');
    await expect(reason(canvasElement, 'pass')).toBe('Waiting for the table');
  },
};
export const Refused: Story = {
  args: { reason: 'That bid is no longer open. Someone bid higher.' },
  play: async ({ canvasElement }) => {
    await expect(root(canvasElement).querySelector('[role="alert"]')?.textContent).toBe(
      'That bid is no longer open. Someone bid higher.',
    );
  },
};
export const AloneAtTen: Story = {
  args: { legal: afterSix },
  render: (a) => html`<pb-bid-picker .legal=${a.legal}></pb-bid-picker>`,
  play: async ({ canvasElement }) => {
    await userEvent.click(control(canvasElement, 'higher'));
    await userEvent.click(control(canvasElement, 'higher'));
    await userEvent.click(control(canvasElement, 'higher'));
    await settle(canvasElement);
    await expect(control(canvasElement, 'alone').getAttribute('aria-pressed')).toBe('false');
  },
};

// Behaviour stories drive the picker, so they have no stable picture to compare.

export const ChoosingABidSendsOneListedBid: Story = {
  tags: ['no-visual'],
  args: { legal: afterSix },
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(control(canvasElement, 'higher')); // 8
    await userEvent.click(control(canvasElement, 'trump-H'));
    await settle(canvasElement);
    await expect(control(canvasElement, 'bid').textContent.trim()).toBe('Bid 8 hearts');
    await expect(control(canvasElement, 'trump-H').getAttribute('aria-pressed')).toBe('true');
    await userEvent.click(control(canvasElement, 'bid'));
    await expect(seen.bids).toHaveBeenCalledWith({ bid: { tricks: 8, trump: 'H', alone: false } });
    await expect(seen.bids).toHaveBeenCalledTimes(1);
    // The picker sends nothing itself and keeps the choice: a refusal leaves it in place.
    await expect(control(canvasElement, 'trump-H').getAttribute('aria-pressed')).toBe('true');
  },
};
export const AloneAtTenIsAnOption: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(spin(canvasElement)); // focus
    await userEvent.keyboard('{End}');
    await settle(canvasElement);
    await expect(spin(canvasElement).getAttribute('aria-valuenow')).toBe('10');
    await expect(control(canvasElement, 'alone').getAttribute('aria-pressed')).toBe('false');
    await userEvent.click(control(canvasElement, 'alone'));
    await userEvent.click(control(canvasElement, 'trump-N'));
    await settle(canvasElement);
    await expect(control(canvasElement, 'bid').textContent.trim()).toBe('Bid 10 no-trump alone');
    await userEvent.click(control(canvasElement, 'bid'));
    await expect(seen.bids).toHaveBeenCalledWith({ bid: { tricks: 10, trump: null, alone: true } });
  },
};
export const AloneAfterAPlainTenCanBeBid: Story = {
  tags: ['no-visual'],
  args: { legal: afterPlainTen },
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(control(canvasElement, 'trump-S'));
    await userEvent.click(control(canvasElement, 'alone')); // locked: a press does nothing
    await settle(canvasElement);
    await expect(control(canvasElement, 'alone').getAttribute('aria-pressed')).toBe('true');
    await userEvent.click(control(canvasElement, 'bid'));
    await expect(seen.bids).toHaveBeenCalledWith({ bid: { tricks: 10, trump: 'S', alone: true } });
  },
};
export const PassIsItsOwnEvent: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(control(canvasElement, 'pass'));
    await expect(seen.passes).toHaveBeenCalledTimes(1);
    await expect(seen.bids).not.toHaveBeenCalled();
  },
};
export const ABlockedControlDoesNothing: Story = {
  tags: ['no-visual'],
  args: { legal: passOnly },
  play: async ({ canvasElement }) => {
    const seen = listen(canvasElement);
    await userEvent.click(control(canvasElement, 'bid'));
    await userEvent.click(control(canvasElement, 'trump-H'));
    await expect(seen.bids).not.toHaveBeenCalled();
    // It stays in the tab order, so a keyboard user can land on it and hear why.
    control(canvasElement, 'bid').focus();
    await expect(root(canvasElement).activeElement).toBe(control(canvasElement, 'bid'));
  },
};
export const KeyboardStepsOverTheOpenNumbers: Story = {
  tags: ['no-visual'],
  args: { legal: afterSix },
  play: async ({ canvasElement }) => {
    await userEvent.click(spin(canvasElement));
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    await settle(canvasElement);
    await expect(spin(canvasElement).getAttribute('aria-valuenow')).toBe('9');
    await userEvent.keyboard('{Home}');
    await settle(canvasElement);
    await expect(spin(canvasElement).getAttribute('aria-valuenow')).toBe('7');
    await userEvent.keyboard('{ArrowDown}');
    await settle(canvasElement);
    await expect(spin(canvasElement).getAttribute('aria-valuenow')).toBe('7');
  },
};
export const ALegalThatChangesUnderAChoice: Story = {
  tags: ['no-visual'],
  play: async ({ canvasElement }) => {
    await userEvent.click(control(canvasElement, 'trump-C'));
    await settle(canvasElement);
    await expect(control(canvasElement, 'trump-C').getAttribute('aria-pressed')).toBe('true');
    // A new legal in which 1 is gone: the number moves up, and a trump that is no longer listed clears.
    picker(canvasElement).legal = afterSix.filter((e) => e.bid?.trump !== 'C');
    await settle(canvasElement);
    await expect(spin(canvasElement).getAttribute('aria-valuenow')).toBe('7');
    await expect(control(canvasElement, 'trump-C').getAttribute('aria-pressed')).toBe('false');
    await expect(blocked(canvasElement, 'trump-C')).toBe(true);
    await expect(reason(canvasElement, 'trump-C')).toBe('No clubs bid at 7');
  },
};
export const ResetGoesBackToTheLowestNumber: Story = {
  tags: ['no-visual'],
  args: { legal: afterSix },
  play: async ({ canvasElement }) => {
    await userEvent.click(control(canvasElement, 'higher'));
    await userEvent.click(control(canvasElement, 'trump-S'));
    picker(canvasElement).reset();
    await settle(canvasElement);
    await expect(spin(canvasElement).getAttribute('aria-valuenow')).toBe('7');
    await expect(control(canvasElement, 'trump-S').getAttribute('aria-pressed')).toBe('false');
  },
};
