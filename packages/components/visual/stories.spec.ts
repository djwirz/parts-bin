import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

interface Entry {
  id: string;
  type: string;
  tags?: string[];
}

// One screenshot per story and colour mode. Stories tagged `no-visual` have no visual surface.
const index = JSON.parse(
  readFileSync(new URL('../storybook-static/index.json', import.meta.url), 'utf8'),
) as { entries: Record<string, Entry> };
const stories = Object.values(index.entries).filter(
  (entry) => entry.type === 'story' && !entry.tags?.includes('no-visual'),
);

for (const story of stories) {
  test(story.id, async ({ page }, info) => {
    const mode = info.project.name;
    await page.goto(`/iframe.html?id=${story.id}&viewMode=story&globals=theme:${mode}`);
    await expect(page.locator('html')).toHaveAttribute('data-theme', mode);
    const frame = page.locator('#frame');
    await expect(frame).toBeVisible();
    // A frame with only its padding means the story drew nothing (for example an element that was
    // never registered), and an empty image would make a useless baseline.
    await expect.poll(async () => (await frame.boundingBox())?.height ?? 0).toBeGreaterThan(40);
    await page.evaluate(() => document.fonts.ready);
    await expect(frame).toHaveScreenshot(`${story.id}.png`, { animations: 'disabled' });
  });
}
