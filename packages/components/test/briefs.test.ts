import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseBrief } from '../workshop/briefs.ts';

const briefsDir = new URL('../briefs/', import.meta.url);
const srcDir = new URL('../src/', import.meta.url);
const files = readdirSync(briefsDir).filter((f) => f.endsWith('.md') && f !== 'README.md');

/** The brief file and status word of every row in the README's tables that have a Status column. */
function readmeStatuses(readme: string): { file: string; status: string }[] {
  const rows: { file: string; status: string }[] = [];
  let statusColumn: number | undefined;
  for (const line of readme.split('\n')) {
    if (!line.startsWith('|')) {
      statusColumn = undefined;
      continue;
    }
    const cells = line.split('|').slice(1, -1);
    if (statusColumn === undefined) {
      statusColumn = cells.findIndex((cell) => cell.trim() === 'Status');
      continue;
    }
    const file = /\]\(([a-z-]+\.md)\)/.exec(cells[0] ?? '')?.[1];
    // The wording in parentheses after the status word is not compared.
    const status = cells[statusColumn]?.replace(/\(.*\)/, '').trim();
    if (file !== undefined && status !== undefined) rows.push({ file, status });
  }
  return rows;
}

const readmeRows = readmeStatuses(readFileSync(new URL('README.md', briefsDir), 'utf8'));

describe.each(files)('brief %s', (file) => {
  const text = readFileSync(new URL(file, briefsDir), 'utf8');
  const brief = parseBrief(text);

  it('has front matter with a component, a pb- tag and a known status', () => {
    expect(brief).toBeDefined();
    expect(brief?.tag).toMatch(/^pb-[a-z-]+$/);
    expect(`${brief?.component ?? ''}.md`).toBe(file);
  });

  it('says what the component will not do and records the exploration', () => {
    expect(text).toMatch(/^## Won't do$/m);
    expect(text).toMatch(/^## Explored$/m);
  });

  it('is at least a prototype once its source exists', () => {
    const built = existsSync(new URL(`${brief?.component ?? ''}/`, srcDir));
    if (built) expect(brief?.status).not.toBe('proposed');
  });

  it('has the same status in every status table of the README', () => {
    const rows = readmeRows.filter((row) => row.file === file);
    expect(rows, `${file} has no row in a README status table`).not.toEqual([]);
    const mismatches = rows
      .filter((row) => row.status !== brief?.status)
      .map(
        (row) =>
          `${file}: the brief says "${String(brief?.status)}", the README says "${row.status}"`,
      );
    expect(mismatches).toEqual([]);
  });
});

describe('components', () => {
  it('every component in src has a brief', () => {
    const built = readdirSync(srcDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => `${entry.name}.md`);
    expect(built.filter((name) => !files.includes(name))).toEqual([]);
  });
});
