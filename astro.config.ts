import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Static, prerendered site. No adapter: output is plain files served by Cloudflare static assets.
export default defineConfig({
  site: 'https://sab.me',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'directory' },
  // Keep whitespace between inline elements (Astro 7 defaults to JSX-style collapsing).
  compressHTML: true,
  // Never inline scripts: the Content-Security-Policy allows only same-origin script files
  // (script-src 'self'), so an inline <script> would be blocked in production.
  vite: { build: { assetsInlineLimit: 0 } },
  integrations: [
    sitemap({
      // Only public, published routes belong in the sitemap. 404 is excluded by Astro already.
      filter: (page) => !page.includes('/404'),
    }),
  ],
});
