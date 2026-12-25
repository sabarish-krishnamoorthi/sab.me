import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { ALL, PAGES, WIDTHS } from './pages';

for (const path of ALL) {
  test(`${path} renders with one h1, a title, the right language and alternates`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(e.message));
    const response = await page.goto(path);
    expect(response!.status()).toBe(200);
    const lang = path.startsWith('/ta') ? 'ta' : 'en';
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('h1')).toHaveCount(1);
    expect((await page.title()).length).toBeGreaterThan(10);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{40,}/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      path === '/' ? 'https://sab.me/' : `https://sab.me${path}`,
    );
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(3);
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('header .wordmark')).toHaveText('Sabarish');
    expect(errors).toEqual([]);
  });
}

test('no horizontal overflow at any width, in either language', async ({ page }) => {
  test.slow();
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ALL) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} at ${width}px overflows by ${overflow}px`).toBeLessThanOrEqual(0);
    }
  }
});

test('with text enlarged to 200% on a small screen nothing overflows, is cut off, or covers the palm', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  for (const path of ALL) {
    await page.goto(path);
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    const result = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      clipped: [...document.querySelectorAll('h1, h2, .story-title, .action, label, p')].filter(
        (el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible',
      ).length,
    }));
    expect(result, path).toEqual({ overflow: 0, clipped: 0 });
  }
  await page.goto('/');
  await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  const right = await page.evaluate(() =>
    Math.max(
      ...[...document.querySelectorAll('.intro > *')].flatMap((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return [...range.getClientRects()].map((r) => r.right);
      }),
    ),
  );
  expect(right).toBeLessThanOrEqual(320 * 0.81 + 0.5);

  // The masthead holds together: the name stays on one line and sits above the label,
  // and no English word in a control is split across lines.
  const masthead = await page.evaluate(() => {
    const mark = document.querySelector('.wordmark')!;
    const range = document.createRange();
    range.selectNodeContents(mark);
    return {
      wordmarkLines: new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size,
      ruleBottom: document.querySelector('.masthead')!.getBoundingClientRect().bottom,
      labelTop: document.querySelector('.intro .label')!.getBoundingClientRect().top,
    };
  });
  expect(masthead.wordmarkLines).toBe(1);
  expect(masthead.ruleBottom).toBeLessThanOrEqual(masthead.labelTop);
  const splitWords = await page.locator('.action').evaluate((el) => {
    const node = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent!.trim())!;
    const text = node.textContent!;
    const split: string[] = [];
    for (const match of text.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      if (range.getClientRects().length > 1 && !match[0].includes('-')) split.push(match[0]);
    }
    return split;
  });
  expect(splitWords).toEqual([]);
});

test('above 760px it stays one centred column with the street capped near 940px', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const street = (await page.locator('.street').boundingBox())!;
  expect(street.width).toBeLessThanOrEqual(940);
  expect(Math.abs(street.x + street.width / 2 - 720)).toBeLessThan(10);
  const text = (await page.locator('#money').boundingBox())!;
  expect(text.width).toBeLessThanOrEqual(760 + 64);
  expect(Math.abs(text.x + text.width / 2 - 720)).toBeLessThan(10);
  const sizes = await page.evaluate(() => ({
    h1: parseFloat(getComputedStyle(document.querySelector('h1')!).fontSize),
    body: parseFloat(getComputedStyle(document.querySelector('.feature-text')!).fontSize),
    page: getComputedStyle(document.body).backgroundColor,
  }));
  expect(sizes.h1).toBeLessThanOrEqual(68);
  expect(sizes.body).toBeLessThanOrEqual(20);
  expect(sizes.page).toBe('rgb(253, 245, 230)');
});

test('retired addresses are gone and nothing points to them', async ({ page, request }) => {
  for (const path of [
    '/resume',
    '/resume/sabarish-krishnamoorthi-resume.pdf',
    '/experience',
    '/case-studies',
    '/case-studies/api-regression-automation',
    '/engineering',
    '/contact',
    '/og/portrait.jpg',
  ]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!).sort();
  expect(listed).toEqual(
    PAGES.flat()
      .map((p) => (p === '/' ? 'https://sab.me/' : `https://sab.me${p}`))
      .sort(),
  );

  const response = await page.goto('/resume');
  expect(response!.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('This page is not here');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('main .stories a')).toHaveCount(3);
});

test('no personal work history, employer or contact address on any page', async ({ page }) => {
  for (const path of ALL) {
    await page.goto(path);
    const html = await page.content();
    expect(html, path).not.toMatch(
      /mailto:|tel:|linkedin|@gmail|Quality Engineer|symplr|Hexaware|Capgemini/i,
    );
    expect(html, path).not.toMatch(/application\/ld\+json/);
  }
});

for (const path of ALL) {
  test(`${path} has no automatically detectable accessibility violations`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
}

test('menu open and an invalid field also pass the accessibility scan', async ({ page }) => {
  await page.goto('/');
  await page.locator('details.menu summary').click();
  let results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);

  await page.goto('/tools/move-in-costs');
  await page.fill('#rent-a', 'abc');
  await page.locator('#rent-a').blur();
  results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.map((v) => v.id)).toEqual([]);
});

test('every control can be reached and seen from the keyboard', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.locator('.skip');
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  const order: string[] = [];
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    order.push(
      await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const style = getComputedStyle(el);
        if (style.outlineStyle === 'none' || parseFloat(style.outlineWidth) < 2)
          return 'NO FOCUS RING';
        return el.getAttribute('aria-label') ?? el.textContent!.trim().replace(/\s+/g, ' ');
      }),
    );
  }
  expect(order).toEqual([
    'Sabarish',
    'தமிழில் படிக்க',
    'Menu',
    'Compare move-in costs',
    'Is a ₹2,000 raise worth a longer commute?',
    'Does helping at the family shop count as experience?',
    'About',
    'Free tools',
  ]);
});
