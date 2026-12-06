#!/usr/bin/env node
// One-time, read-only export of the legacy WordPress site via its public REST API.
// Usage: node scripts/export-wordpress.mjs <site-url> <out-dir>
// Writes posts.json, tags.json, categories.json, media.json and one Markdown file per post.
// No credentials are used; only publicly readable endpoints are touched.
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [site = 'https://sab.me', outDir = '.private/wordpress-export'] = process.argv.slice(2);
const api = `${site.replace(/\/$/, '')}/wp-json/wp/v2`;

async function all(endpoint) {
  const items = [];
  for (let page = 1; ; page++) {
    const res = await fetch(`${api}/${endpoint}?per_page=100&page=${page}`);
    if (res.status === 400) break; // past last page
    if (!res.ok) throw new Error(`${endpoint} page ${page}: HTTP ${res.status}`);
    const batch = await res.json();
    items.push(...batch);
    const totalPages = Number(res.headers.get('x-wp-totalpages') ?? 1);
    if (page >= totalPages) break;
  }
  return items;
}

const strip = (html) =>
  html
    .replace(/<\/p>\s*/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#8217;/g, '’')
    .replace(/&#8216;/g, '‘')
    .replace(/&#8220;/g, '“')
    .replace(/&#8221;/g, '”')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&hellip;/g, '…')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

await mkdir(join(outDir, 'posts'), { recursive: true });
const [posts, tags, categories, media] = await Promise.all([
  all('posts'),
  all('tags'),
  all('categories'),
  all('media'),
]);
const tagName = Object.fromEntries(tags.map((t) => [t.id, t.name]));
const catName = Object.fromEntries(categories.map((c) => [c.id, c.name]));

await writeFile(join(outDir, 'posts.json'), JSON.stringify(posts, null, 2));
await writeFile(join(outDir, 'tags.json'), JSON.stringify(tags, null, 2));
await writeFile(join(outDir, 'categories.json'), JSON.stringify(categories, null, 2));
await writeFile(join(outDir, 'media.json'), JSON.stringify(media, null, 2));

const urls = [];
for (const p of posts) {
  const fm = [
    '---',
    `title: ${JSON.stringify(strip(p.title.rendered))}`,
    `slug: ${p.slug}`,
    `date: ${p.date}`,
    `modified: ${p.modified}`,
    `original_url: ${p.link}`,
    `categories: ${JSON.stringify(p.categories.map((c) => catName[c]))}`,
    `tags: ${JSON.stringify(p.tags.map((t) => tagName[t]))}`,
    '---',
    '',
  ].join('\n');
  await writeFile(
    join(outDir, 'posts', `${p.date.slice(0, 10)}-${p.slug}.md`),
    fm + strip(p.content.rendered) + '\n',
  );
  urls.push(p.link);
}
await writeFile(join(outDir, 'urls.txt'), urls.join('\n') + '\n');
console.log(
  `exported ${posts.length} posts, ${tags.length} tags, ${categories.length} categories, ${media.length} media records to ${outDir}`,
);
