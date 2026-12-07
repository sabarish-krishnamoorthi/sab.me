# Content model

All public content lives in `src/content/` as YAML and is validated by the schemas in `src/lib/schemas.ts`. Private drafts live in `.private/` (git-ignored) and are never read by the build.

## Collections

**facts** (`facts/facts.yaml`) — `CareerFact { id: F-nnn, text, sourceType: owner|resume-2017|document, approvalStatus: approved|draft, visibility: public|private, updatedAt, metric? { value, label, explanation } }`.
Pages may only read facts through `getPublicFacts()` / `requireFact()` in `src/lib/content.ts`, which filter `approved` + `public`. `requireFact` throws at build time for anything else.

**experience** (`experience/*.yaml`) — `{ order, company, note?, clientsNote?, roles[] }` where a role is `{ title, entity?, start: YYYY-MM, end: YYYY-MM|null, bullets[{ text, factIds[] }] }`. Every bullet must cite at least one public fact (unit test).

**skills** (`skills/skills.yaml`) — `{ order, id, name, category, status: current|historical|learning, evidenceFactId }`. Rendered in authored order, grouped by status. The three groups are always labeled so a reader never mistakes a historical or learning skill for a current one.

**resume** (`resume/*.yaml`) — `{ roleFocus, published, updatedAt, pdfPath, headline, summary, highlightFactIds[], education[] }`. Highlights are rendered from facts, so a highlight can never say something a fact does not.

**caseStudies** (`case-studies/*.md`) — frontmatter `{ title, summary, order, approvalStatus, updatedAt, role, period, stack[], evidenceIds[], diagram { title, caption, steps[] }, walkthrough? { title, note, steps[{ label, does, example, why, failExample?, failWhy? }] }, lessons[], limits[] }`; body has exactly four sections: Problem, Constraints, My contribution, Approach and trade-offs. The page template adds Evidence (rendered from the cited facts), Lessons, and "What this study does not claim". The optional walkthrough (D46) uses invented, synthetic data only, and the schema rejects a note that does not say so. Percentages and speed-up multipliers are rejected by the unit tests unless a fact carries them.

## Résumé

There is one résumé record, `resume/staff-qe.yaml`, and one page and PDF built from it (D34, D35). Its `capabilities` list names at most three achievement groups in display order. Bullets of the current role carry a `capability` tag and are rendered under those group labels on the résumé; the experience page shows the same bullets as a plain list. The summary leads with the measurable regression result, which is then detailed once, in the first bullet. Skills are grouped on the résumé by their `category`; learning items appear under "Continuing professional development". Unit tests enforce the held title, the absence of aspirational titles, the manual pre-merge regression wording, the validation-versus-development distinction, non-overstated authority, and no percentages.

### Privately tailored copy

`npm run resume:private` produces an application copy of the PDF in `.private/resume/`. It adds one line under the contact details, read from the untracked `.private/resume-private.txt`. The line is passed to a throwaway build through an environment variable, the intermediate build is deleted, and nothing about it is committed or deployed. Public builds never set the variable, and the private banned-term list rejects the line's wording if it ever reached public output.

### Résumé structure (D42)

`resume/staff-qe.yaml` holds `impact` (three or four cited outcomes, shown first) and `skillGroups` (which skill categories share a résumé line). Experience bullets may set `onResume: false` when promoted to the impact section, and `resumeText` for shorter résumé wording; the experience page always shows the full `text`. Older companies set `resumeLine`, a one-line summary used on the résumé instead of their bullets. `**bold**` in bullet or impact text is rendered as bold by `src/components/Emphasis.astro`; nothing else is interpreted.

### Homepage expertise

`expertise/expertise.yaml` holds the homepage expertise groups: title, one sentence, a few terms, and the facts they rest on.

## Drafts

A case study with `approvalStatus: draft` is not built into production at all: no page, no index entry, no navigation link, no sitemap entry. `npm run build:drafts` writes a separate review build to `.draft-dist/` with drafts visible, bannered and marked noindex; `npm run preview:drafts` serves it on port 4322. The draft banner text is a banned term in the production output scan, so a draft cannot ship by accident. To publish, the owner approves and the status changes to `approved` in a pull request.

## Approval workflow

1. Owner states or confirms a fact in writing.
2. It is added to `facts.yaml` with `approvalStatus: approved`, `visibility: public`, `sourceType`, and today's date.
3. Pages cite it by id. Unit tests fail on a dangling or unapproved citation.
4. The output scan refuses builds containing internal names, compensation terms, visa terms, draft markers or phone numbers.

To retract a fact, set `visibility: private` or `approvalStatus: draft`; the next build fails wherever it is still cited, which is the point.

## Banned terms

Maintained in `scripts/check-dist.mjs` and mirrored in `tests/unit/content.test.ts`. Keep the two lists identical.
