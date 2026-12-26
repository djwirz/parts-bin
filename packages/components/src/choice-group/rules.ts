// The rules behind pb-choice-group (briefs/choice-group.md): pure, so they are tested without a page.
// Radio-group keys: arrows move and choose, wrapping at the ends and skipping disabled choices;
// Home and End go to the first and last enabled choice.

export const MIN_CHOICES = 2;
export const MAX_CHOICES = 4;

export interface ChoiceState {
  value: string;
  disabled: boolean;
}

/** The index a key moves to, or undefined if the key is not one of the group's or nothing is enabled. */
export function targetIndex(
  key: string,
  from: number,
  choices: readonly ChoiceState[],
): number | undefined {
  const n = choices.length;
  const enabled = (i: number): boolean => choices[i]?.disabled === false;
  const step = (dir: 1 | -1): number | undefined => {
    for (let k = 1; k <= n; k++) {
      const i = (((from + dir * k) % n) + n) % n;
      if (enabled(i)) return i;
    }
    return undefined;
  };
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return step(1);
    case 'ArrowLeft':
    case 'ArrowUp':
      return step(-1);
    case 'Home':
      return choices.findIndex((_, i) => enabled(i)) >= 0
        ? choices.findIndex((_, i) => enabled(i))
        : undefined;
    case 'End': {
      for (let i = n - 1; i >= 0; i--) if (enabled(i)) return i;
      return undefined;
    }
    default:
      return undefined;
  }
}

/** The one choice that is a tab stop: the chosen one, else the first enabled one. */
export function tabStop(value: string, choices: readonly ChoiceState[]): number {
  const chosen = choices.findIndex((c) => c.value === value && !c.disabled);
  if (value !== '' && chosen >= 0) return chosen;
  return choices.findIndex((c) => !c.disabled);
}

/** Whether the number of choices is one the brief allows (two to four). */
export function countIsOk(count: number): boolean {
  return count >= MIN_CHOICES && count <= MAX_CHOICES;
}
