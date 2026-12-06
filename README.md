# sab.me

Professional portfolio of Sabarish Krishnamoorthi, Staff Quality Engineer. Static site built with Astro, tested with Vitest and Playwright, deployed to Cloudflare.

The repository is itself part of the portfolio: every public claim on the site is a recorded, owner-approved fact, cited by id, and the build refuses output that breaks that rule.

## Run

```bash
npm ci
npm run dev        # local dev server
npm run build      # astro build → résumé PDF (≤ 2 pages, enforced) → output scan
npm run test:unit  # content integrity, token contrast, helpers
npm run test:e2e   # Playwright against dist/ (install browsers first: npx playwright install)
npm run lint       # eslint + prettier
npm run check      # astro check (TypeScript)
```

## Layout

- `src/content/` approved public content (YAML), validated by `src/lib/schemas.ts`
- `src/pages/` four routes plus 404 and robots
- `scripts/` build-time PDF renderer, output guard, static server, one-time WordPress export
- `tests/` unit and end-to-end suites
- `docs/` architecture, content model, design system, testing, deploy, decision log, plan
- `.private/` git-ignored; never built, never published

See `docs/` for the reasoning behind each choice.
