#!/usr/bin/env node
// Post-build guard. Fails the build if the output contains anything that must never be public,
// and verifies the résumé PDF exists. Runs after `astro build` and the PDF step.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { loadBannedTerms, PHONE_PATTERN } from './banned-terms.mjs';

const DIST = 'dist';
const PDF = join(DIST, 'resume', 'sabarish-krishnamoorthi-resume.pdf');

const { terms: BANNED } = loadBannedTerms();
const PHONE = PHONE_PATTERN;

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(p);
    else yield p;
  }
}

let failures = 0;
const textExt = new Set(['.html', '.xml', '.txt', '.json', '.js', '.css']);
for await (const file of walk(DIST)) {
  if (!textExt.has(extname(file))) continue;
  const text = await readFile(file, 'utf8');
  for (const term of BANNED) {
    if (text.includes(term)) {
      console.error(`BANNED TERM "${term}" in ${file}`);
      failures++;
    }
  }
  if (extname(file) === '.html' && PHONE.test(text)) {
    console.error(`PHONE NUMBER PATTERN in ${file}`);
    failures++;
  }
  // The CSP allows only same-origin script files. Inline executable scripts would be blocked
  // in production, so fail here instead. JSON-LD data blocks are not executed and are allowed.
  if (extname(file) === '.html') {
    for (const tag of text.match(/<script\b[^>]*>/g) ?? []) {
      if (/\bsrc=/.test(tag) || /type="application\/ld\+json"/.test(tag)) continue;
      console.error(`INLINE SCRIPT ${tag} in ${file} (blocked by script-src 'self')`);
      failures++;
    }
  }
}

try {
  const s = await stat(PDF);
  if (s.size < 10_000) {
    console.error(`PDF too small (${s.size} bytes): ${PDF}`);
    failures++;
  }
} catch {
  console.error(`PDF missing: ${PDF}`);
  failures++;
}

for (const required of [
  'index.html',
  '404.html',
  'resume/index.html',
  'experience/index.html',
  'contact/index.html',
  'sitemap-index.xml',
  'robots.txt',
  '_headers',
  '_redirects',
]) {
  try {
    await stat(join(DIST, required));
  } catch {
    console.error(`MISSING ${required}`);
    failures++;
  }
}

if (failures) {
  console.error(`check-dist: ${failures} problem(s)`);
  process.exit(1);
}
console.log('check-dist: output is clean');
