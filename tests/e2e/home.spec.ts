import { test, expect } from '@playwright/test';

test('reading order and English copy match the approved picture', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Sabarish | Money & Careers');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  const wordmark = page.locator('header .wordmark');
  await expect(wordmark).toHaveText('Sabarish');
  await expect(wordmark).toHaveAttribute('href', '/');
  // The logo is the word alone: real text, no emblem beside it.
  await expect(page.locator('header img, header .wordmark svg')).toHaveCount(0);

  await expect(page.locator('.intro .label')).toHaveText('Money & Careers');
  const lines = page.locator('h1 span');
  await expect(lines).toHaveText(['Job offers.', 'Family budgets.', 'Let’s do the maths.']);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.lede')).toHaveText(
    'Free, practical guides for working families in India.',
  );

  await expect(page.locator('#money .category')).toHaveText('Renting a home');
  await expect(page.locator('#money h2')).toHaveText(
    'Same rent. Why do I need ₹88,000 more upfront?',
  );
  await expect(page.locator('#money .feature-text')).toHaveText(
    'Both flats rent for ₹22,000 a month. One landlord wants a two-month deposit. The other wants six.',
  );

  await expect(page.locator('#careers h2')).toHaveText('More from Sabarish');
  await expect(page.locator('#careers .stories a')).toHaveText([
    'Is a ₹2,000 raise worth a longer commute?',
    'Does helping at the family shop count as experience?',
  ]);

  // Top to bottom: masthead, intro, street, feature, more.
  const tops = await page.evaluate(() =>
    ['header', '.intro', '.street', '#money .category', '.action', '#careers'].map(
      (s) => document.querySelector(s)!.getBoundingClientRect().top,
    ),
  );
  expect(tops).toEqual([...tops].sort((a, b) => a - b));
});

test('one primary action and exactly two story links, each fully tappable', async ({ page }) => {
  await page.setViewportSize({ width: 430, height: 900 });
  await page.goto('/');
  const action = page.locator('.action');
  await expect(action).toHaveCount(1);
  await expect(action).toHaveText('Compare move-in costs');
  await expect(action).toHaveAttribute('href', '/tools/move-in-costs');
  const box = (await action.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.width).toBeGreaterThan(380);
  // Clicking the far right of the green bar, away from the words, still follows the link.
  await page.mouse.click(box.x + box.width - 12, box.y + box.height / 2);
  await expect(page).toHaveURL(/\/tools\/move-in-costs$/);

  await page.goto('/');
  const stories = page.locator('#careers .stories a');
  await expect(stories).toHaveCount(2);
  for (const story of await stories.all()) {
    const b = (await story.boundingBox())!;
    expect(b.height).toBeGreaterThanOrEqual(44);
    expect(b.width).toBeGreaterThan(380);
  }
  await stories.nth(0).click();
  await expect(page).toHaveURL(/\/guides\/raise-vs-commute$/);
  await page.goBack();
  await stories.nth(1).click();
  await expect(page).toHaveURL(/\/guides\/family-shop-experience$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
});

test('the art is four decorative crops, loaded, and never the mockup', async ({ page }) => {
  await page.goto('/');
  const images = page.locator('main img');
  await expect(images).toHaveCount(4);
  for (const img of await images.all()) {
    await expect(img).toHaveAttribute('alt', '');
    await expect(img).toHaveAttribute('width', /\d+/);
    await expect(img).toHaveAttribute('height', /\d+/);
    await img.scrollIntoViewIfNeeded();
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
      .toBe(true);
    expect(await img.getAttribute('src')).not.toMatch(/sab-mobile/);
  }
  const street = page.locator('.street');
  await expect(street).toHaveAttribute('fetchpriority', 'high');
  expect(
    await street.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight]),
  ).toEqual([941, 520]);
  const mockup = await page.request.get('/design/sab-mobile.png');
  expect(mockup.status()).toBe(404);
});

test('at 430px the headings break as in the reference and the palm stays clear', async ({
  page,
}) => {
  await page.setViewportSize({ width: 430, height: 900 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const measure = (selector: string) =>
    page.locator(selector).evaluate((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = [...range.getClientRects()].filter((r) => r.width > 1);
      const tops = new Set(rects.map((r) => Math.round(r.top / 4)));
      return {
        lines: tops.size,
        right: Math.max(...rects.map((r) => r.right)),
        text: (el.textContent ?? '').trim(),
      };
    });
  for (const n of [1, 2, 3]) expect((await measure(`h1 span:nth-child(${n})`)).lines).toBe(1);
  expect((await measure('.lede')).lines).toBe(1);

  // "Same rent. Why do I need" / "₹88,000 more upfront?"
  const featureLines = await page.locator('.feature-title').evaluate((el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const lines = new Map<number, string>();
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent ?? '';
      for (let i = 0; i < text.length; i++) {
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const top = Math.round(range.getBoundingClientRect().top / 4);
        lines.set(top, (lines.get(top) ?? '') + text[i]);
      }
    }
    return [...lines.values()].map((l) => l.trim());
  });
  expect(featureLines).toEqual(['Same rent. Why do I need', '₹88,000 more upfront?']);

  // Nothing in the intro reaches the right-hand 19%, where the palm stands.
  const limit = 430 * 0.81;
  for (const selector of ['.intro .label', 'h1', '.lede'])
    expect((await measure(selector)).right, selector).toBeLessThanOrEqual(limit);

  // The street runs edge to edge and keeps its 941:520 shape.
  const street = (await page.locator('.street').boundingBox())!;
  expect(street.x).toBe(0);
  expect(street.width).toBe(430);
  expect(street.width / street.height).toBeCloseTo(941 / 520, 1);
});

test('no sun, emblem or party marks; favicon is a serif S; social preview is the street', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const icon = await request.get('/favicon.svg');
  const svg = await icon.text();
  expect(svg).toContain('>S</text>');
  expect(svg.toLowerCase()).toContain('#fdf5e6');
  expect(svg).not.toMatch(/<circle|<ellipse|radial/i);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    'https://sab.me/og.jpg',
  );
  expect((await request.get('/og.jpg')).status()).toBe(200);
  expect(await page.locator('main svg circle, main svg ellipse').count()).toBe(0);
});
