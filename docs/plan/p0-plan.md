# sab.me — P0 architecture and implementation plan (DRAFT, awaiting owner decisions)

Status: draft for review · Date: 2026-12-06 · Nothing has been scaffolded, committed or deployed.

Owner decisions received 2026-12-06 are recorded in `docs/decisions.md`; the tables below still show the original options for traceability. Hosting changed to Cloudflare (D5). Stack is Astro (D4). Blog will be deleted (D3).

This document is public-safe. It contains no compensation, immigration, relocation or application details.

---

## 1. What exists today (inspected 2026-12-06)

| Item                             | Finding                                                                                                                                                                                                                                                                                                                                                                                           |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Local repo `/Volumes/git/sab.me` | Not a git repository. Contains only `CLAUDE.md`. No code, no content, no assets.                                                                                                                                                                                                                                                                                                                  |
| Live site `https://sab.me`       | WordPress 7.1.5 on GoDaddy shared hosting (Apache, PHP 8.3). Theme `gridbook-blog` (child of `logbook-wp`). Site title "Sabarish", tagline "Favorite read by".                                                                                                                                                                                                                                    |
| Content                          | 127 posts, all in one category `life-lessons`, dated 2010-06-16 to 2015-02-02. 0 WordPress pages. 34 tags. 6 media items. Posts are 550–2,800 characters of motivational prose, no images. ~37% of posts carry a source/credit/link marker, so a large share is collected rather than authored.                                                                                                   |
| URL structure                    | `https://sab.me/life-lessons/<slug>/`. Also `/category/life-lessons/`, `/tag/<x>/`, `/author/admin/`, `/feed/`, `/?p=<id>`, `/wp-sitemap*.xml`, `/wp-json/*`.                                                                                                                                                                                                                                     |
| `/reading`                       | Returns 404. The route named in the brief does not exist. The "reading collection" is the Life Lessons blog.                                                                                                                                                                                                                                                                                      |
| DNS                              | Nameservers `ns05/ns06.domaincontrol.com` (GoDaddy). `A` record 50.63.176.67 (GoDaddy hosting). `www` is a CNAME to the apex. Not on Cloudflare. Mail records: see §1.1.                                                                                                                                                                                                                          |
| Exposure notes                   | Username `admin` is enumerable via `/wp-sitemap-users-1.xml` and `/author/admin/`. `x-powered-by: PHP` header is on. `llar/v1` REST namespace indicates the Limit Login Attempts Reloaded plugin is installed, which usually means brute-force attempts have been observed. None of this is in scope to fix; it is a reason to retire the install rather than keep it alive next to the new site. |
| LinkedIn                         | `https://www.linkedin.com/in/symplr/` resolves (HTTP 200) to a profile titled "Sabarish Krishnamoorthi - symplr". The vanity slug is the employer's name.                                                                                                                                                                                                                                         |

### 1.1 Mail records

`sab.me` has no MX, SPF (TXT) or DMARC records. No email is hosted on the domain, so the DNS cutover only touches the `A` and `www` records. The suggested "domain email" in the brief would be a new setup, not a migration.

---

## 2. Assumptions in the brief that I am challenging

These are the points where I think the brief, as written, works against its own goal. Each needs an owner decision; my recommendation is attached.

1. **Scope is inverted relative to the goal.** The private objective has a deadline and the brief itself says to start applications independently of the site. Yet the brief specifies 10 routes, an admin area, a job tracker, two AI features, Supabase, and optional pgvector. The site is not what gets you a Staff/Principal offer; the résumé, the LinkedIn profile, referrals and interview performance are. The site's job is to be a fast, credible, non-embarrassing landing page when someone searches your name after seeing your résumé. **Recommendation:** ship P0 only, make it excellent, then stop building the site and spend the time on applications. Revisit P1 articles only if you have real articles to write. Treat P2 and P3 as "after offer".

2. **The hero copy is generic.** "Engineering quality into complex systems" could belong to any of ten thousand QE portfolios and reads as model-generated, which the brief explicitly forbids. The one claim nobody else can make is the specific one. **Recommendation:** lead with the specific outcome in first person, for example "I cut a four-day manual API regression to 90 minutes and made it run on every merge." Exact wording needs your approval; the principle is specificity over abstraction.

3. **The evidence strip is three weak numbers and one strong one.** "4 days → 90 minutes" is strong. "~200 workflows" is meaningless without context. "4 teams supported" undersells and is ambiguous (the brief itself clarifies it is technical direction, not management). "16+ years" is fine but ordinary. **Recommendation:** a strip of at most three items, each with a one-line plain-English footnote; or fold the strong metric into the hero and drop the strip.

4. **The design tokens are Tailwind's default palette, verbatim.** `#0F172A` is `slate-900`, `#1D4ED8` is `blue-700`, `#047857` is `emerald-700`, `#475569` is `slate-600`, `#F8FAFC` is `slate-50`, `#E2E8F0` is `slate-200`. Manrope + Inter is the default AI-suggested pairing. This is precisely the "generic template" look the brief says to avoid. **Recommendation:** keep the structure (one ink, one accent, one success, warm neutrals) but choose values deliberately, and let typography and whitespace carry the identity. Decide this once, before any component is built.

5. **"Preserve `/reading`" preserves a route that does not exist.** The real archive is 127 posts at `/life-lessons/<slug>/`, a substantial share of which is other people's writing collected without clear attribution. On a recruiter-first professional domain, "Two Wolves Within Us" next to "Staff Quality Engineer" is brand noise, and republishing collected text on a new site raises a copyright question that the old blog could ignore. **Recommendation:** export everything now (read-only, via the public REST API) so nothing is lost, then choose one of: (a) keep only the posts you wrote, at the same URLs, under a plain "Archive" section not linked from the homepage nav; (b) retire the blog with HTTP 410 on the old URLs. I lean (b) unless the posts matter to you personally; a 16-year-old motivational blog has no bearing on a Staff QE search. Do not create a `/reading` route.

6. **The contact form is cost without benefit in P0.** A form means a server route, an email provider account, spam control, a privacy notice, failure states and tests, for a recruiter who will click the LinkedIn or mailto link anyway. **Recommendation:** P0 contact is email + LinkedIn + résumé. Form moves to P1 if ever.

7. **The LinkedIn slug is your employer's name.** `/in/symplr/` reads as a company page, confuses recruiters, and becomes awkward the day you leave. LinkedIn does not redirect old custom URLs. **Recommendation:** change it to your name before launch so the site, résumé and schema only ever link the new URL. This is a one-minute change you make yourself.

8. **Next.js is the default, not necessarily the fit.** P0 and P1 are content pages with near-zero interaction. The brief's own requirements (validated structured content with Zod, prerendered routes, minimal client JS, Lighthouse ≥95 mobile) are what Astro does out of the box: content collections are Zod-validated, pages ship no JavaScript unless you opt in, MDX is native, and server endpoints exist for the day P2 arrives. Next.js App Router is excellent but you will spend effort keeping client JS small and the React runtime is a fixed cost on every page. **Recommendation:** Astro for P0–P1. If you want Next.js because it is more legible on a résumé or you intend to build P2 for real, say so and the plan below changes only in the file tree, not in shape.

9. **"Candidate–Role Alignment" is a portfolio demo wearing a recruiter-tool costume.** Few recruiters will paste a job description into a candidate's own site, and the output is self-assessed by construction. If it is built, it should be labeled honestly as an engineering demonstration of evaluation, grounding and cost control. **Recommendation:** defer entirely; the responsible-AI story is told better by Case Study 3 and a visible eval harness in the repo.

10. **A private job tracker inside the website repo is procrastination disguised as engineering.** Use a spreadsheet. **Recommendation:** delete P3 job tracker from the roadmap.

11. **`CLAUDE.md` contains private material.** It stated private objective details. The folder is not yet a git repository, so nothing has leaked, but the moment it is committed it is in history forever, and if the repository is ever made public (the brief says the site is "itself evidence of quality engineering", which only works if people can see the code) it is exposed. **Recommendation:** before the first commit, split the private objective into an untracked file (for example `.private/objective.md`, gitignored) and keep `CLAUDE.md` public-safe.

12. **"Scrum Developer" as a job title.** It is an unusual title and will draw a recruiter's eye. If it is the exact HR title, keep it with a one-line explanation; if it is a role description, use the actual title. Needs confirmation.

---

## 3. Decisions required before scaffolding

| #   | Decision                   | Options                                                                                                                     | My recommendation                                                                                                                                                      |
| --- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Deadline and weekly effort | Date + hours/week                                                                                                           | Drives everything else. No default.                                                                                                                                    |
| D2  | Repository visibility      | Public from day one / private / private now, public later                                                                   | Public from day one, with §2.11 done first. A public, tested, CI-gated repo is the actual portfolio piece.                                                             |
| D3  | Life Lessons archive       | Keep authored posts at same URLs / retire with 410 / keep all                                                               | Retire with 410, after a full export is saved.                                                                                                                         |
| D4  | Stack                      | Astro / Next.js                                                                                                             | Astro (see §2.8).                                                                                                                                                      |
| D5  | Hosting                    | Vercel / Cloudflare                                                                                                         | **Decided: Cloudflare.** Static build. Apex domain needs Cloudflare DNS, so nameservers move from GoDaddy to Cloudflare. No mail records exist, so nothing else moves. |
| D6  | Contact channel            | Email + LinkedIn only / add form                                                                                            | Email + LinkedIn only in P0.                                                                                                                                           |
| D7  | Résumé source              | Owner supplies current résumé file                                                                                          | **Supplied file is a one-page 2017-era résumé ending at Hexaware.** A current master résumé covering 2018–2026 is now deliverable #1, before the site.                 |
| D8  | Professional photo         | Yes / no                                                                                                                    | Yes if you have one you like; it measurably increases trust on a personal site.                                                                                        |
| D9  | Employer-term clearance    | Is the current initiative's internal product name publicly marketed? Any employer policy on publishing engineering metrics? | If not public, describe it generically ("an enterprise data integration platform").                                                                                    |
| D10 | Recommendations            | Permission obtained from each author / skip                                                                                 | Skip in P0.                                                                                                                                                            |
| D11 | Design tokens              | Accept defaults / choose deliberately                                                                                       | Choose deliberately (§2.4).                                                                                                                                            |
| D12 | LinkedIn slug              | Change before launch / keep                                                                                                 | Change before launch.                                                                                                                                                  |
| D13 | Access                     | Confirm you hold WordPress admin, GoDaddy DNS, and GoDaddy hosting logins                                                   | Required for cutover.                                                                                                                                                  |
| D14 | Hexaware end date          | Confirm month                                                                                                               | Résumé says "2018"; GE Healthcare start is 2018-05-22, so end ≤ May 2018.                                                                                              |

---

## 4. Proposed P0 architecture (D3 retire, D4 Astro, D5 Cloudflare, D6 no form; D2 pending)

### 4.1 Principles

- Content is data. Every public claim is a record with `approvalStatus` and `visibility`. The build fails if an unapproved or private record is referenced by a public page.
- Zero client JavaScript on public routes except the theme toggle and skip-link focus management. No framework runtime shipped.
- One résumé source renders both the HTML page and the PDF.
- The repository is the portfolio: tests, CI and content validation are first-class and visible.

### 4.2 File tree

```
sab.me/
├── CLAUDE.md                      # public-safe brief (private objective moved out)
├── .private/                      # gitignored: objective, drafts, unapproved facts
├── .gitignore  .nvmrc  package.json  pnpm-lock.yaml
├── astro.config.ts  tsconfig.json  playwright.config.ts  vitest.config.ts
├── src/
│   ├── content.config.ts          # Zod schemas: careerFacts, experience, skills, resume, caseStudies
│   ├── content/
│   │   ├── facts/career-facts.yaml        # CareerFact {id,text,sourceType,approvalStatus,visibility,updatedAt}
│   │   ├── experience/*.yaml              # Experience {id,company,title,start,end,factIds[]}
│   │   ├── skills/skills.yaml             # Skill {name,category,evidenceFactId,status: current|historical|learning}
│   │   ├── resume/staff-qe.md             # single source → /resume HTML and PDF
│   │   └── case-studies/                  # P1; schema defined now, empty in P0
│   ├── lib/
│   │   ├── content.ts                     # loaders that filter approved+public only
│   │   └── seo.ts                         # title/description/canonical/OG/Person JSON-LD
│   ├── layouts/Base.astro
│   ├── components/                        # Header, Footer, SkipLink, EvidenceStrip, Timeline, Section, ThemeToggle
│   ├── styles/tokens.css  global.css  print.css
│   └── pages/
│       ├── index.astro  resume.astro  experience.astro  contact.astro
│       ├── 404.astro
│       └── robots.txt.ts                  # sitemap via @astrojs/sitemap
├── public/
│   ├── fonts/*.woff2                      # self-hosted, OFL-licensed
│   ├── og/*.png
│   └── resume/sabarish-krishnamoorthi-resume.pdf   # generated by scripts/build-resume-pdf.ts
├── assets/portrait/                   # approved headshot masters (already present)
├── scripts/
│   ├── export-wordpress.ts                # one-time: REST API → archive/ (read-only, no credentials)
│   ├── build-resume-pdf.ts                # Playwright print-to-PDF of /resume, asserts ≤ 2 pages
│   └── validate-content.ts                # broken citations, duplicate ids, unapproved refs, private leakage in dist/
├── tests/
│   ├── unit/                              # Vitest: schemas, filters, seo helpers
│   └── e2e/                               # Playwright: routes, a11y (axe), keyboard, reduced-motion, redirects, PDF
├── docs/                                  # this plan, decision log, content approval register
├── vercel.json                            # 410s for retired WordPress URLs, security headers
└── .github/workflows/ci.yml
```

### 4.3 Routes (P0)

| Route         | Content                                                                                                  | JS   |
| ------------- | -------------------------------------------------------------------------------------------------------- | ---- |
| `/`           | Header → hero + résumé link → evidence (≤3 items, footnoted) → employment timeline → education → contact | none |
| `/resume`     | Single-column HTML résumé from `resume/staff-qe.md`; "Last updated" date; print stylesheet; PDF link     | none |
| `/experience` | Role progression with facts; current vs historical skills clearly separated                              | none |
| `/contact`    | Email, LinkedIn, résumé. Plain links.                                                                    | none |
| `/404`        | Links back                                                                                               | none |

### 4.4 Content model and guardrails

- Schemas enforced at build by Astro content collections (Zod).
- `visibility: private` records may exist in `.private/` only; `src/content/` is public by definition.
- `scripts/validate-content.ts` runs in CI: every `factId` referenced resolves; every referenced fact is `approved` + `public`; no duplicate ids; grep `dist/` for any id listed in the private register.
- Metrics each carry `explanation` and `approvalStatus`; the evidence strip component refuses to render a metric without both.

### 4.5 Résumé pipeline

`resume/staff-qe.md` → `/resume` page (semantic HTML, print CSS) → `build-resume-pdf.ts` opens the built page in Playwright Chromium, prints to PDF, asserts page count ≤ 2 and that text is selectable → committed to `public/resume/` (or produced in CI and deployed; decide at scaffold). Variants for Principal/Architect are P1 and private until approved.

### 4.6 SEO baseline

Per-route title/description, canonical, OG image, `Person` JSON-LD using only approved facts with `sameAs` → LinkedIn. Sitemap of public routes only. `robots.txt` disallows nothing in P0 (no private routes exist).

### 4.7 Hosting and migration

1. Export WordPress content via REST API to `archive/` (outside `src/`, or outside the repo if D3 = retire). Save the export regardless of D3.
2. Build and deploy to Cloudflare on its preview hostname. Run the full e2e suite against it.
3. Owner approves preview.
4. Add `sab.me` to Cloudflare (free plan), import the existing records, then change nameservers at GoDaddy to the two Cloudflare nameservers. Attach the apex and `www` to the Cloudflare project. Owner performs the nameserver change; I prepare the exact records.
5. Retired WordPress paths fall through to the custom 404 page, which explains the retirement (static hosting cannot emit 410). `/feed` and `/wp-sitemap*` redirect to the new sitemap via `public/_redirects`.
6. Keep GoDaddy hosting for 30 days as rollback, then cancel it and delete the WordPress install.
   Rollback: switch nameservers back to GoDaddy (records there are untouched).

### 4.8 Test plan

| Layer     | Tool                                                             | Covers                                                                                                                                                                       |
| --------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Content   | Vitest + `validate-content.ts`                                   | schemas, approval/visibility filters, citation integrity, private-id leakage in `dist/`                                                                                      |
| Unit      | Vitest                                                           | seo helpers, date/duration formatting (e.g. "16+ years" computed from 2010-06, not hardcoded)                                                                                |
| E2E       | Playwright, Chromium/Firefox/WebKit + iPhone and Pixel viewports | every route 200, skip link, keyboard-only flow home → résumé PDF, résumé PDF exists and ≤ 2 pages, no horizontal scroll at 320px, `prefers-reduced-motion` honored, 404 page |
| A11y      | axe-core in Playwright + manual checklist                        | zero serious/critical per route; manual: focus order, heading outline, contrast in both themes                                                                               |
| Links     | custom crawler in e2e                                            | no broken internal links; external links resolve                                                                                                                             |
| Redirects | Playwright against preview                                       | retired URLs return 410/301 as specified                                                                                                                                     |
| Perf      | Lighthouse CI (informational, not gating)                        | mobile performance/a11y ≥ 95 target                                                                                                                                          |

CI (`ci.yml`): pnpm install --frozen-lockfile → lint → typecheck → vitest → astro build → validate-content → playwright → upload reports. Merge requires all but Lighthouse.

### 4.9 Dependencies

Pinned at scaffold time to current stable from official docs, never guessed: Astro, @astrojs/mdx, @astrojs/sitemap, @astrojs/vercel, TypeScript, Tailwind (optional; plain CSS with tokens is enough for P0), Vitest, Playwright, @axe-core/playwright, pdf-parse (page-count assertion), Lighthouse CI. Fonts: Manrope and Inter are SIL OFL, self-hosted as variable WOFF2, subject to D11.

---

## 5. Homepage wireframe (desktop; mobile stacks in the same order)

```
┌──────────────────────────────────────────────────────────────┐
│ sab.me                      Experience  Résumé  Contact  [☾] │  header, 14–15px
├──────────────────────────────────────────────────────────────┤
│ Sabarish Krishnamoorthi · Staff Quality Engineer             │  eyebrow
│                                                              │
│ <Specific first-person headline, ≤ 12 words>                 │  display 48–56px
│ <Two-sentence support: domain, years, what you do for teams> │  18px, measure ≤ 70ch
│                                                              │
│ [ Download résumé (PDF, 2 pages, updated 2026-12) ]  LinkedIn│  primary + tertiary
├──────────────────────────────────────────────────────────────┤
│  4 days → 90 min        ~200 workflows        16+ years      │  ≤3 items, tabular nums
│  manual API regression  self-contained,       since 2010     │  one-line footnote each
│  now automated per merge  setup→verify→cleanup               │
├──────────────────────────────────────────────────────────────┤
│ Where I've worked                                            │  timeline, 4 rows
│ 2018– symplr (via GE Healthcare, Virence)  Staff QE          │
│ 2015–18 Hexaware · 2014–15 Capgemini · 2010–13 iGATE         │
│ MS Software Engineering, BITS Pilani · BE ECE, Anna Univ.    │
├──────────────────────────────────────────────────────────────┤
│ Featured: Four-day regression → 90 minutes      (P1 link)    │  P0: short paragraph, no link
├──────────────────────────────────────────────────────────────┤
│ What I work on now  |  What I've used before  |  Learning    │  three clearly labeled lists
├──────────────────────────────────────────────────────────────┤
│ Get in touch: email · LinkedIn · résumé           footer      │
└──────────────────────────────────────────────────────────────┘
```

No portrait unless D8 = yes. No AI section in P0.

---

## 6. Content approval register (to be filled before build)

| Evidence ID | Claim                                                                                          | Source          | Approval             | Public |
| ----------- | ---------------------------------------------------------------------------------------------- | --------------- | -------------------- | ------ |
| F-001       | 16+ years, career began June 2010                                                              | owner           | pending              | yes    |
| F-002       | Staff Quality Engineer, symplr, promoted 2023-07-24                                            | owner           | pending              | yes    |
| F-003       | Joined GE Healthcare 2018-05-22; continuity through Virence to symplr                          | owner           | pending              | yes    |
| F-004       | Four-day manual API regression → 90 minutes automated                                          | owner           | pending (D9)         | yes    |
| F-005       | ~200 self-contained workflows with data creation, validation, cleanup                          | owner           | pending (D9)         | yes    |
| F-006       | Regression runs after each merge to main                                                       | owner           | pending (D9)         | yes    |
| F-007       | Technical direction to four contracting teams (not management)                                 | owner           | pending (D9)         | yes    |
| F-008       | Current stack: ReadyAPI, Groovy, GitHub Actions; validation of AWS Lambda/S3-based systems     | owner           | pending              | yes    |
| F-009       | Practical Claude use: prompt templates, model/effort selection, token efficiency (qualitative) | owner           | pending              | yes    |
| F-010       | Hexaware Jul 2015–2018, Senior SE then "Scrum Developer" (D12 in §2)                           | owner           | pending (D14, §2.12) | yes    |
| F-011       | Capgemini Jan 2014–Jun 2015, Associate Consultant                                              | owner           | pending              | yes    |
| F-012       | iGATE Jun 2010–Dec 2013                                                                        | owner           | pending              | yes    |
| F-013       | MS Software Engineering, BITS Pilani, Feb 2013; BE ECE, Anna University, May 2009              | owner           | pending              | yes    |
| F-014       | Contact: email, LinkedIn URL (post-D12)                                                        | owner           | pending              | yes    |
| —           | Current initiative's internal product name                                                     | employer        | pending (D9)         | TBD    |
| —           | Client names under Hexaware/Capgemini/iGATE (recorded privately)                               | employer/client | pending              | TBD    |

---

## 7. What I would cut from the roadmap entirely

- `/reading` route (does not exist; see D3).
- Contact form (P0), job tracker (P3), Candidate–Role Alignment (P2), pgvector, Supabase, Sentry, analytics beyond a privacy-respecting page counter.
- Dark theme as a P0 requirement: ship light only, add dark in P1 with independent contrast checks.

## 8. Next step

Owner answers D1–D14 (chat is fine). I then update this file, record the decisions in `docs/decisions.md`, and scaffold P0 in small reviewable steps. No commit, deploy or DNS change without explicit approval.
