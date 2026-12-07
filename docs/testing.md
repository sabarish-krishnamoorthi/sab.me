# Testing

| Layer             | Tool                                                        | What it proves                                                                                                                                                      |
| ----------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Content integrity | Vitest, `tests/unit/content.test.ts`                        | schemas parse; ids unique; every bullet, skill and highlight cites an approved public fact; role dates ordered; no banned terms in source.                          |
| Design tokens     | Vitest, `tests/unit/tokens.test.ts`                         | WCAG contrast ≥ 4.5:1 for every text pair, ≥ 3:1 for focus.                                                                                                         |
| Helpers           | Vitest, `tests/unit/content-helpers.test.ts`                | years-of-experience arithmetic, date formatting.                                                                                                                    |
| Output            | `scripts/check-dist.mjs`                                    | built HTML/XML/TXT contain no internal names, compensation or visa terms, draft markers or phone numbers; required files exist; PDF present.                        |
| Résumé PDF        | `scripts/build-resume-pdf.mjs` + `tests/e2e/resume.spec.ts` | PDF renders, is ≤ 2 pages, downloads with the right content type.                                                                                                   |
| Routes and SEO    | Playwright, `tests/e2e/routes.spec.ts`                      | each route 200 with one h1, title, description, canonical; 404 for legacy blog URLs with an explanation; robots and sitemap; Person JSON-LD without private fields. |
| Accessibility     | Playwright + axe, `tests/e2e/a11y.spec.ts`                  | no serious/critical violations (WCAG 2.2 AA tags); skip link; keyboard path to the PDF; heading outline.                                                            |
| Layout            | Playwright, `tests/e2e/layout.spec.ts`                      | no horizontal scroll at 320–1280px; CTA in viewport on a phone; all internal links resolve; nothing animates under reduced motion.                                  |

Case studies: `tests/unit/case-studies.test.ts` (schema, citations, section order, no banned terms, no unsupported precision) and `tests/e2e/case-studies.spec.ts`, which is data-driven from the content records: drafts must return 404 in production, and visible studies must render every section, a labelled diagram, pass axe and not overflow. CI runs it twice, against the production build and against the draft review build.

Résumé PDF text: `tests/e2e/resume.spec.ts` extracts the PDF with pdf.js and fails if it exceeds 600 text fragments, if key phrases are missing, or if the page-2 identifier is missing or appears on page 1. Homepage structure and the absence of internal wording are checked in `tests/e2e/home.spec.ts`.

Browsers: Chromium, Firefox, WebKit, iPhone 13, Pixel 7 (`playwright.config.ts`). E2E runs against the production build in `dist/` served by `scripts/serve-dist.mjs`, never against the dev server.

Commands: `npm run lint`, `npm run check`, `npm run test:unit`, `npm run build`, `npm run test:e2e`.

Not automated and still required before launch: manual keyboard and screen-reader pass, manual contrast check of the rendered pages, Lighthouse on the deployed preview. Automated scans do not establish WCAG conformance; they only catch a class of regressions.
