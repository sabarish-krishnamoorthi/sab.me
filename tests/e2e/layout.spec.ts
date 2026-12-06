import { test, expect } from '@playwright/test';

for (const width of [320, 375, 768, 1280]) {
  test(`no horizontal scroll at ${width}px on any route`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', '/experience', '/resume', '/contact']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} at ${width}px overflows by ${overflow}px`).toBeLessThanOrEqual(0);
    }
  });
}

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
