import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { loadBannedTerms, PHONE_PATTERN } from '../../scripts/banned-terms.mjs';

test('résumé PDF downloads, is a real PDF, and is at most two pages', async ({ request }) => {
  const res = await request.get('/resume/sabarish-krishnamoorthi-resume.pdf');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('application/pdf');
  const bytes = await res.body();
  expect(bytes.subarray(0, 5).toString()).toBe('%PDF-');
  const doc = await PDFDocument.load(bytes);
  expect(doc.getPageCount()).toBeLessThanOrEqual(2);
});

test('HTML résumé states the last-updated date and links the PDF', async ({ page }) => {
  await page.goto('/resume');
  await expect(page.getByText(/Last updated \w+ \d{4}/)).toBeVisible();
  const link = page.getByRole('link', { name: /download pdf/i });
  await expect(link).toHaveAttribute('href', '/resume/sabarish-krishnamoorthi-resume.pdf');
});

test('résumé HTML contains no phone number and no banned terms', async ({ page }) => {
  await page.goto('/resume');
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(PHONE_PATTERN);
  for (const term of loadBannedTerms().terms) expect(text, term).not.toContain(term);
});

test('résumé shows the held title, three achievement groups and no aspirational titles', async ({
  page,
}) => {
  await page.goto('/resume');
  await expect(page.locator('.headline')).toHaveText('Staff Quality Engineer');
  await expect(page.locator('.capability-label')).toHaveCount(3);
  const text = await page.locator('main').innerText();
  expect(text).not.toMatch(/\bPrincipal\b/);
  expect(text).not.toMatch(/\bArchitect\b/);
  expect(text).not.toMatch(/repository|source of truth/i);
  expect(text).not.toContain('Learning, not delivered work');
  await expect(page.getByRole('heading', { name: 'Career highlights' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Technical skills' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Selected engineering impact' })).toBeVisible();
  await expect(page.getByText('Continuing professional development:')).toBeVisible();
});

test('résumé PDF text extracts as words, with the page-2 identifier only on page 2', async ({
  request,
}) => {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const res = await request.get('/resume/sabarish-krishnamoorthi-resume.pdf');
  const doc = await getDocument({ data: new Uint8Array(await res.body()) }).promise;
  expect(doc.numPages).toBe(2);
  const pages: string[] = [];
  let fragments = 0;
  for (let i = 1; i <= doc.numPages; i++) {
    const content = await (await doc.getPage(i)).getTextContent();
    const items = content.items.filter((it) => 'str' in it && it.str.trim());
    fragments += items.length;
    pages.push(items.map((it) => ('str' in it ? it.str : '')).join(' '));
  }
  // Variable fonts made Chromium write about 2,000 fragments; static Inter writes about 200.
  expect(fragments).toBeLessThan(600);
  const all = pages.join(' ');
  for (const phrase of [
    'Staff Quality Engineer',
    'Selected engineering impact',
    'ReadyAPI',
    'Wolters Kluwer Health',
  ]) {
    expect(all, phrase).toContain(phrase);
  }
  expect(pages[0]).not.toMatch(/page \d of 2/);
  expect(pages[1]).toContain('page 2 of 2');
  expect(pages[1]).toContain('symplr, continued');
});
