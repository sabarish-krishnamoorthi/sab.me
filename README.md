# sab.me — Sabarish | Money & Careers

Free, practical guides for working families in India, in English and Tamil. The brief, the
approved copy and the rules for this site are in [CLAUDE.md](CLAUDE.md); the approved mobile
picture is [design/sab-mobile.png](design/sab-mobile.png) (a reference only, never shipped).

## Pages

| English                          | Tamil                               | What it is                            |
| -------------------------------- | ----------------------------------- | ------------------------------------- |
| `/`                              | `/ta`                               | Homepage                              |
| `/tools`                         | `/ta/tools`                         | Every tool and guide, newest first    |
| `/tools/move-in-costs`           | `/ta/tools/move-in-costs`           | Compare move-in costs (calculator)    |
| `/tools/five-or-six-day-week`    | `/ta/tools/five-or-six-day-week`    | Five-day against six-day week         |
| `/guides/raise-vs-commute`       | `/ta/guides/raise-vs-commute`       | Raise against a longer commute        |
| `/guides/family-shop-experience` | `/ta/guides/family-shop-experience` | Family-shop work on a résumé          |
| `/ask`                           | `/ta/ask`                           | Suggest a problem (opens a post on X) |
| `/about`                         | `/ta/about`                         | About Sabarish                        |

Everything else returns the 404 page, including the addresses of the retired recruiting site.

## Run it

```bash
npm install
npm run build      # builds dist/ and scans it (scripts/check-dist.mjs)
npm run preview    # serves dist/ at http://127.0.0.1:4321
```

`npm run dev` starts the Astro dev server instead.

## Check it

```bash
npm run lint       # ESLint and Prettier
npm run check      # TypeScript, strictest
npm test           # unit tests: the sums, the copy, English/Tamil parity
npm run test:e2e   # browser tests against dist/ (run npm run build first)
```

## Where things are

- `src/i18n/en.ts`, `src/i18n/ta.ts`: all wording. The two files must have the same keys.
- `src/lib/calc.ts`, `src/lib/views.ts`: the sums and the lines shown for them. They run at
  build time (so the worked example is in the HTML) and in the browser.
- `src/scripts/`: the menu, the language switch and the calculators. Figures typed into a tool
  are never sent anywhere; they are mirrored only into the part of the address after `#`.
- `src/assets/art/`: the four illustrations, cut from the reference by `npm run art`.
- `src/styles/`: fonts and the one stylesheet. Colours are the sampled values in CLAUDE.md.
- `public/_headers`: security headers for Cloudflare, including the Content-Security-Policy.

## Deploying

Not automatic. `npm run deploy` builds and publishes to Cloudflare; run it only when asked.
