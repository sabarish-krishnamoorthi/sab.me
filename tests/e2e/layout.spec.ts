import { test, expect } from '@playwright/test';

for (const width of [320, 375, 768, 1280]) {
  test(`no horizontal scroll at ${width}px on any route`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/experience', '/resume', '/contact', '/case-studies']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} at ${width}px overflows by ${overflow}px`).toBeLessThanOrEqual(0);
    }
  });
}

test('case-study cards end where their text ends on a wide screen (D50)', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/case-studies');
  const gaps = await page.locator('.cards li').evaluateAll((cards) =>
    cards.map((card) => {
      const summary = card.querySelector('p')!;
      return card.getBoundingClientRect().right - summary.getBoundingClientRect().right;
    }),
  );
  expect(gaps.length).toBeGreaterThan(0);
  // Only the card's padding and border may sit to the right of the summary, not an empty strip.
  for (const gap of gaps) expect(gap).toBeLessThanOrEqual(32);
});

test('primary CTA is visible without scrolling on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const cta = page.getByRole('link', { name: /download résumé/i });
  await expect(cta).toBeInViewport();
});

test('all internal links resolve', async ({ page, request }) => {
  const seen = new Set<string>();
  for (const path of ['/', '/experience', '/resume', '/contact', '/404']) {
    await page.goto(path);
    const hrefs = await page
      .locator('a[href^="/"]')
      .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).getAttribute('href')!));
    for (const href of hrefs) {
      if (seen.has(href)) continue;
      seen.add(href);
      const res = await request.get(href);
      expect(res.status(), `${href} linked from ${path}`).toBe(200);
    }
  }
});

test('reduced motion preference disables animation and transitions', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const animated = await page.evaluate(
    () =>
      [...document.querySelectorAll('*')].filter((el) => {
        const s = getComputedStyle(el);
        return (
          s.animationName !== 'none' ||
          (s.transitionDuration !== '0s' && s.transitionProperty !== 'none')
        );
      }).length,
  );
  expect(animated).toBe(0);
});

// D45: page-to-page cross-fade via cross-document view transitions.
// `pagereveal` reports whether the new page arrived through a view transition.
for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`page transition ${reducedMotion === 'reduce' ? 'is off' : 'runs'} with reduced motion "${reducedMotion}"`, async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName !== 'chromium',
      'cross-document view transitions are checked in Chromium',
    );
    await page.emulateMedia({ reducedMotion });
    await page.addInitScript(() => {
      addEventListener('pagereveal', (e) => {
        (window as unknown as { __vt: boolean }).__vt = Boolean(
          (e as Event & { viewTransition: unknown }).viewTransition,
        );
      });
    });
    await page.goto('/');
    await page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: /experience/i })
      .click();
    await expect(page).toHaveURL(/\/experience$/);
    // The URL changes when the navigation commits; `pagereveal` fires later, at first render.
    // Over a real network that gap is visible, so wait for the event rather than reading early.
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __vt?: boolean }).__vt))
      .toBe(reducedMotion === 'no-preference');
  });
}
