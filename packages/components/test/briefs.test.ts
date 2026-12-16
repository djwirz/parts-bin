import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseBrief } from '../workshop/briefs.ts';

const briefsDir = new URL('../briefs/', import.meta.url);
const srcDir = new URL('../src/', import.meta.url);
const files = readdirSync(briefsDir).filter((f) => f.endsWith('.md') && f !== 'README.md');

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
});

describe('components', () => {
  it('every component in src has a brief', () => {
    const built = readdirSync(srcDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => `${entry.name}.md`);
    expect(built.filter((name) => !files.includes(name))).toEqual([]);
  });
});
