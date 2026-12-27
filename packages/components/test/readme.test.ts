import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const components = readdirSync(new URL('../src/', import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

/** A component's name as a whole word, written `seat-ring` (or `pb-seat-ring`) or "seat ring". */
function mention(name: string): RegExp {
  return new RegExp(`(?<![a-z])${name.replaceAll('-', '[-\\s]')}(?![a-z])`, 'gi');
}

/** Longer names are taken out first, so that "seat ring" does not count as a mention of the seat. */
function isMentioned(name: string): boolean {
  const longer = components.filter((other) => other !== name && mention(name).test(other));
  const rest = longer.reduce((text, other) => text.replace(mention(other), ''), readme);
  return rest.search(mention(name)) !== -1;
}

describe('package README', () => {
  it('mentions every component in src', () => {
    const missing = components.filter((name) => !isMentioned(name));
    expect(
      missing,
      `packages/components/README.md does not mention: ${missing.join(', ')}`,
    ).toEqual([]);
  });
});
