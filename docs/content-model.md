# Content model

All public content lives in `src/content/` as YAML and is validated by the schemas in `src/lib/schemas.ts`. Private drafts live in `.private/` (git-ignored) and are never read by the build.

## Collections

**facts** (`facts/facts.yaml`) — `CareerFact { id: F-nnn, text, sourceType: owner|resume-2017|document, approvalStatus: approved|draft, visibility: public|private, updatedAt, metric? { value, label, explanation } }`.
Pages may only read facts through `getPublicFacts()` / `requireFact()` in `src/lib/content.ts`, which filter `approved` + `public`. `requireFact` throws at build time for anything else.

**experience** (`experience/*.yaml`) — `{ order, company, note?, clientsNote?, roles[] }` where a role is `{ title, entity?, start: YYYY-MM, end: YYYY-MM|null, bullets[{ text, factIds[] }] }`. Every bullet must cite at least one public fact (unit test).

**skills** (`skills/skills.yaml`) — `{ order, id, name, category, status: current|historical|learning, evidenceFactId }`. Rendered in authored order, grouped by status. The three groups are always labeled so a reader never mistakes a historical or learning skill for a current one.

**resume** (`resume/*.yaml`) — `{ roleFocus, published, updatedAt, pdfPath, headline, summary, highlightFactIds[], education[] }`. Highlights are rendered from facts, so a highlight can never say something a fact does not.

## Approval workflow

1. Owner states or confirms a fact in writing.
2. It is added to `facts.yaml` with `approvalStatus: approved`, `visibility: public`, `sourceType`, and today's date.
3. Pages cite it by id. Unit tests fail on a dangling or unapproved citation.
4. The output scan refuses builds containing internal names, client names, compensation terms, visa terms, draft markers or phone numbers.

To retract a fact, set `visibility: private` or `approvalStatus: draft`; the next build fails wherever it is still cited, which is the point.

## Banned terms

Maintained in `scripts/check-dist.mjs` and mirrored in `tests/unit/content.test.ts`. Keep the two lists identical.
