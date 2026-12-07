import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

/**
 * Data-driven: expectations come from the content records, so this spec is correct both while
 * studies are drafts (production build must not expose them) and after they are approved.
 * With SHOW_DRAFTS=true the suite runs against the local review build, where drafts are visible.
 */
const dir = join(import.meta.dirname, '../../src/content/case-studies');
const drafts = process.env['SHOW_DRAFTS'] === 'true';
const studies = readdirSync(dir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const fm = readFileSync(join(dir, f), 'utf8').match(/^---\n([\s\S]*?)\n---/)![1]!;
    const data = parse(fm) as { title: string; approvalStatus: string };
    return { slug: f.replace(/\.md$/, ''), ...data };
  });
const visible = studies.filter((s) => s.approvalStatus === 'approved' || drafts);
const hidden = studies.filter((s) => !visible.includes(s));

test('navigation offers case studies only when at least one is visible', async ({ page }) => {
  await page.goto('/');
  const link = page
    .getByRole('navigation', { name: 'Primary' })
    .getByRole('link', { name: 'Case studies' });
  await expect(link).toHaveCount(visible.length > 0 ? 1 : 0);
});

test('index exists only when at least one study is visible', async ({ request }) => {
  const res = await request.get('/case-studies');
  expect(res.status()).toBe(visible.length > 0 ? 200 : 404);
});

for (const s of hidden) {
  test(`unapproved study "${s.slug}" is not served`, async ({ request }) => {
    expect((await request.get(`/case-studies/${s.slug}`)).status()).toBe(404);
  });
}

for (const s of visible) {
  test(`study "${s.slug}" renders completely and accessibly`, async ({ page }) => {
    const res = await page.goto(`/case-studies/${s.slug}`);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(s.title);
    for (const h of [
      'Problem',
      'Constraints',
      'My contribution',
      'Approach and trade-offs',
      'Evidence',
      'Lessons',
      'What this study does not claim',
    ]) {
      await expect(page.getByRole('heading', { level: 2, name: h, exact: true })).toBeVisible();
    }
    // The diagram is a real ordered list inside a labelled figure.
    const figure = page.getByRole('figure');
    await expect(figure).toHaveCount(1);
    expect(await figure.locator('ol > li').count()).toBeGreaterThanOrEqual(3);

    if (s.approvalStatus === 'draft') {
      await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/);
      await expect(page.getByRole('note')).toContainText('Draft');
    } else {
      await expect(page.locator('meta[name=robots]')).toHaveCount(0);
    }

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const serious = results.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical',
    );
    expect(serious, JSON.stringify(serious, null, 2)).toEqual([]);

    for (const width of [320, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${s.slug} at ${width}px`).toBeLessThanOrEqual(0);
    }
  });
}
