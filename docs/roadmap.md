# Roadmap

Owner-approved scope as of 2026-12-06 (supersedes the phase table in `docs/plan/p0-plan.md` §7 where they differ). Priority rule: features are ranked by their contribution to professional credibility, technical differentiation and recruiter conversion, for Staff, Principal and Architect-level roles.

## P0 — launch foundation

| Item                                                                                                                                | Status                                    |
| ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Home, experience, résumé, contact; SEO; security headers                                                                            | Built, deployed to preview                |
| Content model with approved facts and output guard                                                                                  | Built                                     |
| CI: lint, typecheck, unit, build, e2e in five browser profiles                                                                      | Built, green                              |
| Cloudflare preview deployment                                                                                                       | Done; custom-domain cutover pending owner |
| Three engineering case studies, each on its own page with a generalized diagram                                                     | In progress (`feat/case-studies`)         |
| One résumé positioned for Staff, Principal and Architect-level roles, with three achievement groups for the current role (D34, D35) | Built                                     |
| Lighthouse CI with performance budgets                                                                                              | Planned                                   |

## P1 — credibility

| Item                   | Rule                                                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Recruiter contact form | Lightweight; spam protection, server-side validation, minimal retention. Email and LinkedIn remain.                        |
| Technical insights     | AI-assisted drafting allowed; must reflect the owner's real expertise and be approved before publication. No placeholders. |
| Recommendations        | Genuine only, with each author's permission.                                                                               |

## P2 — differentiation (kept on the roadmap; must not delay launch)

AI career assistant, evidence-based job-description matching, further interactive engineering demonstrations (the first, the regression walkthrough, shipped under D46). Rules in `CLAUDE.md` §7 still apply: approved public content only, citations, no match score, cost limits, graceful fallback.

## Deferred

- Real-user monitoring, until traffic exists.
- Private admin tooling.

## Working agreement

- Every change lands through a branch and a pull request; `main` moves only by merge after CI is green.
- Nothing is published without the owner's approval of the content. Draft content is excluded from production builds by status, not by convention.
- The approved palette, typography and information hierarchy apply to every module.
