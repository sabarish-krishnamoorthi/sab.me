# Formatting refinement: review findings and proposal

Status: approved by the owner with résumé option A, and implemented (D42). The live palette was kept. Date: 2026-12-07.
Reviewed: the live site at https://sab.me (desktop 1280, tablet 820, mobile 390) and the live résumé PDF.

## 1. Findings from the live site and résumé

### Résumé PDF

| Check                                   | Result                                                                                                                                                                                                                   |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Page size and count                     | A4, 2 pages                                                                                                                                                                                                              |
| Links                                   | sab.me, LinkedIn and email are clickable on page 1                                                                                                                                                                       |
| Ligatures, soft hyphens, odd characters | None. Only `·` and `–` outside ASCII                                                                                                                                                                                     |
| Text extraction with pdf.js             | Correct words and reading order                                                                                                                                                                                          |
| Text extraction with macOS PDFKit       | **Broken.** "Staff Quality Engineer" extracts as "S / taff Q / t / uali / y Engineer"                                                                                                                                    |
| Cause                                   | The variable Inter font makes Chromium write about 2,050 text fragments across two pages. A static Inter font produces about 170, and PDFKit then extracts clean lines. Tested; font feature settings are not the cause. |
| Hyphenation                             | No automatic hyphenation. Line breaks fall after real hyphens ("two-week", "Reasoning-Effort"), which some parsers join without the hyphen.                                                                              |
| Typography                              | 9.5 pt body, 19 pt name, 11 to 13 mm margins. Dense. No page-2 identifier.                                                                                                                                               |

**Risk:** applicant-tracking systems that use simple PDF parsers may read the current PDF as broken words. This is the most important fix in this proposal and is independent of every other choice.

### Requested résumé typography versus two pages

Measured with the current content and static Inter:

| Setting                                        | Pages     | Cut needed to fit two pages |
| ---------------------------------------------- | --------- | --------------------------- |
| Current, 9.5 pt, 11 to 13 mm                   | 1.95      | none                        |
| 10 pt, 14 mm                                   | about 2.8 | about 30 percent            |
| 10.5 pt, 15 mm, 23 pt name (requested minimum) | 2.9       | about 31 percent            |
| 10.5 pt, 16 mm, 24 pt name                     | 3.3       | about 39 percent            |
| 11 pt, 18 mm, 26 pt name (requested maximum)   | 3.3       | about 39 percent            |

The requested typography and "do not remove valuable technical evidence" cannot both hold with the current content. A decision is needed (section 4).

### Website

| Area                         | Finding                                                                                                                                            |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Performance                  | First byte 118 ms, largest paint 208 ms, 8 requests, 91 KB, no JavaScript shipped. Measured on desktop broadband, not throttled mobile.            |
| Hero                         | The headline runs five lines on desktop and six on mobile. The secondary button points to Experience, not case studies.                            |
| Mobile hero                  | The portrait renders as a large block between the buttons and the metrics, pushing the evidence down a full screen.                                |
| Mobile navigation            | Wraps to two lines; "Contact" sits alone on the second line.                                                                                       |
| Metrics                      | Three cards; the third (16+ years) is the weakest evidence. Two strongest results (adoption by 8 to 10 teams, quarterly to monthly) are not shown. |
| Featured work                | Four paragraphs restating the metrics. Only one case study is linked from the homepage; the other two are not discoverable there.                  |
| Skills                       | A 30-item bullet list. Hard to scan and reads like a keyword dump.                                                                                 |
| Internal or explanatory copy | Seven places, listed in section 3.6.                                                                                                               |
| Case study pages             | Reading width and diagrams are good. No single summary callout of the outcome near the top.                                                        |

## 2. Palette conflict (needs a decision)

The refinement brief names Executive Navy #0F172A, Sapphire #1D4ED8, Emerald #047857 and Cloud White #F8FAFC as "the existing approved design system". Those are the original brief's values, which decision D11 replaced. The live, approved palette is ink #1F2430, brand #0B4F7A, success #176A4E, canvas #FAF8F5.

|                      | Approved and live (D11)              | Values in the brief                            |
| -------------------- | ------------------------------------ | ---------------------------------------------- |
| Link and button blue | #0B4F7A, 8.2:1 on canvas             | #1D4ED8, about 6.3:1 on #F8FAFC                |
| Contrast level       | AAA for all text, enforced by a test | AA; the AAA test would have to be relaxed      |
| Character            | Deep, quiet blue on warm paper       | Brighter blue on cool white; Tailwind defaults |

**Recommendation:** keep the approved palette. It is live, stronger on contrast, and was chosen for reading comfort. Switching is a one-file change if you prefer the brief's values.

## 3. Website proposal

Order follows the brief. No new modules, no icons, no gradients, no animation.

### 3.1 Identity and value proposition

- Eyebrow: name and title, as now.
- Shorter headline, two to three lines. Draft for your approval: "I make full regression fast enough to run before every merge, and build automation other teams adopt."
- One supporting sentence, down from three lines.
- Mobile: portrait shown small beside the name (about 72 px), not as a full-width block.

### 3.2 Actions

- Primary: Download résumé. Caption reduced to "PDF · updated Dec 2026".
- Secondary: Read the case studies.
- LinkedIn as a text link.

### 3.3 Four impact metrics

Each with one plain line beneath it, no internal notes.

| Metric              | Line beneath                                                            |
| ------------------- | ----------------------------------------------------------------------- |
| 4 days → 90 min     | Manual API regression for a team of three, now an automated suite       |
| ~200                | Self-contained workflows: each creates, checks and removes its own data |
| 8–10 teams          | Adopted the approach, after it was extended to two more products        |
| Quarterly → monthly | Release cadence after the regression was automated                      |

Wording avoids implying management of the adopting teams or sole credit for release cadence. "16+ years" moves to the identity line.

### 3.4 Credibility line

One quiet text row, no logos: "symplr (joined via GE Healthcare) · Hexaware · Capgemini · iGATE · MS Software Engineering, BITS Pilani".

### 3.5 Featured case studies

- Regression study as the dominant entry: title, two-sentence summary, the five-stage flow, "Read the case study".
- Integration and AI studies as two smaller entries beside or below it, each with title, one sentence and a link.
- Replaces the current four-paragraph block.

### 3.6 Grouped expertise

Replace the 30-item list with five groups, each a heading, one sentence and three to five key terms:
API and regression automation; integration and distributed-systems validation; test architecture and testability; technical leadership and adoption; AI-assisted engineering. "Earlier experience" and "Continuing professional development" each become one line.

### 3.7 Career timeline

The current "Where I've worked" list, moved here, with education as two separate lines.

### 3.8 Contact

As now.

### 3.9 Copy removed or shortened

| Location              | Current text                                                                               | Proposal                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Homepage metric       | "Recomputed at build time."                                                                | Remove                                                                        |
| Homepage metric       | "Hours are not computed because working-day length is not stated."                         | Remove                                                                        |
| Experience page intro | "Every claim below is backed by a recorded, owner-approved fact."                          | Remove                                                                        |
| Case study evidence   | "Each line is a recorded, owner-approved fact from this site's content records."           | Remove                                                                        |
| Case studies index    | "…every claim is backed by a recorded fact."                                               | Remove that clause                                                            |
| Case study footer     | "Details are generalized; no employer systems, data or identifiers are shown."             | Keep, shortened to "Details generalized to protect confidential information." |
| Footer and contact    | "Built as a static site; no cookies, no trackers." / "Nothing you type … nowhere to type." | Remove                                                                        |

### 3.10 Case study pages

Add one callout near the top with the outcome in a sentence, using the existing palette and a left border, no icon. Everything else stays.

### 3.11 Mobile navigation

Fit the four links on one line at 390 px by tightening spacing, keeping 44 px touch targets.

## 4. Résumé proposal

Fixed regardless of the decision below:

- Static Inter for the PDF, fixing text extraction. Same appearance.
- Section headings in the brand navy; body text dark.
- Page 2 carries a discreet "Sabarish Krishnamoorthi · page 2 of 2" line. Page 1 does not.
- symplr labelled clearly as continuing employment: "May 2018 – present · continuous employment: GE Healthcare → Virence Health → symplr".
- Bold used only on the outcome phrase of about five bullets.
- A "Selected engineering impact" section of four items, with those items then removed from the experience bullets so nothing is said twice.
- Summary cut to two sentences.

Then one of three options:

**Option A, requested typography (10.5 pt, 15 mm, 23 pt name, 12 pt headings), cut about 31 percent.** Proposed cuts, all lower-value detail:

- Older roles (Hexaware, Capgemini, iGATE): from 9 bullets to one line each plus clients.
- Staff role: merge overlapping bullets, from 14 to about 8, after moving 4 into the impact section.
- Skills: from 7 lines to 4 grouped lines.
- Dropped detail includes, for example: "release notes for every release", "maintained Jenkins automation jobs", the full list of historical tools.

**Option B, middle ground (10 pt, 13 to 14 mm, 21 pt name), cut about 15 to 20 percent.** Same structure, fewer cuts; older roles keep one or two bullets.

**Option C, current density (9.5 pt) with structure and font fixes only.** No content cut; less whitespace than the brief asks for.

Recommendation: **Option A**. Recruiters skim; a readable two-page résumé with four strong impact items beats a dense one with everything. Older detail stays on the site's experience page, which has no length limit.

## 5. Verification after implementation

- Before and after screenshots at 390, 820 and 1280 px for home, résumé and one case study.
- Résumé PDF: page count, text extraction with both PDFKit and pdf.js, link annotations, page-2 identifier, no broken hyphenation.
- Existing unit and end-to-end suites, updated for the new homepage structure; contrast test unchanged unless the palette changes.
- Keyboard pass through the homepage and résumé download.

## 6. Out of scope, as instructed

No new modules, chatbot, dark mode or dashboard. No new facts; every number used is already approved (D15, D24, D37).
