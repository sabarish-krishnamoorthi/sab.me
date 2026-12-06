import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const path of ['/', '/experience', '/resume', '/contact', '/404']) {
  test(`${path} has no serious or critical axe violations`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const serious = results.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    );
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);
  });
}

test('skip link is the first focusable element and moves focus to main', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.locator('a.skip-link');
  await expect(skip).toBeFocused();
  await skip.press('Enter');
  await expect(page.locator('main#main')).toBeFocused();
});

test('keyboard-only path from home to the résumé PDF link', async ({ page }) => {
  await page.goto('/');
  const pdf = page.getByRole('link', { name: /download résumé/i });
  // Tab until the PDF link is focused; bound the loop so a regression fails fast.
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    if (await pdf.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(pdf).toBeFocused();
  await expect(pdf).toHaveAttribute('href', '/resume/sabarish-krishnamoorthi-resume.pdf');
});

test('heading outline is hierarchical on every page', async ({ page }) => {
  for (const path of ['/', '/experience', '/resume', '/contact']) {
    await page.goto(path);
    const levels = await page
      .locator('h1, h2, h3')
      .evaluateAll((els) => els.map((e) => Number(e.tagName[1])));
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i++) {
      expect(
        levels[i]! - levels[i - 1]!,
        `${path}: heading jump at index ${i}`,
      ).toBeLessThanOrEqual(1);
    }
  }
});
