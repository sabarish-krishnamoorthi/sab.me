import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * D46 walkthrough, D47 entrance motion, D48 dark theme.
 * Each enhancement must add something without taking anything away: the walkthrough is
 * complete without JavaScript, motion is off under reduced motion, and the dark theme meets
 * the same accessibility bar as the light one and never reaches print.
 */
const STUDY = '/case-studies/api-regression-automation';
const STEPS = ['Set up', 'Execute', 'Validate', 'Clean up', 'Report'];

test.describe('regression walkthrough (D46)', () => {
  test('is labelled as a demo with synthetic data', async ({ page }) => {
    await page.goto(STUDY);
    const section = page.getByRole('region', { name: 'Step through one workflow' });
    await expect(section).toBeVisible();
    await expect(section).toContainText('Demo');
    await expect(section).toContainText(/synthetic data/i);
  });

  test('steps forward and back with buttons and announces the step', async ({ page }) => {
    await page.goto(STUDY);
    const section = page.getByRole('region', { name: 'Step through one workflow' });
    const prev = section.getByRole('button', { name: 'Previous' });
    const next = section.getByRole('button', { name: 'Next' });
    const heading = (label: string) => section.getByRole('heading', { name: new RegExp(label) });

    await expect(heading('Set up')).toBeVisible();
    await expect(heading('Execute')).toBeHidden();
    await expect(prev).toBeDisabled();

    await next.click();
    await expect(heading('Execute')).toBeVisible();
    await expect(heading('Set up')).toBeHidden();
    await expect(section.locator('[aria-live]')).toHaveText('Step 2 of 5: Execute');

    await section.getByRole('button', { name: /Report/ }).click();
    await expect(heading('Report')).toBeVisible();
    await expect(next).toBeDisabled();
    await expect(section.getByRole('button', { name: /Report/ })).toHaveAttribute(
      'aria-current',
      'step',
    );

    await prev.click();
    await expect(heading('Clean up')).toBeVisible();
  });

  test('simulates a failed check: validation fails, cleanup still runs (F-040)', async ({
    page,
  }) => {
    await page.goto(STUDY);
    const section = page.getByRole('region', { name: 'Step through one workflow' });
    const toggle = section.getByRole('button', { name: 'Simulate a failed check' });
    const next = section.getByRole('button', { name: 'Next' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(section.getByRole('heading', { name: /Validate/ })).toBeVisible();
    await expect(section.getByText('none found')).toBeVisible();
    await expect(section.locator('[aria-live]')).toContainText('cleanup still runs');

    await next.click();
    await expect(section.getByText('none to remove')).toBeVisible();
    await next.click();
    await expect(section.getByText(/account activation\s+FAIL/)).toBeVisible();
    await expect(section.getByText(/validate ✗\s+clean up ✓/)).toBeVisible();

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(section.getByText(/account activation\s+PASS/)).toBeVisible();
    await expect(section.getByText(/account activation\s+FAIL/)).toBeHidden();
  });

  test('works from the keyboard alone', async ({ page }) => {
    await page.goto(STUDY);
    const section = page.getByRole('region', { name: 'Step through one workflow' });
    await section.getByRole('button', { name: 'Next' }).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect(section.getByRole('heading', { name: /Validate/ })).toBeVisible();
  });

  test('passes axe in its interactive state', async ({ page }) => {
    await page.goto(STUDY);
    await page.getByRole('button', { name: 'Next' }).click();
    const results = await new AxeBuilder({ page })
      .include('[data-walkthrough]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });

  test.describe('in a forced-colours mode (Windows High Contrast)', () => {
    test.use({ forcedColors: 'active' });
    test('the current step and the switch still show their state', async ({ page }) => {
      await page.goto(STUDY);
      const section = page.getByRole('region', { name: 'Step through one workflow' });
      const bg = (name: RegExp) =>
        section
          .getByRole('button', { name })
          .evaluate((el) => getComputedStyle(el).backgroundColor);
      expect(await bg(/Set up/)).not.toBe(await bg(/Execute/));

      const knob = () =>
        section
          .locator('.switch')
          .evaluate((el) => [
            getComputedStyle(el).backgroundColor,
            getComputedStyle(el, '::after').left,
          ]);
      const off = await knob();
      await section.getByRole('button', { name: 'Simulate a failed check' }).click();
      expect(await knob()).not.toEqual(off);
      expect(
        await section
          .locator('.switch')
          .evaluate((el) => getComputedStyle(el, '::after').backgroundColor),
      ).not.toBe('rgba(0, 0, 0, 0)');
    });
  });

  test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });
    test('shows every step as a plain list and no dead controls', async ({ page }) => {
      await page.goto(STUDY);
      const section = page.getByRole('region', { name: 'Step through one workflow' });
      for (const label of STEPS) {
        await expect(section.getByRole('heading', { name: new RegExp(label) })).toBeVisible();
      }
      await expect(section.getByRole('button')).toHaveCount(0);
      await expect(section.getByText('If a check fails').first()).toBeVisible();
    });
  });
});

test.describe('entrance motion (D47)', () => {
  test('diagram stages animate on scroll when motion is allowed', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'scroll-driven animations are checked in Chromium');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    const names = await page
      .locator('.reveal')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
    expect(names.length).toBeGreaterThan(0);
    expect(new Set(names)).toEqual(new Set(['reveal-in']));
  });

  test('the metrics never fade: they must be legible on first load', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.metric.reveal, .strip .reveal')).toHaveCount(0);
  });

  test('content scrolled into view ends fully opaque', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'scroll-driven animations are checked in Chromium');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto(STUDY);
    const last = page.locator('.flow .reveal').last();
    await last.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 400));
    await expect.poll(() => last.evaluate((el) => Number(getComputedStyle(el).opacity))).toBe(1);
  });
});

test.describe('dark theme (D48)', () => {
  test.use({ colorScheme: 'dark' });

  test('follows the system setting', async ({ page }) => {
    await page.goto('/');
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe('rgb(20, 23, 30)');
  });

  for (const path of ['/', '/experience', '/resume', '/contact', STUDY]) {
    test(`${path} has no serious or critical axe violations in dark`, async ({ page }) => {
      // Motion off, so axe sees every element at full opacity.
      await page.emulateMedia({ reducedMotion: 'reduce' });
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

  test('print stays light even when the system is dark', async ({ page }) => {
    await page.goto('/resume');
    await page.emulateMedia({ media: 'print', colorScheme: 'dark' });
    const [bg, ink] = await page.evaluate(() => [
      getComputedStyle(document.body).backgroundColor,
      getComputedStyle(document.body).color,
    ]);
    expect(ink).toBe('rgb(31, 36, 48)');
    expect(bg).not.toBe('rgb(20, 23, 30)');
  });
});
