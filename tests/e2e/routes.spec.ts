import { test, expect } from '@playwright/test';

const routes = [
  {
    path: '/',
    h1: /fast enough to run before every merge/i,
    title: /Sabarish Krishnamoorthi \| Staff Quality Engineer/,
  },
  { path: '/experience', h1: /Sixteen years/i, title: /Experience \| Sabarish/ },
  { path: '/resume', h1: /Sabarish Krishnamoorthi/, title: /Résumé \| Sabarish/ },
  { path: '/contact', h1: /Email or LinkedIn/i, title: /Contact \| Sabarish/ },
];

for (const r of routes) {
  test(`${r.path} renders with one h1, a title and a canonical`, async ({ page }) => {
    const res = await page.goto(r.path);
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(r.title);
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
    await expect(h1).toHaveText(r.h1);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
      'href',
      `https://sab.me${r.path === '/' ? '' : r.path}`,
    );
    await expect(page.locator('meta[name=description]')).toHaveAttribute('content', /.{40,}/);
  });
}

test('404 page explains the retired blog for a legacy URL', async ({ page }) => {
  const res = await page.goto('/life-lessons/nothing-comes-easy/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText(/not here/i);
  await expect(page.getByText(/Life Lessons/)).toBeVisible();
});

test('robots.txt and sitemap exist and the sitemap lists only public routes', async ({
  request,
}) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain('Sitemap: https://sab.me/sitemap-index.xml');
  const index = await request.get('/sitemap-index.xml');
  expect(index.status()).toBe(200);
  const sitemap = await request.get('/sitemap-0.xml');
  const xml = await sitemap.text();
  for (const p of [
    'https://sab.me/',
    'https://sab.me/experience',
    'https://sab.me/resume',
    'https://sab.me/contact',
  ]) {
    expect(xml).toContain(`<loc>${p}</loc>`);
  }
  expect(xml).not.toContain('404');
});

test('homepage carries Person structured data with only public identity fields', async ({
  page,
}) => {
  await page.goto('/');
  const json = await page.locator('script[type="application/ld+json"]').textContent();
  const data = JSON.parse(json!);
  expect(data['@type']).toBe('Person');
  expect(data.name).toBe('Sabarish Krishnamoorthi');
  expect(data.sameAs).toContain('https://www.linkedin.com/in/symplr/');
  expect(JSON.stringify(data)).not.toMatch(/telephone|address|salary/i);
});
