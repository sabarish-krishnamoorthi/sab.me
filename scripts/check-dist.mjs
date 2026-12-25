#!/usr/bin/env node
// Guards the built site (dist/). Fails the build when the output breaks a rule from CLAUDE.md:
//  1. No inline scripts: the Content-Security-Policy allows only same-origin script files.
//  2. The approved mockup is a reference, never a page asset.
//  3. The retired recruiting site stays retired: no résumé, portfolio or contact address,
//     in pages, files, metadata or the sitemap.
//  4. Every internal link leads to a page or file that exists.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';

const DIST = 'dist';
const problems = [];

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(path)));
    else out.push(path);
  }
  return out;
}

const files = await walk(DIST);
const rel = (f) => '/' + relative(DIST, f);

const RETIRED_PATHS = /^\/(ta\/)?(resume|experience|case-studies|engineering|contact|cv)(\/|\.|$)/;
for (const f of files) {
  if (RETIRED_PATHS.test(rel(f))) problems.push(`${rel(f)}: retired address must not be built`);
  if (/\.pdf$/i.test(f)) problems.push(`${rel(f)}: no PDF belongs on this site`);
  if (/sab-mobile/i.test(f)) problems.push(`${rel(f)}: the mockup must not ship`);
}

const exists = async (p) =>
  stat(p).then(
    (s) => s.isFile(),
    () => false,
  );

const RETIRED_HREF =
  /href="\/(ta\/)?(resume|experience|case-studies|engineering|contact|cv)(["/#?.])/;
for (const f of files.filter((f) => /\.(html|xml|txt)$/.test(f))) {
  const text = await readFile(f, 'utf8');
  const name = rel(f);

  for (const m of text.matchAll(/<script\b([^>]*)>/g)) {
    const attrs = m[1];
    if (!/\bsrc=/.test(attrs) && !/type="application\/ld\+json"/.test(attrs))
      problems.push(`${name}: inline <script> would be blocked by the Content-Security-Policy`);
  }
  if (/mailto:|tel:/i.test(text)) problems.push(`${name}: no contact address belongs on this site`);
  if (/linkedin\.com/i.test(text)) problems.push(`${name}: no link to the retired profile`);
  if (RETIRED_HREF.test(text)) problems.push(`${name}: links to a retired address`);
  if (/\/(resume|experience|case-studies|engineering|contact)</.test(text) && name.endsWith('.xml'))
    problems.push(`${name}: sitemap lists a retired address`);

  if (!name.endsWith('.html')) continue;
  for (const m of text.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    const target = m[1];
    if (target.startsWith('//')) continue;
    const base = join(DIST, decodeURIComponent(target));
    const ok =
      (await exists(base)) ||
      (await exists(join(base, 'index.html'))) ||
      (await exists(base + '.html'));
    if (!ok) problems.push(`${name}: dead link ${target}`);
  }
}

if (problems.length) {
  console.error('check-dist: ' + problems.length + ' problem(s)\n  ' + problems.join('\n  '));
  process.exit(1);
}
console.log(`check-dist: ${files.length} files, output is clean`);
