/**
 * JSX types for every `pb-*` element in React 19 (ADR 0016). Types only: an app loads it with
 * `import type {} from '@djwirzz/components/react';`. It registers no element, and the index does
 * not import it, so an app without React never needs React's types.
 *
 * Each prop's type is picked from the element's own class. Where the class says `string` for an
 * option with a fixed set of values, the set is written out here. Props that carry the app's data
 * stay as the class declares them.
 */
import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import type { PbAmountStepper } from './amount-stepper/amount-stepper.ts';
import type { PbAnnouncer } from './announcer/announcer.ts';
import type { PbBall } from './ball/ball.ts';
import type { PbBidPicker } from './bid-picker/bid-picker.ts';
import type { PbButton } from './button/button.ts';
import type { PbCard } from './card/card.ts';
import type { PbCheckbox } from './checkbox/checkbox.ts';
import type { PbChipStrip } from './chip/chip-strip.ts';
import type { PbChip } from './chip/chip.ts';
import type { ChipLook, StripWrap } from './chip/rules.ts';
import type { PbChoiceGroup } from './choice-group/choice-group.ts';
import type { PbChoice } from './choice-group/choice.ts';
import type { PbConfirmButton } from './confirm-button/confirm-button.ts';
import type { PbCountdown } from './countdown/countdown.ts';
import type { PbDial } from './dial/dial.ts';
import type { PbField } from './field/field.ts';
import type { PbFreshness } from './freshness/freshness.ts';
import type { PbGrid } from './grid/grid.ts';
import type { PbHand } from './hand/hand.ts';
import type { PbInviteLink } from './invite-link/invite-link.ts';
import type { PbJoinForm } from './join-form/join-form.ts';
import type { PbLivePrice } from './live-price/live-price.ts';
import type { PbMatchTable } from './match-table/match-table.ts';
import type { MatchLayout, MatchStatus } from './match-table/rules.ts';
import type { PbRing } from './ring/ring.ts';
import type { PbScoreBoard } from './score-board/score-board.ts';
import type { PbScoreRow } from './score-row/score-row.ts';
import type { PbSeatRing } from './seat-ring/seat-ring.ts';
import type { PbSeat } from './seat/seat.ts';
import type { PbSheet } from './sheet/sheet.ts';
import type { PbStatePill } from './state-pill/state-pill.ts';
import type { PbStatusBanner } from './status-banner/status-banner.ts';
import type { PbSwitch } from './switch/switch.ts';
import type { PbTrick } from './trick/trick.ts';

/** React's usual element props (`ref`, `key`, `children`, `className`, …) and the element's own. */
type Part<Props> = Omit<DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>, keyof Props> &
  Props;

/** The named properties of an element, all optional. */
type Props<Element, Names extends keyof Element> = Partial<Pick<Element, Names>>;

type ButtonVariant = 'primary' | 'secondary' | 'quiet';

declare module 'react' {
  // React declares `JSX` as a namespace, so adding to it takes one.
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'pb-amount-stepper': Part<
        Props<
          PbAmountStepper,
          | 'value'
          | 'step'
          | 'min'
          | 'max'
          | 'removable'
          | 'chips'
          | 'label'
          | 'disabled'
          | 'pending'
          | 'display'
        >
      >;
      'pb-announcer': Part<Props<PbAnnouncer, 'visible' | 'clearAfter'>>;
      'pb-ball': Part<Props<PbBall, 'name' | 'suit'>>;
      'pb-bid-picker': Part<Props<PbBidPicker, 'legal' | 'busy' | 'reason' | 'disabled'>>;
      'pb-button': Part<
        Props<PbButton, 'disabled' | 'loading' | 'name' | 'value'> & {
          type?: 'button' | 'submit' | 'reset';
          variant?: ButtonVariant;
        }
      >;
      'pb-card': Part<
        Props<PbCard, 'rank' | 'suit' | 'selected' | 'disabled'> & {
          face?: 'up' | 'down';
          size?: 'hand' | 'trick' | 'mini';
          state?: 'none' | 'winner' | 'lead';
        }
      >;
      'pb-checkbox': Part<Props<PbCheckbox, 'checked' | 'disabled' | 'name' | 'value'>>;
      'pb-chip': Part<Props<PbChip, 'disabled' | 'label' | 'circledText'> & { look?: ChipLook }>;
      'pb-chip-strip': Part<Props<PbChipStrip, 'label' | 'emptyText'> & { wrap?: StripWrap }>;
      'pb-choice': Part<Props<PbChoice, 'value' | 'disabled'>>;
      'pb-choice-group': Part<Props<PbChoiceGroup, 'value' | 'name' | 'disabled'>>;
      // The two labels are written as attributes, not as `confirmLabel` and `cancelLabel`.
      'pb-confirm-button': Part<
        Props<PbConfirmButton, 'disabled' | 'loading' | 'timeout'> & {
          variant?: ButtonVariant;
          'confirm-label'?: string;
          'cancel-label'?: string;
        }
      >;
      'pb-countdown': Part<
        Props<PbCountdown, 'target' | 'from' | 'mode' | 'state' | 'ended' | 'announceAt' | 'now'>
      >;
      'pb-dial': Part<
        Props<
          PbDial,
          | 'cycle'
          | 'value'
          | 'origin'
          | 'arcFrom'
          | 'arcTo'
          | 'marks'
          | 'labels'
          | 'ticks'
          | 'major'
          | 'tone'
          | 'summary'
          | 'size'
          | 'stale'
        >
      >;
      'pb-field': Part<
        Props<
          PbField,
          | 'label'
          | 'hint'
          | 'error'
          | 'type'
          | 'name'
          | 'value'
          | 'placeholder'
          | 'required'
          | 'disabled'
          | 'readonly'
          | 'inputmode'
          | 'autocomplete'
          | 'pattern'
          | 'minlength'
          | 'maxlength'
          | 'min'
          | 'max'
          | 'step'
        >
      >;
      'pb-freshness': Part<
        Props<
          PbFreshness,
          'asOf' | 'state' | 'staleAfter' | 'label' | 'ageText' | 'showAge' | 'now'
        >
      >;
      'pb-grid': Part<
        Props<
          PbGrid,
          | 'cells'
          | 'rows'
          | 'columns'
          | 'selected'
          | 'wrap'
          | 'label'
          | 'layout'
          | 'hideKey'
          | 'keyWords'
        >
      >;
      'pb-hand': Part<
        Props<PbHand, 'cards' | 'legal' | 'choose' | 'disabled' | 'reason' | 'turn'> & {
          mode?: 'play' | 'choose';
        }
      >;
      'pb-invite-link': Part<
        Props<PbInviteLink, 'url' | 'title' | 'label' | 'linkLabel' | 'copiedLabel'>
      >;
      'pb-join-form': Part<
        Props<PbJoinForm, 'value' | 'label' | 'submitLabel' | 'loading' | 'error'>
      >;
      'pb-live-price': Part<
        Props<
          PbLivePrice,
          | 'value'
          | 'empty'
          | 'label'
          | 'emptyText'
          | 'state'
          | 'outcome'
          | 'announce'
          | 'announcement'
        >
      >;
      'pb-match-table': Part<
        Props<
          PbMatchTable,
          | 'sides'
          | 'score'
          | 'raceTo'
          | 'winner'
          | 'breaker'
          | 'canScore'
          | 'canUndo'
          | 'canConfirm'
          | 'canDispute'
          | 'busy'
          | 'label'
        > & {
          status?: MatchStatus;
          layout?: MatchLayout;
          'race-to'?: number;
          'can-undo'?: boolean;
          'can-confirm'?: boolean;
          'can-dispute'?: boolean;
          'onpb-rack-won'?: (event: CustomEvent<{ side: string }>) => void;
          'onpb-undo'?: (event: Event) => void;
          'onpb-confirm'?: (event: Event) => void;
          'onpb-dispute'?: (event: Event) => void;
        }
      >;
      'pb-ring': Part<Props<PbRing, 'remaining' | 'tone' | 'lowAt' | 'eased' | 'summary'>>;
      'pb-score-board': Part<
        Props<PbScoreBoard, 'rows' | 'target' | 'you' | 'winner' | 'heading' | 'lastHand'>
      >;
      'pb-score-row': Part<
        Props<PbScoreRow, 'label' | 'value' | 'change' | 'target' | 'display' | 'quiet'>
      >;
      'pb-seat': Part<
        Props<
          PbSeat,
          | 'name'
          | 'you'
          | 'colour'
          | 'away'
          | 'sittingOut'
          | 'dealer'
          | 'acting'
          | 'partner'
          | 'cards'
          | 'status'
        > & { layout?: 'row' | 'compact' }
      >;
      'pb-seat-ring': Part<Props<PbSeatRing, 'seats' | 'you' | 'players' | 'acting' | 'dealer'>>;
      'pb-sheet': Part<
        Props<PbSheet, 'open' | 'label' | 'headingLevel' | 'closeLabel' | 'hideClose'> & {
          placement?: 'auto' | 'bottom' | 'side' | 'center' | 'top' | 'orientation';
        }
      >;
      'pb-state-pill': Part<Props<PbStatePill, 'state' | 'label'>>;
      'pb-status-banner': Part<Props<PbStatusBanner, 'status' | 'label' | 'href' | 'slow'>>;
      'pb-switch': Part<Props<PbSwitch, 'checked' | 'disabled' | 'pending' | 'name' | 'value'>>;
      'pb-trick': Part<
        Props<
          PbTrick,
          'plays' | 'names' | 'you' | 'seats' | 'lead' | 'winner' | 'last' | 'hideNames'
        >
      >;
    }
  }
}
