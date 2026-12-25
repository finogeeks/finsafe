# Maintain the FinShield documentation website

[中文](README-zh.md)

This public repository owns the website, independent user guides, other plugin usage documentation, homepages, contribution guides and `AGENTS.md`. Edit and review them here; website work requires no private checkout or product release. The DSH package READMEs follow the [release ownership rule](../../AGENTS.md#dsh-package-readme-ownership).

## Sources and checks

Edit canonical guides under `docs/en/` and `docs/zh-CN/`. Keep translations, protection limits and version scope consistent. `docs/site/content.json` imports only files from this public checkout. The complete DSH and OpenCode tutorials and public architecture explanations, in both languages, live under `docs/site/guides/`. The architecture pages explain current components, lifecycle and evidence limits; the original `integrations/*/windows/DESIGN.md` records remain separate and must not overwrite them. Their package READMEs are short installation and documentation entry points; shortening a README must not remove website tutorial content. The manifest's `linkSource` preserves the original relative-link context, not a second content source. The `.generated/` directory is disposable build output. Do not edit it.

From `docs/site/`, with Node.js 22 or later:

```sh
npm ci
npm run check
npm run dev
```

`npm run check` runs preparation and PR-intake tests, builds the site, checks every local link and asset, and verifies canonical URLs, reciprocal language alternatives, sitemap and crawler discovery. Site acceptance also checks locale navigation, protection routes, public architecture scope, client metadata and rejection of damaged output. These checks run in the public Pages workflow. Pull requests build without deployment permission; successful `main` builds deploy.

The last step of `npm run check` is `node readability.mjs`. It counts prose words and hedge phrases in the canonical language directories, website-owned guides, and every Markdown document imported by `content.json`. It counts a source once and uses the imported page's destination to select its language. Every source needs a valid page type. A missing or unknown type, or an exceeded limit, fails the check. The page types and limits are in `skills/finsafe-write-docs/SKILL.md`. To list every page, run `npm run readability`.

An imported document can declare `pageType` in its manifest entry. Preparation adds that field to the generated Markdown and its public export, leaving the original source unchanged. Use this for release-owned notices and other shared documents. A manifest type must be valid and must agree with any type already in the source. For a website-specific rewrite, put the source under `docs/site/guides/` and preserve its original relative-link context with `linkSource`.

Standalone `*-diagram.html` pages are full HTML documents. Their Markdown links must use native same-tab navigation (`target="_self"`); they have no VitePress page module. The Markdown renderer applies this automatically, and the output checker rejects unsafe links, including handwritten HTML anchors. A successful direct HTTP request does not test client navigation. Before publication, click all six bilingual diagram entries from a documentation page, follow an anchored diagram link, and return to the documentation. After deployment, repeat these checks against the live domain as well as checking sitemap URLs and resources.

The navigation logo and favicon reuse the existing FinShield desktop brand artwork unchanged, stored as `public/finshield-logo.webp`. Do not replace it with a generic shield. Capability guides describe mechanisms, effective defaults, compatibility exceptions and evidence limits separately; keep both languages consistent when changing a protection claim.

The bilingual Personal Edition download pages (`getting-started/download`) use the wide home layout without a sidebar. Keep them discoverable in the shared sidebar, home page and locale navigation. The Download navigation item opens the same-language download page. The four download buttons resolve published assets from the latest stable GitHub release in the browser. macOS has separate Apple Silicon and Intel links; Intel uses the `finsafe-v<version>-x86_64-apple-darwin.tar.zst` asset. If the API is unavailable or an asset is missing, the button keeps its static release-page link.

Kilo follows the existing Agent-guide structure: its product introduction, website link and Personal Edition download entry belong in `agents/kilo` and the public plugin READMEs, with no separate product landing page. Kilo install commands use the unversioned npm package name. Download pages identify each platform’s filename suffix. Keep fixed versions in release and test records, not in these entry pages or install commands. Product-owner acceptance and the separate documentation installation check are recorded under `reference/kilo-integration-records`.

Public readers cannot open the private engineering tracker. Content preparation keeps its citation labels as plain text; it does not assume a private 404 means a reference is missing. The renderer corrects two known third-party GitHub file targets while preserving quoted license text. The output checker rejects these inaccessible targets. External 403 responses, transient server errors and timeouts require separate verification; do not report them as confirmed 404s or remove required license material.

```mermaid
flowchart LR
    A[Review public documentation PR] --> B[Run website checks]
    B --> C[Merge into public main]
    C --> D[Deploy GitHub Pages]
```

`AgentLinks.vue` renders the home page Agent cards as individual links. It reuses the reviewed light/dark artwork as a CSS sprite; preserve the source coordinates when changing the artwork. Pass both image paths from Markdown so preparation copies the approved assets. Dedicated cards open Agent guides; other cards open the generic integration route. AgentScope and DeerFlow use unchanged upstream logos in `public/agent-logos/`, with source URLs and hashes in `docs/assets/agent-logos/sources.json`, with AgentScope linking to the framework integration guide and DeerFlow to its dedicated Agent guide. `ProductArchitecture.vue` embeds the full SVG topology from `ArchitectureDiagram.vue`, with moving request markers, pause/resume, an enlarged view and a text transcript. The home hero places the product introduction on the left and its wider compact diagram on the right, replacing the file-comparison card. On small screens, the introduction comes first and the diagram follows. The full diagram remains in the documentation and the enlarged dialog. Respect reduced-motion preferences. The diagram groups process protection, file checks and network/request controls inside the FinShield policy boundary. Local MCP runs in the protected execution area; remote MCP and model/API services connect through the network/request layer. Configuration alternatives stay in the surrounding guides. Root English and Chinese READMEs use self-contained animated SVG exports from the same component. After a site build, run `npm run export:architecture` to refresh them; `npm run check` checks that the exports match. README Agent icons are stored under `docs/assets/agent-logos/individual/` and retain the hashes recorded in `sources.json`. Keep platform mechanisms and remote execution permissions aligned with those guides.

Each language has four sections from `sections()` in `.vitepress/config.mts`: Why FinShield, Guides, Technical blog and Technical reference. The top navigation shows the four sections and Download. Each page is in exactly one section. The sidebar is the same on each page: it shows the four sections, and the section of the current page is open. Groups stay collapsible. The language home page is a landing page: it has the top navigation, no sidebar and a wide layout (`pageClass: fs-home`, styles in `.vitepress/theme/custom.css`). Its cards contain Markdown between HTML blocks, so that links stay Markdown links and the page stays readable on GitHub. Historical technical papers and the release-log snapshot are no longer published as site pages. Evidence citations link to fixed GitHub revisions. Current releases and contribution guides open on GitHub; the DSH compatibility resource stays in the plugin package without a site copy.

Why FinShield contains the product overview, the hands-on demonstrations, the selection guide, the enterprise pages and the formal whitepaper. Guides contains installation, the Agent guides, the protection settings, daily use, the CLI reference and the developer pages. Technical blog contains the blog index and each article. Technical reference contains the security mechanisms, the platform pages, the test records and GitHub release/contribution links. A section can own a single page from a folder that belongs to a different section, for example `reference/faq` in Guides; the `activeMatch` of the section in `config.mts` and its `owns` rule in `acceptance.mjs` name such a page. When you add a page, give it a section and a sidebar entry in `config.mts`. Site acceptance fails for a page that is in no section, in two sections, or without an entry.

The blog index and articles live under `docs/<locale>/blog/`. The index and Technical blog sidebar use three categories: Technical insights (技术解读) for mechanisms and design, Development practice (开发实践) for compatibility, performance, configuration and delivery, and Security Watch (安全前哨) for security cases, protection assessments and commentary. Give each article one category and keep its placement consistent in both languages and the sidebar. Preserve article URLs and existing index anchors when regrouping. The language home pages feature the child-process article after the goal selector and before security mechanisms. Compatibility cards, pages and discovery summaries identify their recorded-experiment status. Preserve the pinned public AgentScope, Hermes, DSH and OpenCode examples, tested versions, configuration differences and acceptance limits. The PII delivery, file/content and website-restriction articles identify public-source analysis and existing records, without new product trials; preserve the corrected D03/D09 `indeterminate` / `unresolved` limits. The Technical blog sidebar and index both link to every approved article. Add other topics only when requested. New article routes belong in `acceptance.mjs`, including blog discovery, translation links and evidence-status checks. The former draft path links to the canonical bilingual pages instead of maintaining another copy. Card links use explicit locale-prefixed HTML routes because raw HTML links do not receive Markdown link rendering. Keep featured links, summaries and translated routes consistent. Distinguish mechanism analysis, planned verification and recorded evidence; do not describe component-entry tests as complete Agent-task acceptance. The blog has its own `blog/llms.txt` topic. Home and blog indexes hide the right outline, while articles retain chapter navigation.

The Linux low-latency article presents the December 8 report’s recorded CLI measurements with inline bilingual charts, a direct-execution baseline, latency and resource results, and test-build scope. Keep its blog index, sidebar, collection link, summaries and acceptance routes aligned.

The plugin-coverage, worktree and built-in-sandbox articles are public-source explanations with existing evidence, not new trials. Keep their six bilingual routes in site acceptance, preserve links to the AppContainer, Git Bash and PII articles, and leave integration procedures with the canonical Agent guides. For #130, inspect generated HTML, diagrams' source blocks, metadata and reciprocal language links statically; browser interaction and product execution are outside the authorized checks.

The enforcement-evidence, task-completion and enterprise-readiness articles for #132 explain decisions using existing records and explicitly unexecuted synthetic examples. Keep their six bilingual routes, reciprocal links, discovery summaries and evidence limits in acceptance. Formal procedures remain in the self-check, evidence index and enterprise worksheets; generic evaluation remains with the public Arena protocol. Inspect generated HTML and conceptual diagram relationships statically. No browser, native prompt or product trial is part of this documentation check.

## Collection ownership and review

The bilingual [collection inventory](../en/reference/collection.md) / [合集清单](../zh-CN/reference/collection.md) maps #122's 50 tasks to canonical pages, public original sources, evidence limits and update conditions. Maintain both editions when an owner, source, translation or result changes. The [December 7 review record](../en/reference/collection.md#review) records the #133 integration audit and its unverified scope. Home pages retain one featured experiment card and a few text entry points; the blog index holds the full collection and question-to-guide-to-record paths.

For #133, inspect built HTML, navigation structures, reciprocal locale links, summaries and machine exports statically. Product, Agent, sandbox, browser and UI tests are outside the authorized review. Static checks do not establish client interaction, deployed-site behavior or product acceptance.

## Ownership during product releases

Private engineering documentation and public user documentation have separate owners. Product releases update implementation files, runtime configuration, scripts, binaries, version metadata and required license notices. They preserve public Markdown and HTML guides, including other plugin and PII-kit READMEs. Review those public guides when released behavior changes; do not restore them from a private snapshot. Do not import private Core, Windows or desktop architecture to repair a link.

The DSH package READMEs are the scoped exception: after the one-time public seed in PR #227, maintain `integrations/dsh/README.md` and `README-zh.md` with the DSH implementation upstream. Releases synchronize the matching content to public Git and npm. The old Windows README paths contain generated links to the root READMEs. The independent website guides under `docs/site/guides/dsh/` and `docs/en/` / `docs/zh-CN/` remain maintained here.

## Domain and search setup

### Visit analytics

The FinShield documentation web stream uses GA4 measurement ID
`G-VGGMFDM8YX`, owned by its separate FinShield property. The public ID is in
`.vitepress/site.mjs`. Both VitePress pages and standalone diagrams load the
same consent controller from `public/analytics.js`; the language redirect and
404 page do not. Collection is limited to `finshield.finogeeks.club`.

Visitors can allow or reject analytics and reopen preferences at the end of
the page. The preferences button stays in document flow so it does not cover
articles. Google scripts load only after acceptance. Refusal, Do Not Track and
Global Privacy Control prevent collection. The controller removes non-campaign
query values and fragments from page URLs and strips query values from
referrers. Advertising personalization and Google Signals stay disabled.

In the GA4 stream's enhanced measurement settings, keep automatic browser
history page views off: VitePress sends `site:page-view` after navigation and
the controller emits one page view. Keep other enhanced measurements at the
owner-requested defaults. `npm test` covers consent, production-host gating,
URL filtering, withdrawal and client navigation. After publication, verify
requests and GA4 Realtime for a consenting production visit. Collection does
not backfill earlier visits or count citations without website visits.

### Page summaries and machine-readable sources

`page-descriptions.json` owns one reviewed summary for every public HTML route, including the root language page and standalone diagrams. The route keys must match the generated route inventory exactly. Add summaries for each published language; advertise a translation only after it exists. Page titles come from the visible source heading or title, with imported-page title overrides in `content.json`. Avoid generic repeated summaries and keyword lists; describe the page's actual task, platform and limits.

Preparation generates `metadata.json` from those sources. The site uses it for each page's description, Open Graph, summary sharing card and `WebPage`/`WebSite` JSON-LD. Client navigation updates the same metadata; standalone HTML receives escaped metadata during preparation. Do not invent authors, dates, ratings, customer references or product guarantees for structured data. The 404 page remains `noindex`, and Google's verification file remains unchanged.

Blog posts use `og:type=article` and a `BlogPosting` linked to the canonical page. The build checks each post against its visible title, reviewed summary, language and links to same-language reference pages. It omits dates when the source only identifies the date of an experiment. Blog indexes remain ordinary pages.

| Resource | Scope |
| --- | --- |
| `/llms.txt` | Language selection and machine-resource entry points |
| `/<locale>/llms.txt` | Page titles and summaries grouped by topic, with historical references separate |
| `/<locale>/<topic>/llms.txt` | Focused page selection, such as `development` or `architecture` |
| `/<locale>/llms-full.txt` | Current Markdown bodies with absolute links and source attribution; historical snapshots have links only |
| `/docs.json` | Route, title, summary, language, content kind, canonical URL and Markdown URL for each public page |

These files use only public website inputs. Code examples retain their original text. Images and external resources are linked, not included for offline use. Root and standalone diagram records have a `null` Markdown URL. Do not add private operations material to an index or bundle. Keep each page's key answer in its visible main text and link to evidence with its platform/version scope. The [AI integration guide](../en/development/ai-integration.md) provides a reusable task prompt.

`npm run check` also rejects missing or duplicate descriptions, inconsistent social metadata or JSON-LD, damaged machine catalogs and broken AI-resource links. This verifies generated files, not search ranking or external account state.

### Published whitepapers

The governance publication has a landing page and one continuous full-text page per language under `docs/<locale>/resources/`. The Chinese PDF is the supplied publication, copied unchanged into `public/whitepapers/`. The reviewed English translation retains the original 37 pages, vector figures, image placements, colors and links. Only text is replaced; English wraps within reviewed regions. Neither publication replaces current installation or integration guides. Keep the dated edition and platform/test limits visible.

`whitepapers.json` records each PDF's edition, publisher, byte count, page count, SHA-256, cover and page routes. Preparation adds the same publication scope to `docs.json`, the `resources/llms.txt` topic and text bundles. Each web page uses its own canonical URL; language alternatives exist only for real translations. PDF indexing remains allowed. Do not point a PDF canonical at the short landing-page summary.

To update a publication, retain its prior versioned PDF, review the new source and translation, then update the matching pages, cover and manifest. The checker compares source and built PDF bytes and checks the visible preview, direct-open fallback, download, full text and references. Inspect PDF rendering and mobile/browser behavior before the PR; an HTTP response alone does not prove inline PDF support.

`whitepapers/english-layout.json` stores the reviewed translation, source text geometry and English placement regions. Keep its wording consistent with the English Markdown. To regenerate the PDF and its 26 illustrated HTML figures, install `pymupdf==2.2`, `fonttools` and `pypdf` in a Python environment, then run from this directory:

```sh
python3 whitepapers/render-english.py \
  public/whitepapers/agent-security-governance-2026-11.pdf \
  public/whitepapers/agent-security-governance-2026-11-en.pdf \
  --assets-dir public/whitepapers/agent-security-governance-2026-11-en \
  --audit /tmp/finshield-english-layout-audit.json
```

The renderer verifies the original source hash, restores Unicode maps from its embedded font subsets, replaces text with transparent redactions, and uses the original font families. It rejects text below 7pt, missing text/glyphs, untranslated text, altered artwork, changed image placements or changed link actions. It also translates the original outline. Review all 37 rendered pages for text collisions and legibility; geometry and text checks alone do not prove visual quality. Inspect the 26 English HTML figures, update their dimensions if needed, and update `whitepapers.json` only after checking the final output. Keep the supplied Chinese PDF unchanged. Previous publication revisions remain available in Git history; the public URL identifies the November edition.

### After deployment

`.vitepress/site.mjs` owns `https://finshield.finogeeks.club` and the root base `/`. Keep the Pages custom-domain setting and DNS aligned with that origin. `public/CNAME` records the domain. If the origin changes, update page metadata, raw Markdown, illustrated pages, LLM indexes, sitemap and robots discovery together.

`redirects.mjs` maps the old bilingual product-introduction pages to the product overview, the getting-started directory entries to installation, and the resources directory entries to the whitepaper introduction. Preparation writes standalone HTML with a zero-second meta refresh, a target canonical and a visible fallback link. GitHub Pages serves these static pages; they do not send an HTTP 301 or 308. Google treats an immediate meta refresh as a permanent redirect. Keep aliases out of sitemaps and machine catalogs, and link directly to current pages. The checks reject missing targets, redirect chains and links through aliases. Retired references without an equivalent replacement stay 404. See [Google's redirect guidance](https://developers.google.com/search/docs/crawling-indexing/301-redirects#metarefresh).

`public/googlea9662cdfe1496029.html` is Google's original ownership-verification file. Publish it unchanged at the domain root and retain it after verification. It is not a documentation page or sitemap entry. After deployment, confirm the file is accessible, verify the URL-prefix property `https://finshield.finogeeks.club/` in Search Console, and submit `https://finshield.finogeeks.club/sitemap.xml`. Site publication does not prove account verification or indexing. See [Google ownership verification](https://support.google.com/webmasters/answer/9008080).

The build also publishes `/sitemap.txt`, with one absolute canonical URL per line from the same route inventory, including standalone diagrams. Both formats are listed in `robots.txt` and checked against the built pages. If the search platform cannot process the XML sitemap, submit the text version and verify its reading status and discovered URL count. A successful live fetch or submission receipt does not prove sitemap processing or page indexing. See [Google's supported sitemap formats](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap#text).

The XML sitemap includes `lastmod` when Git history can establish a date for the page's inputs. `search-freshness.mjs` checks the actual source, that page's summary and import/publication entry, referenced media and custom Vue components. A summary change does not date unrelated summaries. Rebuilding an unchanged checkout preserves the dates. The generated language redirect has no authored page source, so its date is omitted. Dirty or untracked inputs and shallow history also omit dates rather than using the build time. CI checks out full history. These dates describe source changes, not a new product test or publication edition. See [Google's lastmod guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap#additional-notes-about-xml-sitemaps).

`/search-index.json` publishes only the release revision, canonical URLs, content fingerprints and available dates. It contains no source bodies or private inputs. The build checks its route coverage and sitemap dates. It is a control resource and does not enter the sitemap.

### IndexNow notifications

`search-config.json` reuses the existing `public/b7e4c91a2f6083d5.txt` verification file. Keep the file and configured key consistent. The `notify-search` job runs only after a successful `main` deployment; PRs and local builds do not send notifications. Before posting to the [IndexNow endpoint](https://www.indexnow.org/documentation), the script checks that the live inventory matches this release and the live key file matches the configured key.

The first submission includes the current page inventory and the ten retired bilingual reference URLs in `retiredRoutes`. Later submissions compare content fingerprints with the last acknowledged inventory, including new, changed and deleted URLs. Newly registered retirements are also sent once, even if the URL disappeared before that checkpoint. An unchanged rebuild sends no URLs. Successful notifications save a checkpoint in a main-branch Actions cache. Cache eviction causes another initial submission; it does not imply new content. When retiring another page, add its old canonical route to `retiredRoutes` so notification survives cache loss. Preserve each retirement until its removal no longer needs notification.

HTTP 200 means the service received the notification, not that it indexed the pages. HTTP 202 means key validation is pending. Pending validation, rejected requests and transport failures leave the checkpoint unchanged. Transient server errors and rate limits receive at most three attempts, respecting bounded backoff. The job summary and 30-day attempt artifact retain submitted URLs and HTTP receipts. If notification fails after deployment, the site is already published; inspect the result and rerun the failed notification job. A later successful deployment also retries changes since the last acknowledged inventory.

After building locally, inspect the queue with `npm run indexnow -- --dry-run`. It prints the number of changed/new/deleted URLs and writes `.search-indexnow/attempt/urls.json`; it sends no requests. Automatic submission uses `--submit` and requires a main-branch push or manual workflow run. IndexNow notifies participating engines such as Bing. It does not submit ordinary documentation through Google's restricted Indexing API. In Search Console, verify sitemap processing and request recrawling for a few priority pages; repeated requests for one URL do not speed crawling. See [Google's recrawl instructions](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).

For Bing, use the platform-issued verification method or import a verified Search Console property. Never add placeholder verification or analytics IDs. Compare complete equal reporting periods for impressions, clicks, CTR, position and indexed pages, split by locale, query and landing page. Keep AI-answer citation checks separate from search metrics; `llms.txt` does not guarantee inclusion or accurate answers.

Inspect the product, installation, WFP, Inspector, integration and enterprise URLs in the search-platform tools after deployment. Confirm crawl access, selected canonical, language alternatives, snippet text and structured-data validity. Test client navigation between different topics and languages so metadata does not stay on the previous page. Record the site release and any indexing errors; submit current sitemap URLs rather than deprecated copies.

For AI visibility checks, use a recorded set of realistic questions about Agent installation, Windows network/desktop limits, PII integration and enterprise contact. Record the engine, date, exact question, answer, cited URL and whether the answer preserves the documented scope. Treat a missing citation separately from a factual error. Repeating a question does not establish a ranking trend. No search or AI account actions run during the site build.

References: [Google snippets](https://developers.google.com/search/docs/appearance/snippet), [Google AI search guidance](https://developers.google.com/search/docs/appearance/ai-features), [structured-data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies), and [Cloudflare AI-readable documentation](https://developers.cloudflare.com/style-guide/how-we-docs/ai-consumability/). Google requires no special AI schema or text file for AI search eligibility; machine exports support direct document use and do not guarantee discovery or citations.
