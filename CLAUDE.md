# sab.me — Sabarish | Money & Careers

Build the public homepage for Sabarish Krishnamoorthi at `/`. Help a working family in India answer one concrete money or career question on a phone. Make the first tool usable for free without an account. Start with a clean site for readers. The owner retired the former recruiting site. Do not recover, republish or link to Sabarish’s personal résumé, CV, employment history, employer list or engineering portfolio. This applies to menus, footers, files, metadata, sitemaps and old URLs. Teaching readers how to write their own résumés is welcome. Work in the local project and show a tested preview. Leave deployment, domains and the live X profile alone unless separately requested.

## Start with the approved picture

Open [design/sab-mobile.png](design/sab-mobile.png) with your image viewer before coding. This is the **approved 941 × 1672 mobile reference**, including the revised masthead. Treat it as the target for composition, line breaks, illustration, colour and visual weight. The copy and calculations below govern if any glyph is unclear. Disregard any older version that shows a sunrise.

**Use the word Sabarish alone as the logo.** Set it as real, heavy black serif text, left aligned with the headline. No emblem beside it. Keep the cream sky above the hills clear. Exclude sun discs, rays, rising-sun marks, political symbols and party branding from every surface, including social previews. If a favicon is needed, use a single ink serif S on ivory.

Inspect the current project, routes, scripts and fonts first. Use the existing stack where practical. For an empty project, a small, semantic, static HTML/CSS/JS implementation is enough. Keep the reference outside public assets. Do not use the screenshot as the web page, a full-page background, a traced text layer or a set of invisible hotspots. All text must be selectable. All controls must work. If the image is missing, use the specification below and flag the missing art before claiming a match.

## First screen and reading order

Use one continuous warm paper page, left aligned. Keep this order and English copy verbatim. The line breaks shown for headings are the targets with normal text size.

1. **Masthead.** Left home link **Sabarish**. On the right, a plain green **தமிழ்** language switch and an unboxed two-stroke green menu icon. Draw one thin green rule inside the gutters. Keep the header in normal flow.
2. **Introduction.** Small uppercase rust label **MONEY & CAREERS**. One H1 with three lines. The first two are heavy near-black roman serif. The last uses a true bold green italic serif.

   > Job offers.  
   > Family budgets.  
   > *Let’s do the maths.*

   Under it, set **Free, practical guides for working families in India.** in regular sans serif. The illustration begins in the cream space around this line. Keep the tall right-hand palm clear of the letters.
3. **Full-width illustrated street.** Warm hand-painted Tamil Nadu neighbourhood with soft green hills, coconut palms, tiled roofs, utility lines, flowers, a curving street and a small yellow auto-rickshaw. Let the rough painted bottom edge meet the page. No border, rounded frame, caption, overlay or photograph here.
4. **Featured calculation.** Small ochre key beside tracked green **RENTING A HOME**. Follow it with the following H2, paragraph and primary action.

   > Same rent. Why do I need  
   > ₹88,000 more upfront?

   Both flats rent for ₹22,000 a month. One landlord wants a two-month deposit. The other wants six.

   **Compare move-in costs →** is the only primary action. Make it a wide green link with white bold sans text aligned to the left and a slim arrow immediately after the words. The full link area is tappable.
5. **More from Sabarish.** Add a muted rule before the heading. Use exactly two horizontal, full-row article links, with small painted illustrations on the left, bold sans-serif titles in the middle, a green right arrow against the right gutter and hairline dividers.

   - Green local bus — **Is a ₹2,000 raise worth a longer commute?**
   - Neighbourhood shop with a striped awning — **Does helping at the family shop count as experience?**

6. **Below the pictured area.** Use a quiet footer with About, Free tools and [@WithSabarish](https://x.com/WithSabarish). Keep the focus on the reader’s next decision. No extra hero buttons, feeds, newsletter prompts, ads, course sales, testimonials, numbered series, pill menus, card grids, shadows or floating widgets.

## Match the visual system

The illustration and paper should read as one surface. Use these sampled colours. Paper grain is subtle enough that plain ivory is a better fallback than visible noise.

| Role | Colour |
| --- | --- |
| Paper | `#FDF5E6` |
| Ink, wordmark, headings and body | `#07060A` |
| Italic headline, language switch and arrows | `#123D19` |
| Primary action | `#133E1A` with white text |
| Header rule | `#2E582F` |
| Intro label | `#A9440C` |
| Decorative key | `#CF6907` |
| Article separators | `#B8B1A5` |

Use a substantial editorial serif with a strong real italic. Try **Source Serif 4** at 800–900, optical size tuned to the picture, with Georgia as fallback. Use **Inter** or a similar humanist sans for body, UI and article titles. Choose a rupee glyph that matches the surrounding baseline and weight. Font names are suggested matches. Compare rendered widths with the picture before accepting them. Self-host licensed WOFF2 fonts where possible and load only the weights used.

### Mobile geometry

At 430 CSS pixels wide, the supplied image represents roughly 764 CSS pixels in height. Values below describe visible positions in a screenshot, measured from the document top. Use natural content flow and responsive spacing. Do not position the page with absolute Y coordinates.

| Landmark | Source pixels, top to bottom | Approx. CSS pixels at 430 wide |
| --- | --- | --- |
| Header through green rule | 0–119 | 0–54 |
| Rust eyebrow | 160–181 | 73–83 |
| Three headline lines | 211–450 | 96–206 |
| One-line introduction | 473–503 | 216–230 |
| Street, including upper right palm | 386–896 | 176–409 |
| Key and category | 909–955 | 415–436 |
| Rent headline | 972–1090 | 444–498 |
| Rent description | 1106–1167 | 505–533 |
| Green action | 1195–1275 | 546–583 |
| Rule and next heading | 1308–1376 | 598–629 |
| Bus and shop rows | 1405–1660 | 642–759 |

- Horizontal gutters are about 4.6% of screen width, or 20px at 430px. The street alone bleeds out to the page edges. Rules stay inside the gutters.
- At 430px start with a 33px wordmark, 18px switch, 13px bold uppercase labels with 0.14em tracking, 40px/39px H1 with tight tracking, 28px/28px feature H2, 22px section H2, 15px/18px body, 16px bold primary action and 17px/19px bold article titles. Adjust for actual font metrics. Set the body in rem units.
- Use a 9px button radius. Give controls a minimum 44px tap target, allowing a little extra height relative to the artwork. At 430px the thumbnail occupies about 92px, followed by 14px of space, a flexible title and a 16px arrow. At 320px shrink the thumbnail before shrinking the type.
- Use natural wrapping at small widths, when text is enlarged and in Tamil. Keep the last line of the English H1 together when it fits. Protect rupee amounts from splitting. Never truncate a title or force text over the painting.
- No desktop picture was supplied. Above 760px retain a centred, single-column editorial page. Cap the illustration at about 940px and text at about 760px. Retain the same order, compact header and generous margins. Cap the H1 near 68px and body near 20px. Match the cream page beyond the column. Avoid stretching the street or creating an unrelated desktop dashboard.

### Reuse the artwork precisely

Extract **art only** from the supplied PNG once during development. Use the project's image tooling at native resolution. The following rectangles are measured in the 941 × 1672 reference, with the origin at the top left. Each rectangle is given as left, top, width, height. Keep the source unmodified.

| Output | Left | Top | Width | Height |
| --- | ---: | ---: | ---: | ---: |
| `street.webp` | 0 | 380 | 941 | 520 |
| `key.webp` | 38 | 904 | 78 | 56 |
| `bus.webp` | 35 | 1399 | 216 | 119 |
| `shop.webp` | 35 | 1535 | 216 | 119 |

The street crop initially contains headline and subtitle pixels in its upper left. **Clear those pixels before use.** In the cropped street image use an alpha mask that retains the polygon `(762,0) (941,0) (941,520) (0,520) (0,130) (762,130)`. Everything outside that shape must be transparent. This preserves the tall palm and removes all lettering. Inspect the four exports for stray type, divider lines and visible paper seams. Feather the paper edges slightly if needed. Preserve the watercolour texture and avoid saturated colour shifts.

Place the street below the intro in normal flow at full column width, maintaining 941:520. At reference width overlap its transparent top by about 130/941 of the column width. Reserve the rightmost 19% beside the overlap for the palm. If the text wraps into that area, remove the overlap. Use decorative empty alt text for all four illustrations, since real adjacent text conveys their meaning. Reserve intrinsic dimensions to prevent layout jumps. Prioritise the hero image. Never ship the full mockup as a page asset.

## Make each interaction useful

- **Language.** Default to English. The தமிழ் switch opens the corresponding Tamil page. The reverse control reads English. Keep the same task, values and selected article across the switch. Use separate language URLs or the existing locale convention. Set the correct HTML language. Use Noto Sans Tamil and Noto Serif Tamil or equivalent, relaxed line spacing and normal tracking. Translate the entire experience including inputs, errors, results, navigation and accessible labels. Use one language per view except the switch and proper names.
- **Menu.** A keyboard-operable disclosure with Money, Careers, Free tools and About. Close on Escape, restore focus and reflect expanded state. At launch, Money can lead to the rent example, Careers to the two related guides, and Free tools to the calculator. Use real destinations with no empty categories. Offer the verified X profile for questions. Do not invent or import a contact address.
- **Compare move-in costs.** Open a shareable tool, suggested path `/tools/move-in-costs`. Show both examples immediately. Give each flat editable monthly rent and deposit in months, with explicit labels. Include the first month's rent once for each flat. State that moving charges and brokerage are excluded and treat a refundable deposit as cash tied up. Run the maths locally. Never collect or log entered figures.
- **Bus story.** Link to a working comparison of two monthly take-home salaries, additional daily return travel cost and workdays. Use ₹18,000 nearby versus ₹20,000 farther away. The farther job adds ₹100 per working day over 26 days. Explain in plain words how ₹2,600 in extra travel leaves ₹600 less each month, assuming other costs stay equal. Acknowledge time and career prospects separately.
- **Shop story.** Explain how real family-shop responsibilities can appear on a résumé. Give an honest sample bullet, “Matched UPI payments with bills and flagged missing entries.” Include one concrete interview prompt about tracing a mismatch. No invented job titles, employers or results.
- **About Sabarish.** Give readers a short introduction and a link to try the comparison. Keep the personal story optional and secondary. Suggested copy in English follows. Provide a natural Tamil equivalent in Tamil mode.

  > I’m Sabarish. If a job pays ₹2,000 more a month, my first question is how much of that goes towards getting to work and back. I write free guides in English and Tamil so families in India can work through decisions like this using their own numbers.

- **Show how you reached the answer.** Show the inputs, arithmetic, assumptions and an example of what could change the conclusion. For the commute story, at ₹50 extra per workday instead of ₹100, a ₹2,000 raise leaves ₹700 more over 26 days. This is how readers can test the advice. Use a short byline, cite original sources for factual claims and clearly label examples. Never invent credentials, endorsements, first-person experiences or results.

### Tamil starting copy

Use natural, reader-friendly Tamil. The English reference controls art direction. Allow more vertical room in Tamil.

| Element | Tamil |
| --- | --- |
| Label | பணமும் வேலையும் |
| Hero | வேலை வாய்ப்புகள். குடும்பச் செலவுகள். கணக்குப் போட்டுப் பார்ப்போம். |
| Introduction | இந்தியக் குடும்பங்களுக்கான இலவச வழிகாட்டிகள். |
| Category | வாடகை வீடு |
| Feature | ஒரே வாடகை. குடியேறும்போது ஏன் ₹88,000 கூடுதலாகத் தேவை? |
| Description | இரண்டு வீடுகளுக்கும் மாத வாடகை ₹22,000. ஒரு வீட்டுக்கு இரண்டு மாத வாடகை முன்பணம். இன்னொரு வீட்டுக்கு ஆறு மாதம். |
| Action | குடியேறத் தேவையான தொகையை ஒப்பிடுங்கள் |
| More | சபரிஷின் மற்ற பதிவுகள் |
| Bus | ₹2,000 கூடுதல் சம்பளத்துக்காகத் தினமும் அதிக தூரம் பயணம் செய்வது பயனுள்ளதா? |
| Shop | குடும்பக் கடையில் உதவியதை வேலை அனுபவமாகச் சொல்லலாமா? |

## Verify before handing back

1. Run the project's build, lint and tests as available. Check all buttons, routes, language switching, keyboard focus, back navigation and 200% zoom. No horizontal overflow or broken images.
2. Use independent inputs for flats A and B. For each flat, deposit = monthly rent × deposit months. Cash needed = deposit + first month's rent. At the default ₹22,000 rent show A with 2 months as ₹44,000 + ₹22,000 = ₹66,000 and B with 6 months as ₹1,32,000 + ₹22,000 = ₹1,54,000. B requires ₹88,000 more upfront. Label it as an example. Verify equal results, reversed inputs, zero deposit and invalid inputs. Use Indian digit grouping and one rupee symbol. Verify the commute example too.
3. Render English and Tamil at 320, 390, 430, 768 and 1440 CSS pixels. In English compare a 430px-wide screenshot to the reference scaled to that width. Check the wordmark, headline breaks, palm clearance, rickshaw, right edges, reading order, button and both illustrated rows. Adjust layout and type after visual comparison. Inspect at least one small screen with larger text. Prioritise readability and usable touch areas over forced heights.
4. Return local preview instructions, the changed paths, screenshots of the English and Tamil mobile views and a desktop view, tests run and any visible differences. Make no claims of a pixel-perfect match without a comparison.

## Additions after launch

Decided by the owner after the first release (24 December 2026). These extend the brief above; where they differ, these win.

- **Sentences that quote figures follow the figures.** Any sentence near a calculator that states an amount (the result, "what could change the answer", worked hours) is computed from the figures on screen, in both languages, and withdrawn while a figure is invalid. Fixed text may describe only the labelled example above the calculator. The commute example must still read, with the default figures, as written in "Show how you reached the answer".
- **A collection of free decision tools.** `/tools` lists every tool, newest first, then the guides. The menu's and footer's "Free tools" lead there. The goal is a growing set of free tools for everyday decisions of families in India; a new guide or tool is planned each week, and the page says so.
- **Five-day or six-day week** at `/tools/five-or-six-day-week`: two jobs, each with monthly take-home pay and working days a week. Working days a month = days a week × 52 ÷ 12. Example: ₹25,000 at five days against ₹28,000 at six days gives ₹1,154 against ₹1,077 for each working day. It has no illustration yet and shows as a plain row.
- **Suggest a problem** at `/ask`: the reader writes a sentence or two and the page opens X's composer with a post addressed to @WithSabarish. There is still no form backend and no contact address, and nothing typed is sent to this site.
- **Every guide and tool ends with an invitation to discuss that problem on X.** The link opens X's composer with the guide's title and address. It never carries the reader's figures.
- **Footer:** About, Free tools, Suggest a problem, @WithSabarish. The homepage's pictured area is unchanged: one primary action and exactly two story links.
