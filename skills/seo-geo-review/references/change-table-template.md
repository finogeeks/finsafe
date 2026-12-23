# SEO/GEO Review Output Template and Evidence Calibration

Use this template verbatim for every page or article review produced with the
`seo-geo-review` skill. Fill every section; write `Unknown` or `Not inspected`
when an input is unavailable rather than guessing.

## Required Output Template

```markdown
# SEO/GEO Review: <Page Title or Draft Name>

- **Date:** YYYY-MM-DD
- **Target URL / Draft:** <canonical URL or local file path>
- **Language:** <e.g., en, zh-CN>
- **Authoring status:** Review only (no live edit, indexing request, or publication)

## 1. Target Scope and Observed Baseline

- **Primary reader task:** <Agent, OS, form, and exact problem the visitor wants to solve>
- **Target non-branded queries:** <list queries with geography/device if observed; mark search volume as Unknown unless measured from a named source>
- **Observed SERP intent mix:** <what currently ranks and what those pages actually solve; list built-in docs, cloud sandboxes, dev tools, or comparisons separately>
- **Current public head vs. Google saved head:**
  - Public `<title>`: `<exact text>`
  - Public meta description: `<exact text>`
  - Google saved `<title>` & last crawl: `<exact text and date, or Not inspected>`
  - Google saved meta description: `<exact text, or Not inspected>`
- **Search Console baseline (if available):** <impressions, clicks, queries, date range, and scope limits>
- **Missing inputs:** <list any unavailable SERP, GSC, or demand data>

## 2. Sub-Question Coverage (`C-110`) and Existing Strengths

List the five main sub-questions a searcher with the target query wants answered, and mark whether the current page answers each (`Yes` / `Partial` / `No`):

| # | User sub-question | Current page status | Where / what is missing |
| --- | --- | --- | --- |
| 1 | `<sub-question 1>` | `Yes` / `Partial` / `No` | `<section or gap>` |
| 2 | `<sub-question 2>` | `Yes` / `Partial` / `No` | `<section or gap>` |
| 3 | `<sub-question 3>` | `Yes` / `Partial` / `No` | `<section or gap>` |
| 4 | `<sub-question 4>` | `Yes` / `Partial` / `No` | `<section or gap>` |
| 5 | `<sub-question 5>` | `Yes` / `Partial` / `No` | `<section or gap>` |

**What the page already answers well (preserve verbatim):**

- <Concrete strength 1 to preserve verbatim>
- <Concrete strength 2 to preserve verbatim>

## 3. Passage-Level Change Table

| Location | Current text | Proposed replacement | Reader problem | Evidence / source basis | Uncertainty |
| --- | --- | --- | --- | --- | --- |
| `<title>` | `<exact current text>` | `<exact proposed text>` | `<why an unfamiliar visitor or engine misses relevance>` | `<primary doc, SERP observation, or Google guidance>` | `<what this edit cannot guarantee>` |
| `<h1>` | ... | ... | ... | ... | ... |
| Opening paragraph | ... | ... | ... | ... | ... |

## 4. Product-Fact and Scope Verification

| Claim in proposed edits | Exact Agent / OS / form | Primary source checked | Status |
| --- | --- | --- | --- |
| `<claim>` | `<e.g., DSH Desktop, Windows x64 + macOS>` | `<URL or synced file>` | `Verified` / `Narrowed` / `Blocked` |

## 5. Post-Publish Measurement Plan

- **Step 1 (Representation check):** Confirm the updated `<title>`, H1, and opening appear in the live HTML and in Google's next saved crawl via Search Console URL Inspection before judging search performance.
- **Step 2 (Search exposure and clicks):** Track Search Console impressions and clicks for the target URL and relevant non-branded query clusters over a 4–6 week window after recrawl is confirmed.
- **Step 3 (Design honesty):** State whether a concurrent untreated comparison group is feasible. For small traffic baselines, label observations as before/after and treat low-exposure periods as inconclusive rather than proof of success or failure.
- **Step 4 (Downstream task verification):** Keep page visits separate from package downloads, installs, and verified protected task runs.

## 6. Off-Site and Structural Blockers Outside This Edit

- <Referring domains / host authority limits>
- <Off-site metadata mismatches (GitHub, npm, directories, corporate pages)>
- <Third-party credibility or naming collisions that require separate product/distribution work>
```

## Evidence Calibration Reference

Use these verified boundaries when citing SEO/GEO evidence in the change table:

| Evidence source | What it supports | What it does NOT support |
| --- | --- | --- |
| Google Search Starter Guide, Title Link, Snippet, and Ranking Systems docs | Descriptive titles, clear entity/task framing, crawlable links, original helpful content, and checking recrawl after updates | Guaranteed ranking lift, exact keyword-repetition formulas, or meta descriptions as a direct ranking fix |
| Grow and Convert / Toro TMS (2025–2026) | Mapping real buyer/user selection tasks to detailed, expert-backed product pages over months | Turning a vendor case ratio into a universal success probability or expecting a single edit to replicate an 18-month program |
| SEOTesting RegEx refresh (2025) | Tightening a long technical page's opening, headings, and focus can coincide with higher clicks | Causal certainty from an uncontrolled before/after t-test, or halving every long page blindly |
| seoClarity dynamic title test (2026) | Testing truthful, concrete specificity in titles on comparable URL groups can affect clicks | Copying a job-count mechanic onto docs or equating click lift with ranking lift |
| PostHog docs rename anecdote (2025) | Aligning a docs page title/name with a real user query can fix wrong-page routing for branded queries | Predicting broad non-branded ranking gains from a title-only edit |
| The Fractional SEO & ClickSlice programs (2024–2026) | Coordinating entry-page clarity, contextual internal links, and verified technical fixes | Attributing growth solely to internal links or a fixed link count |
| Vercel / MERJ Googlebot study (2024) | Measure actual crawler fetch and rendering before diagnosing JavaScript invisibility | Treating rendering or indexation as equivalent to ranking |
| SE Ranking AI publication experiment (2024–2026) | Initial indexation does not guarantee durable rankings; mass low-differentiation pages decay | Using page volume or AI-generated keyword variants as a discovery strategy |
