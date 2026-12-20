import { expect, test, type Page } from '@playwright/test';

// Real key presses in a real browser, for the parts of the sheet a story's synthetic events cannot
// prove: what Escape and Tab do to a native modal dialog (briefs/sheet.md). The stories do the rest.
// No screenshots here; it runs in each colour mode like the rest.

const open = async (page: Page, id: string): Promise<void> => {
  await page.goto(`/iframe.html?id=${id}&viewMode=story`);
  await expect(page.locator('pb-sheet')).toHaveAttribute('open', '');
  await expect(page.locator('pb-sheet dialog')).toBeVisible();
};

/** The element with focus, named by its tag and id or class, looking into shadow roots. */
const focused = (page: Page): Promise<string> =>
  page.evaluate(() => {
    let active: Element | null = document.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    return active
      ? `${active.tagName.toLowerCase()}${active.id ? `#${active.id}` : ''}${typeof active.className === 'string' && active.className ? `.${active.className}` : ''}`
      : 'none';
  });

test('Escape closes it, once, and focus returns to what had it', async ({ page }) => {
  await page.goto('/iframe.html?id=components-sheet--closed&viewMode=story');
  await expect(page.locator('pb-sheet')).toBeAttached();
  await page.evaluate(() => {
    const w = window as unknown as { reasons: string[] };
    w.reasons = [];
    const sheet = document.querySelector('pb-sheet');
    sheet?.addEventListener('pb-close', (e) => {
      w.reasons.push((e as CustomEvent<{ reason: string }>).detail.reason);
    });
    // The story's own app code closes on pb-close unless stopped, as an app would.
    document.querySelector<HTMLElement>('#opener')?.shadowRoot?.querySelector('button')?.focus();
    (sheet as unknown as { open: boolean }).open = true;
  });
  await expect(page.locator('pb-sheet dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('pb-sheet')).not.toHaveAttribute('open', '');
  expect(await page.evaluate(() => (window as unknown as { reasons: string[] }).reasons)).toEqual([
    'escape',
  ]);
  expect(await focused(page)).toBe('button');
  expect(await page.evaluate(() => document.activeElement?.id)).toBe('opener');
});

test('Escape can be refused, twice in a row, and the sheet stays open', async ({ page }) => {
  // This story's app code stops every close.
  await page.goto('/iframe.html?id=components-sheet--the-app-can-stop-the-close&viewMode=story');
  await expect(page.locator('pb-sheet')).toBeAttached();
  await page.evaluate(() => {
    const sheet = document.querySelector('pb-sheet') as unknown as { open: boolean };
    sheet.open = true;
  });
  await expect(page.locator('pb-sheet dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(page.locator('pb-sheet')).toHaveAttribute('open', '');
  await expect(page.locator('pb-sheet dialog')).toBeVisible();
});

test('Tab stays inside the sheet and wraps, both ways', async ({ page }) => {
  await open(page, 'components-sheet--with-controls');
  const seen = new Set<string>();
  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press('Tab');
    const where = await focused(page);
    seen.add(where);
    // Never the page behind.
    expect(where).not.toMatch(/^pb-button#(opener|behind)/);
    // And never out to the browser's own controls (the document body, in a headless browser).
    expect(where).not.toMatch(/^body/);
    expect(await page.evaluate(() => document.activeElement?.id)).not.toMatch(/^(opener|behind)$/);
  }
  // It reaches the close button, the field and the buttons, and goes round without a gap.
  // It goes round: the last control is followed by the first.
  expect(seen.size).toBeGreaterThanOrEqual(3);
  const shift = [];
  for (let i = 0; i < 6; i += 1) {
    await page.keyboard.press('Shift+Tab');
    shift.push(await focused(page));
  }
  expect(shift.join(' ')).not.toMatch(/opener|behind|body/);
});

test('under reduced motion the slide stops', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'components-sheet--open-bottom');
  const name = await page
    .locator('pb-sheet dialog')
    .evaluate((d) => getComputedStyle(d).animationName);
  expect(name).toBe('none');
});

test('with motion allowed it slides', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page, 'components-sheet--open-bottom');
  const name = await page
    .locator('pb-sheet dialog')
    .evaluate((d) => getComputedStyle(d).animationName);
  expect(name).toBe('slide-up');
});

test('a wheel over the sheet does not move the page behind', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 400 });
  await page.goto('/iframe.html?id=components-sheet--long-body&viewMode=story');
  await page.evaluate(() => {
    document.body.style.minHeight = '3000px';
  });
  await expect(page.locator('pb-sheet dialog')).toBeVisible();
  await page.mouse.move(400, 200);
  await page.mouse.wheel(0, 3000);
  await page.mouse.wheel(0, 3000);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});
