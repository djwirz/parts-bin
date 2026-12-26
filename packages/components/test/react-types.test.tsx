// A type test (ADR 0016): `pnpm typecheck` compiles this file and nothing runs it. Each
// `@ts-expect-error` fails the typecheck if the wrong prop under it ever compiles.
import type {} from '../src/react.ts';
import type {} from '../src/index.ts';
import type { JSX } from 'react';

export const sample = (
  <>
    <pb-button type="submit" variant="quiet" loading name="action" value="bid" onClick={() => {}}>
      Place bid
    </pb-button>
    <pb-switch checked pending={false} name="sound" onChange={() => {}} />
    <pb-sheet open label="Rules" placement="center" headingLevel={2} onpb-close={() => {}}>
      <p>Text</p>
    </pb-sheet>
    <pb-confirm-button confirm-label="Again to leave" cancel-label="Staying" timeout={0} />
  </>
);

export const wrong = (
  <>
    {/* @ts-expect-error: not one of the variants */}
    <pb-button variant="loud" />
    {/* @ts-expect-error: checked is a boolean */}
    <pb-switch checked="yes" />
    {/* @ts-expect-error: the sheet has no such prop */}
    <pb-sheet isOpen />
  </>
);

// Every element the index registers is declared: a missing one is named in the error.
type Undeclared = Exclude<
  Extract<keyof HTMLElementTagNameMap, `pb-${string}`>,
  keyof JSX.IntrinsicElements
>;
export const allDeclared: [Undeclared] extends [never] ? true : Undeclared = true;
