import { test, expect } from '@playwright/test';

test('homepage shows four impact metrics in the agreed order', async ({ page }) => {
  await page.goto('/');
  const values = page.locator('.metric .value');
  await expect(values).toHaveCount(4);
  await expect(values.nth(0)).toHaveText('4 days → 90 min');
  await expect(values.nth(1)).toHaveText('~200');
  await expect(values.nth(2)).toHaveText('8–10 teams');
  await expect(values.nth(3)).toHaveText('Quarterly → monthly');
});

test('name, then title, then headline, with the name set apart from the title (D51)', async ({
  page,
}) => {
  await page.goto('/');
  const name = page.locator('.hero .identity .name');
  const role = page.locator('.hero .identity .role');
  const h1 = page.locator('.hero h1');
  await expect(name).toHaveText('Sabarish Krishnamoorthi');
  await expect(role).toHaveText('Staff Quality Engineer');
  await expect(name).toBeInViewport();
  const [n, r, h] = await Promise.all([name, role, h1].map((l) => l.boundingBox()));
  expect(n!.y).toBeLessThan(r!.y);
  expect(r!.y).toBeLessThan(h!.y);
  const style = (sel: string) =>
    page.locator(sel).evaluate((el) => {
      const c = getComputedStyle(el);
      return { size: parseFloat(c.fontSize), weight: Number(c.fontWeight), color: c.color };
    });
  const [ns, rs] = await Promise.all([
    style('.hero .identity .name'),
    style('.hero .identity .role'),
  ]);
  expect(ns.size).toBeGreaterThanOrEqual(rs.size * 1.3);
  expect(ns.weight).toBeGreaterThan(rs.weight);
  expect(ns.color).not.toBe(rs.color);
});

test('metric numbers sit level across the four-card row (D51)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  const bottoms = await page
    .locator('.metric .value')
    .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().bottom)));
  expect(bottoms).toHaveLength(4);
  expect(Math.max(...bottoms) - Math.min(...bottoms)).toBeLessThanOrEqual(1);
  const labelTops = await page
    .locator('.metric .label')
    .evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
  expect(Math.max(...labelTops) - Math.min(...labelTops)).toBeLessThanOrEqual(1);
});

test('homepage offers the résumé first and the case studies second', async ({ page }) => {
  await page.goto('/');
  const buttons = page.locator('.hero .cta .button');
  await expect(buttons.nth(0)).toHaveText(/Download résumé/);
  await expect(buttons.nth(1)).toHaveText(/Read the case studies/);
});

test('all three case studies are reachable from the homepage, regression first', async ({
  page,
}) => {
  await page.goto('/');
  const featured = page.locator('.featured h3 a');
  await expect(featured).toHaveAttribute('href', '/case-studies/api-regression-automation');
  await expect(page.locator('.other-cases h3 a')).toHaveCount(2);
});

test('expertise is grouped, not a long inventory', async ({ page }) => {
  await page.goto('/');
  const groups = page.locator('.expertise h3');
  expect(await groups.count()).toBeGreaterThanOrEqual(4);
  expect(await groups.count()).toBeLessThanOrEqual(6);
});

for (const path of [
  '/',
  '/experience',
  '/resume',
  '/contact',
  '/case-studies',
  '/case-studies/api-regression-automation',
]) {
  test(`${path} shows no internal wording or raw formatting markers`, async ({ page }) => {
    await page.goto(path);
    const text = await page.locator('body').innerText();
    for (const phrase of [
      'owner-approved',
      'recorded fact',
      'content records',
      'Recomputed at build time',
      'static site',
      'no cookies',
      '**',
    ]) {
      expect(text, phrase).not.toContain(phrase);
    }
  });
}

test('mobile navigation fits on one line', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const tops = await page
    .locator('nav[aria-label="Primary"] a')
    .evaluateAll((as) => as.map((a) => Math.round(a.getBoundingClientRect().top)));
  expect(new Set(tops).size).toBe(1);
});

test('case studies show an outcome callout near the top', async ({ page }) => {
  await page.goto('/case-studies/api-regression-automation');
  await expect(page.locator('.outcome')).toContainText('Outcome.');
});
