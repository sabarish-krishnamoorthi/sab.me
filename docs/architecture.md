# Architecture (P0)

Static site. No server, database, authentication or AI provider is involved in serving any public page.

| Concern   | Choice                                                        | Why                                                                                                   |
| --------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Framework | Astro 7, `output: 'static'`                                   | Zero client JavaScript by default; Zod-validated content collections; MDX later if needed.            |
| Language  | TypeScript 5.9, `astro/tsconfigs/strictest`                   | Astro's checker does not yet support TypeScript 7.                                                    |
| Styling   | Plain CSS with custom properties (`src/styles/tokens.css`)    | Four pages do not justify a utility framework. Tokens are testable.                                   |
| Fonts     | Inter and Manrope variable WOFF2 via `@fontsource-variable/*` | Self-hosted, SIL OFL, subset by unicode-range.                                                        |
| Images    | `astro:assets` `<Picture>` with AVIF and WebP                 | Portrait master in `src/assets/portrait/`; responsive sizes generated at build.                       |
| Hosting   | Cloudflare Workers static assets (`wrangler.jsonc`)           | Owner decision D5. `_headers` and `_redirects` in `public/`.                                          |
| Résumé    | One YAML source renders `/resume` and the PDF                 | `scripts/build-resume-pdf.mjs` prints the built page with Chromium and fails if it exceeds two pages. |
| CI        | GitHub Actions (`.github/workflows/ci.yml`)                   | lint → typecheck → unit → build (with PDF + output scan) → e2e in five browser projects → reports.    |

## Request path

Browser → Cloudflare edge → static file from `dist/`. No functions run. A missing path returns `dist/404.html` with status 404.

## Build path

`astro build` → `dist/` → `build-resume-pdf.mjs` (serves `dist/` locally, prints `/resume`, asserts ≤ 2 pages, writes the PDF into `dist/resume/`) → `check-dist.mjs` (scans every text file in `dist/` for banned terms and phone patterns, verifies required files).

## Content guarantees

See `docs/content-model.md`. In short: schema at build, cross-record integrity in unit tests, banned-term scan on the output. A private fact (`F-999`) exists on purpose so the tests can prove the public filter works.

## Client-side JavaScript

One small script, for the regression walkthrough (D46), loaded as a same-origin file on that page only. The page is complete without it. `check-dist.mjs` fails the build on any inline executable script, because the Content-Security-Policy allows only `script-src 'self'`; `astro.config.ts` sets `assetsInlineLimit: 0` so Astro never inlines one. Page transitions (D45), entrance motion (D47) and the dark theme (D48) are CSS only.

## What is deliberately absent in P0

Contact form, analytics, client-side routing, case-study pages, AI features, admin. See `docs/plan/p0-plan.md` §7 and `docs/decisions.md`.
