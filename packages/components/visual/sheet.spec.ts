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

test('Escape on an armed confirm button disarms it and leaves the sheet open', async ({ page }) => {
  await open(page, 'components-sheet--with-confirm-button');
  await page.evaluate(() => {
    const w = window as unknown as { seen: string[] };
    w.seen = [];
    const sheet = document.querySelector('pb-sheet');
    sheet?.addEventListener('pb-close', (e) => {
      w.seen.push(`close:${(e as CustomEvent<{ reason: string }>).detail.reason}`);
    });
    document.querySelector('#leave')?.addEventListener('pb-disarm', (e) => {
      w.seen.push(`disarm:${(e as CustomEvent<{ reason: string }>).detail.reason}`);
    });
    // Focus the real button inside pb-button, as a Tab would, then arm it with a real key.
    document.querySelector<HTMLElement>('#leave')?.focus();
  });
  await page.keyboard.press('Enter');
  await expect(page.locator('#leave')).toHaveAttribute('armed', '');
  await page.keyboard.press('Escape');
  await expect(page.locator('#leave')).not.toHaveAttribute('armed', '');
  await expect(page.locator('pb-sheet')).toHaveAttribute('open', '');
  await expect(page.locator('pb-sheet dialog')).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual([
    'disarm:escape',
  ]);
  // Idle again, so the next Escape closes the sheet as it always did.
  await page.keyboard.press('Escape');
  await expect(page.locator('pb-sheet')).not.toHaveAttribute('open', '');
  expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual([
    'disarm:escape',
    'close:escape',
  ]);
});

test('Tab stays inside the sheet and goes round', async ({ page }) => {
  await open(page, 'components-sheet--with-controls');
  const seen = new Set<string>();
  for (let i = 0; i < 12; i += 1) {
    await page.keyboard.press('Tab');
    const where = await focused(page);
    seen.add(where);
    // Never the page behind.
    expect(where).not.toMatch(/^pb-button#(opener|behind)/);
    expect(await page.evaluate(() => document.activeElement?.id)).not.toMatch(/^(opener|behind)$/);
  }
  // It reaches the close button, the field, the switch and the footer button, so it goes round.
  // Past the last control, focus leaves the page for the browser's own controls (here `body`) and
  // comes back to the first: it is never on the page behind.
  expect(seen.size).toBeGreaterThanOrEqual(4);
  const shift = [];
  for (let i = 0; i < 6; i += 1) {
    await page.keyboard.press('Shift+Tab');
    shift.push(await page.evaluate(() => document.activeElement?.id ?? ''));
  }
  expect(shift).not.toContain('opener');
  expect(shift).not.toContain('behind');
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

// What `orientation`, `top` and `center` do in a real viewport of each shape.
const box = (page: Page): Promise<{ left: number; top: number; right: number; bottom: number }> =>
  page.locator('pb-sheet dialog').evaluate((d) => {
    const r = d.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  });
const openPlacement = async (
  page: Page,
  size: { width: number; height: number },
  placement: string,
): Promise<void> => {
  await page.setViewportSize(size);
  await page.goto('/iframe.html?id=components-sheet--closed&viewMode=story');
  await expect(page.locator('pb-sheet')).toBeAttached();
  await page.evaluate((value) => {
    const sheet = document.querySelector('pb-sheet') as unknown as {
      open: boolean;
      placement: string;
    };
    sheet.placement = value;
    sheet.open = true;
  }, placement);
  await expect(page.locator('pb-sheet dialog')).toBeVisible();
  // Wait for the slide to finish so the box is where it will stay.
  await page
    .locator('pb-sheet dialog')
    .evaluate((d) => Promise.all(d.getAnimations().map((a) => a.finished)));
};
const upright = { width: 390, height: 844 };
const onItsSide = { width: 844, height: 390 };

test('orientation: a bottom sheet upright, a centred panel on its side', async ({ page }) => {
  await openPlacement(page, upright, 'orientation');
  let b = await box(page);
  expect(b.bottom).toBeCloseTo(upright.height, 0);
  expect(b.right - b.left).toBeCloseTo(upright.width, 0);
  await openPlacement(page, onItsSide, 'orientation');
  b = await box(page);
  expect((b.left + b.right) / 2).toBeCloseTo(onItsSide.width / 2, 0);
  expect((b.top + b.bottom) / 2).toBeCloseTo(onItsSide.height / 2, 0);
  expect(b.right - b.left).toBeLessThanOrEqual(560);
});

test('top: full width at the top upright, a centred panel just below the top on its side', async ({
  page,
}) => {
  await openPlacement(page, upright, 'top');
  let b = await box(page);
  expect(b.top).toBeCloseTo(0, 0);
  expect(b.right - b.left).toBeCloseTo(upright.width, 0);
  expect(b.bottom).toBeLessThanOrEqual(upright.height / 2 + 1);
  await openPlacement(page, onItsSide, 'top');
  b = await box(page);
  expect(b.top).toBeLessThanOrEqual(16);
  expect((b.left + b.right) / 2).toBeCloseTo(onItsSide.width / 2, 0);
  expect(b.bottom).toBeLessThanOrEqual(onItsSide.height / 2 + 1);
});

test('center: in the middle at both shapes', async ({ page }) => {
  for (const size of [upright, onItsSide]) {
    await openPlacement(page, size, 'center');
    const b = await box(page);
    expect((b.left + b.right) / 2).toBeCloseTo(size.width / 2, 0);
    expect((b.top + b.bottom) / 2).toBeCloseTo(size.height / 2, 0);
  }
});

test('a sheet that cannot be dismissed stays open: Escape three times, then the backdrop', async ({
  page,
}) => {
  await page.goto('/iframe.html?id=components-sheet--cannot-be-dismissed&viewMode=story');
  await expect(page.locator('pb-sheet')).toBeAttached();
  await page.evaluate(() => {
    (document.querySelector('pb-sheet') as unknown as { open: boolean }).open = true;
  });
  await expect(page.locator('pb-sheet dialog')).toBeVisible();
  await expect(page.locator('pb-sheet').getByRole('button', { name: 'Close' })).toHaveCount(0);
  for (let i = 0; i < 3; i += 1) await page.keyboard.press('Escape');
  await page.mouse.click(5, 5);
  await expect(page.locator('pb-sheet')).toHaveAttribute('open', '');
  await expect(page.locator('pb-sheet dialog')).toBeVisible();
});
