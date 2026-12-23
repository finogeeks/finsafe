---
name: seo-geo-review
description: >-
  Reviews public documentation, integration guides, and technical articles for
  non-branded Google Search (SEO) and AI search (GEO) discovery, producing
  fact-checked passage-level edits and a measurement plan. Use when drafting,
  revising, or auditing public pages that need clearer entry framing or do not
  appear for relevant non-branded queries.
---

# Review public pages for non-branded Google SEO and GEO discovery

Produce concrete, fact-checked, passage-level edits that help unfamiliar readers
and search engines understand what a page solves. Pair this review with
[finsafe-write-docs](../finsafe-write-docs/SKILL.md) for page types and limits,
and with [humanizer](../humanizer/SKILL.md) for final language checks. Do not
fabricate ranking scores, predict Google positions, or pad copy to hit word
counts.

## Boundaries

- **No invented scores or rank predictions.** Never output a 1–10 SEO/GEO
  score, keyword-density target, or forecast such as "likely top 3." If asked
  for a score, decline the score and report observable gaps instead.
- **Separate on-page clarity from off-site authority.** On-page edits improve
  intent fit, entity clarity, and citability. They do not replace external
  links, domain history, or third-party trust. State off-site blockers
  separately.
- **Preserve product truth.** Every claim must match current official
  documentation or original test records for the exact Agent, OS, and delivery
  form. Never transfer one Agent's or OS's result to another.
- **Keep strong evidence intact.** Do not delete or dilute real tables, limits,
  or test records to make copy shorter or more promotional.

## Calibration status

A bilingual calibration study (2026-12-23) tested 120 candidate on-page
criteria across 22 English and Chinese queries (698 captured pages, 813
query-page rows, blind script and two-pass LLM judging, 11 screening vs. 11
held-out validation queries):

- **Validated criterion (deep contrast only): `C-110` (query sub-question
  coverage).** Answering at least 3 of 5 main user sub-questions for the target
  query was the only criterion (1 of 120) to pass held-out validation in the
  deep contrast (Page 1 `81.5%` vs. Pages 20–21 / last two pages `24.5%`, diff
  `+0.571`, validated `3/4` held-out queries, `0` reversals, EN `+0.57` / ZH
  `+0.53`, held inside both GitHub `+0.775` and non-GitHub `+0.523`). In the
  Page 1 vs. Pages 4–5 contrast (`mid`), `0` criteria passed strict validation
  (`C-110` passed screening `8/11` and pooled validation `+0.158`, `p = 0.0003`,
  missing the per-keyword `50%` cutoff by one query at `3/7`).
- **Secondary directional hypotheses (unvalidated):** Query word near title
  start (`C-004`), upfront opening answer (`C-117`), and best-for /
  differentiation statement (`C-119`) showed positive pooled differences in
  both contrasts, especially in English deep results, but failed strict
  per-keyword held-out validation. Label them as reader-clarity edits, not
  proven ranking rules.
- **Rejected checklist myths:** `FAQPage` schema (`C-056`), generic JSON-LD
  (`C-093`), breadcrumbs (`C-094`), attributed quotations (`C-112`), bare
  statistics counts (`C-067`), inline external citations (`C-069`), human
  author bylines (`C-080`), visible dates (`C-083`), mandatory images/videos
  (`C-088`), and word-count targets (`C-066`, confounded with non-GitHub page
  type) did not pass validation. Do not recommend them as ranking boosters.

Even for `C-110`, calibration establishes association, not causation. Live
Search Console impressions and clicks after Google recrawl remain the final
test.

## Decision flow

```mermaid
flowchart TD
    A["Receive draft or live URL"] --> Q{"Target queries supplied?"}
    Q -->|No| P["Propose 2-4 non-branded queries by type;\nconfirm with author (mark volume Unknown)"]
    P --> B["Inspect page facts with scripts/inspect_page.py"]
    Q -->|Yes| B
    B --> C{"Live SERP & index state available?"}
    C -->|Yes| D["Classify SERP intent and compare Google saved head"]
    C -->|No| E["Mark missing SERP/index inputs explicitly"]
    D --> F["Audit 5 checks against repository docs and records"]
    E --> F
    F --> G{"Real reader-task gap found?"}
    G -->|Yes| H["Deliver passage-level change table + measurement plan"]
    G -->|No| I["Keep copy intact; report off-site or demand blockers"]
```

## Five review checks

First confirm the target non-branded queries. Every calibrated and secondary
signal (`C-110`, `C-004`, `C-117`, `C-119`) depends on the query. If the author
did not specify target queries, read the draft and propose 2–4 natural
non-branded queries (agent-specific, category, or problem-led) in the draft's
language—marking monthly search volume as `Unknown` unless measured—before
auditing.

Next run [scripts/inspect_page.py](scripts/inspect_page.py) on the draft or
captured HTML so `<title>`, `<h1>`, headings, opening 150 words (or 300 CJK
characters), links, and expected entity terms are measured rather than guessed.

1. **Search intent and SERP reality.** Inspect the actual pages currently
   ranking for each target query. Distinguish hosted cloud sandboxes, built-in
   Agent sandboxes, developer test instances, code-auditing tools, and local OS
   resource protection. State which intents this page can serve and which it
   must disambiguate.
2. **Crawl and index representation.** When Search Console URL Inspection or
   saved-head records exist, compare the current public `<title>` and meta
   description against Google's last saved `<head>`. Do not blame current copy
   for an older indexed version, and do not assume an edit has taken effect
   until recrawl is verified.
3. **Entry clarity and entity anchoring.** Check `<title>`, `<h1>`, meta
   description, and the opening 150 words (or 300 CJK characters):
   - State the product category plainly (no slogan-only titles or H1s) and
     place the primary query or entity phrase near the start of `<title>`
     (`C-004`, unvalidated directional signal).
   - Include both the full product/Agent name and common abbreviation where
     applicable (for example, `DeepSeek Harness (DSH)`), plus the exact
     supported form and OS (`Desktop` vs. `CLI`, `Windows` vs. `macOS`).
   - Answer the unfamiliar reader's selection question before installation
     steps or chip-compatibility notes.
4. **Sub-question coverage (`C-110`, calibrated) and GEO/SEO citability.**
   Before proposing body edits, write down the five concrete sub-questions an
   unfamiliar searcher with the target query wants answered (in the query's
   language), grounded in the actual product context. Audit which of the five
   the page currently answers and which are missing or buried. Then check
   whether a reader or AI search engine can extract:
   - Complete, direct answers to at least 3 of the 5 core user sub-questions
     (the one criterion validated in the deep contrast).
   - A direct 2–3 sentence opening answer stating what is protected and how
     (`C-117`, unvalidated reader-clarity hypothesis).
   - A concrete comparison against built-in controls or adjacent categories
     where factual (`C-119`, unvalidated), plus one minimal harmless
     verification step and explicit scope limits / what is not covered.
   - Contextual links to primary evidence, compatibility matrix, and setup.
   - Do not add boilerplate FAQs, `FAQPage` JSON-LD, bare statistics,
     decorative quotes, or padding to hit a word count; all failed calibration.
5. **Product truth and measurement plan.** Verify every proposed edit against
   canonical repository documentation and original test records. Define
   post-publish measurement separately for: (a) Google recrawl and saved
   `<head>` update, (b) Search Console query/page impressions and clicks over
   4–6 weeks, and (c) qualified task completion where observable. Use
   concurrent page-group controls only when page count and traffic support
   them; otherwise label before/after observations honestly and never claim
   causal certainty from a p-value.

## Required output contract

Follow the structure in
[references/change-table-template.md](references/change-table-template.md).
Every review must include these six sections in order:

1. **Target Scope and Observed Baseline** (URL/file, target queries, SERP
   intent mix, Google saved-head state, and missing inputs).
2. **Sub-Question Coverage (`C-110`) and Existing Strengths** (5 core user
   sub-questions audited `Yes`/`Partial`/`No`, plus strengths to preserve).
3. **Passage-Level Change Table** (columns: `Location`, `Current text`,
   `Proposed replacement`, `Reader problem`, `Evidence / source basis`,
   `Uncertainty`).
4. **Product-Fact and Scope Verification** (pass/block check per OS, Agent
   form, and cited test).
5. **Post-Publish Measurement Plan** (exact baseline metrics, recrawl check,
   4–6 week observation window, and interpretation limits).
6. **Off-Site and Structural Blockers Outside This Edit** (domain authority,
   referring domains, package/repo metadata, or credibility gaps that copy
   edits alone cannot fix).

## Red flags and rationalizations

| Rationalization | Reality |
| --- | --- |
| "The user asked for a quick 1–10 ranking score." | Decline the fake score explicitly. Explain why local scores do not predict Google rank and return concrete gaps instead. |
| "Adding the keyword to every H2 will boost rank." | Mechanical heading stuffing harms clarity and is not backed by evidence. Edit headings only to clarify the reader's task. |
| "Add an FAQ section and FAQPage JSON-LD for GEO." | Both failed calibration. Only add Q&A for real unresolved disambiguation gaps. |
| "Competitor X ranks higher, so our page must be thin." | High-ranking pages often rely on host authority (for example, `github.com`) or narrower intent. Audit what our page already covers first. |
| "Skip checking Google's saved head; just edit the text." | If Google holds an older head, evaluating edits without tracking recrawl produces false conclusions. |
| "Summarize the fix at a high level." | High-level advice is rejected. Quote the exact current passage and write the exact replacement text. |
