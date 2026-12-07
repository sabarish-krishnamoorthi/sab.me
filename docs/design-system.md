# Design system (P0)

Light and dark themes (D48). The dark theme follows the visitor's system setting, on screen only; there is no toggle, so no script runs before paint, and print always uses the light palette. Dark values: deep slate canvas `#14171E` and surface `#1B1F28` (not pure black), cool off-white ink `#E3E6EB` (not pure white; cool like the muted grey and the slate backgrounds, so the two text colours read as one palette, D50), muted `#AEB5C2`, a light version of the brand blue `#8CC8EE` with dark text on it (`--color-on-brand`). Tokens in `src/styles/tokens.css`; every text/background pair in both themes is asserted ≥ 7:1 in `tests/unit/tokens.test.ts`, and axe runs on the main pages in dark.

| Token        | Value   | Contrast on canvas             | Use                                                                         |
| ------------ | ------- | ------------------------------ | --------------------------------------------------------------------------- |
| canvas       | #FAF8F5 | —                              | page background: warm paper, not pure white, to cut glare                   |
| surface      | #FFFFFF | 1.06:1 vs canvas               | cards, one quiet step lighter                                               |
| ink          | #1F2430 | 14.6:1                         | headings and body: desaturated near-navy, not pure black, to avoid halation |
| muted        | #4B5465 | 7.2:1 (AAA)                    | secondary text that stays readable at small sizes                           |
| border       | #E4DFD7 | 1.25:1                         | hairlines only                                                              |
| brand        | #0B4F7A | 8.2:1 (AAA); white on it 8.7:1 | links and the one primary button                                            |
| brand-strong | #083A5C | 11.2:1                         | hover                                                                       |
| success      | #176A4E | 6.2:1                          | reserved for verified improvements; unused in P0                            |

**Decision D11 (2026-12-06), and why.** The audience reads many profiles a day on a bright screen. The choices follow from that: a warm off-white canvas and a near-navy ink keep contrast very high without the black-on-white glare that tires eyes; a single deep blue carries every action and link because blue is the most widely learned "link and trust" convention, so nothing has to be decoded; there is no red, orange, purple or gradient anywhere, so attention goes to the words and the numbers. Every text pair is asserted at AAA (7:1) by the unit tests, a stricter bar than the WCAG AA target in the brief. These are hypotheses about reading comfort, not universal psychological facts; they are the safest defaults for this audience.

Type: Manrope (headings, metrics), Inter (body). Fluid sizes via `clamp()`; display 32–56px, body 16–18px, line-height 1.6; reading measure 68ch; content max 72rem; 4/8px spacing scale; 12–16px radii; one restrained shadow.

Interaction: 44px minimum touch targets, visible 3px focus ring, no hover-only affordances.

Motion, all of it off under `prefers-reduced-motion: reduce`, verified by tests:

- A 180 ms cross-fade between pages using the browser's cross-document view transitions, with the header held still (D45).
- Diagram stages fade and rise 12 px as they scroll into view, using scroll-driven CSS animation, so nothing waits on a script (D47). The metrics never fade: they sit near the first screen's edge and must be fully legible on load. The axe test caught this.
- Nothing else: no decorative, looping, parallax or count-up animation.

Interactive demo (D46): the regression case study has a step-through walkthrough of one workflow with synthetic data, labelled "Demo", and a "Simulate a failed check" toggle (`aria-pressed`) that shows validation failing and cleanup still running (D49). Without JavaScript it is a plain ordered list with the failing variants shown under "If a check fails". In forced-colour modes (Windows High Contrast) the current step and the switch use system colours (`Highlight`), because those modes drop the background colours that otherwise show state; a test covers it.

Homepage order: header → name (large, heading font) and title (grey, own line), then headline, résumé CTA (D51) → four footnoted metrics, number first so the numbers sit level (D51) → employment timeline and education → featured regression summary → skills by currency → contact → footer.

## Résumé print typography (D42)

A4, 15 mm margins, Inter in its static (non-variable) form, 23 pt name, 12 pt section headings in brand navy with a hairline rule, 10.5 pt body, 1.32 line height. Single column, no icons, no colour beyond the headings. Page 2 carries a footer with name and page number; page 1 does not. Static Inter is required: the variable font makes Chromium write the PDF as thousands of text fragments.
