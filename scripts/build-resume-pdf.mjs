#!/usr/bin/env node
// Renders dist/resume/ to a PDF with Playwright Chromium and asserts it is at most two pages.
// Runs after `astro build`. Serves dist/ on a local port so absolute asset URLs resolve.
import { createDistServer } from './serve-dist.mjs';
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';

// Usage: node scripts/build-resume-pdf.mjs [dir]
const DIST = process.argv[2] ?? 'dist';
const OUT = join(DIST, 'resume', 'sabarish-krishnamoorthi-resume.pdf');
const MAX_PAGES = 2;
const server = createDistServer(DIST);
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/resume`, { waitUntil: 'networkidle' });
  await page.emulateMedia({ media: 'print' });
  // The print stylesheet switches to static Inter; make sure every weight is loaded first.
  await page.evaluate(async () => {
    await Promise.all(['400', '600', '700'].map((w) => document.fonts.load(`${w} 10pt Inter`)));
    await document.fonts.ready;
  });
  const pdf = await page.pdf({ format: 'A4', printBackground: false, preferCSSPageSize: true });
  const doc = await PDFDocument.load(pdf);
  const pages = doc.getPageCount();
  if (pages > MAX_PAGES)
    throw new Error(
      `Résumé PDF is ${pages} pages; limit is ${MAX_PAGES}. Trim content or tighten print.css.`,
    );
  await mkdir(join(DIST, 'resume'), { recursive: true });
  await writeFile(OUT, pdf);
  console.log(
    `résumé PDF written: ${OUT} (${pages} page${pages === 1 ? '' : 's'}, ${pdf.length} bytes)`,
  );
} finally {
  await browser.close();
  server.close();
}
