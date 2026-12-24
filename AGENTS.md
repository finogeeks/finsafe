# Agent instructions for finogeeks/finsafe

> This public repository owns its website, user documentation, homepages, contribution guides and Agent instructions. Edit and review them here. Private engineering documents are maintained separately and must not overwrite public documentation.

This is the public FinSAFE / FinShield release and documentation repository.
Report product bugs in **finogeeks/finsafe**. Runtime source and fixes belong
in the private upstream repository; see [CONTRIBUTING.md](CONTRIBUTING.md).

## Communication and writing

- Chat can use Chinese. Write GitHub issue titles, descriptions, and comments
  in English. Preserve exact error messages and quoted evidence in their
  original language; identify translations.
- Use plain language and stable product terms. Apply ASD-STE100 principles
  where useful; clarity takes priority over rigid wording rules.
- Use [seo-geo-review](skills/seo-geo-review/SKILL.md) every time you write,
  revise, or translate a public article in English or Simplified Chinese,
  including drafts and minor edits. This review is mandatory even when the
  requester does not mention SEO or GEO. Complete it after checking facts and
  before Humanizer review. Record its required output and any missing inputs
  in the PR or handoff before marking the article complete.
- Use [Humanizer](skills/humanizer/SKILL.md) before completing any new or revised
  public-facing prose in English or Simplified Chinese. This includes website
  copy, guides, READMEs, release notes, contribution and Agent instructions,
  skills, and public issue or PR text. Review for the reader and document type;
  preserve facts, technical meaning and evidence limits. An unchanged result is
  valid when the wording already works. Record the review in the PR or handoff.
- Start with the reader's question and the answer or action they need. Explain
  technical details where they help the reader decide, act, or verify a result.
- Use tables for comparisons and Mermaid for useful flows or relationships.
  Follow the existing site components when presentation needs more than Markdown.
- State current behavior directly. Name the platform and version a page applies
  to once, under its title. Do not claim more than the records show.
- Keep test records out of guides. Test dates, host builds, hashes, and failed
  runs belong in the record pages under `reference/`. A guide has one short
  Limits box that links to them.
- A new or rewritten page declares a page type and stays within the word and
  hedge-phrase limits of that type. `npm run check` enforces them. A person
  must pass a reader test before the page is done. See
  [finsafe-write-docs](skills/finsafe-write-docs/SKILL.md).

## Repository map and task guides

| Location | Responsibility |
| --- | --- |
| `docs/en/`, `docs/zh-CN/` | Canonical bilingual user documentation |
| `docs/site/` | Website source, imported guides, metadata, and build checks |
| DSH, OpenCode, Kilo and Hermes package READMEs | [Maintained with the plugins upstream](#plugin-package-readme-ownership) |
| Other plugin and PII-kit Markdown/HTML guides | Public installation and usage documentation |
| `skills/` | Canonical Agent task procedures and their supporting resources |
| `packaging/distribution/` | Public package-manager definitions for released downloads; maintained here |
| `.github/ISSUE_TEMPLATE/` | Public bug and plugin feedback forms |

Read the matching skill before its task. Use the original under `skills/`
even when a tool's skill picker does not list it.

| Task | Procedure |
| --- | --- |
| Write, revise, or translate public guides and articles | [finsafe-write-docs](skills/finsafe-write-docs/SKILL.md) |
| Review public pages for non-branded Google SEO and AI search (GEO) discovery | [seo-geo-review](skills/seo-geo-review/SKILL.md) |
| Review the language of any new or revised public-facing text | [humanizer](skills/humanizer/SKILL.md), alongside the task's own procedure |
| Report a bug, collect evidence, check duplicates, or verify a fix | [finsafe-report-bug](skills/finsafe-report-bug/SKILL.md) |
| Run, verify, or troubleshoot a sandbox; deploy managed policies | Select the matching [operator skill](skills/README.md) |
| Maintain website navigation, metadata, builds, or publication | [Website maintenance](docs/site/README.md) |

Keep reusable procedures in `skills/`, repository-wide rules here, and website
mechanics in the maintenance guide. Do not create tool-specific copies of the
skill tree. When adding or renaming a skill, update its English `SKILL.md`, the
[skill index](skills/README.md), and affected task links. Maintain one English
skill index. Its YAML `name` must match its directory; its `description` must say
what it does and when to use it. Link templates and references from the skill.

## Report and verify bugs

Read [finsafe-report-bug](https://github.com/finogeeks/finsafe/blob/main/skills/finsafe-report-bug/SKILL.md) when reporting a
bug, collecting evidence, checking a duplicate, or verifying a reported fix.
Use the [bug form](https://github.com/finogeeks/finsafe/blob/main/.github/ISSUE_TEMPLATE/bug_report.yml).

- Use authenticated `gh` commands with `--repo finogeeks/finsafe`. Search open
  and closed issues before creating a report. An unauthenticated 404 does not
  prove that a private source issue is missing.
- Keep observations, suspected causes, merged fixes, and installed-version
  verification separate. A merged PR alone does not prove a reported bug is fixed.
- For legacy product-bugs reports, migrate only FinSAFE / FinShield failures
  confirmed on the latest applicable release. Preserve tested versions, evidence,
  corrections, and source links. Do not migrate unrelated products.
- Close a report after verified resolution or explicit maintainer confirmation.
  Record which basis applies; do not describe maintainer confirmation as a fresh test.
- Before publishing, check for credentials, customer data, private source excerpts,
  and security-sensitive details. Use the support channel for sensitive reports,
  as required by CONTRIBUTING.md. Do not copy a private issue wholesale to public intake.
- A draft request does not authorize publication. Reuse explicit authorization
  already given to file or migrate issues; do not ask again for the same action.

## Repository changes

Before starting a task, fetch `origin` and sync the working branch with the
latest `origin/main`, then read the current rules and begin work. Preserve
existing work when syncing.

Create pull requests ready for review by default, including submissions to
third-party repositories. Use Draft only when the user explicitly requests it.

Read files before editing and inspect command results before claiming success.
Preserve unrelated working-tree changes. Validate changed YAML, local links,
skill metadata, and whitespace. Website source
and user guides are maintained here under `docs/site/`, `docs/en/` and `docs/zh-CN/`.
For plugin READMEs, see [package ownership](#plugin-package-readme-ownership). Run
`npm ci` and `npm run check` from `docs/site/` for website changes; see its
[maintenance guide](docs/site/README.md). Do not edit generated `.generated/` output.

Product releases synchronize implementation files, runtime configuration, scripts,
binaries, version metadata and required license notices. They must preserve the
public website, repository guides and Markdown/HTML usage documentation except
for the package READMEs listed below. Runtime changes belong upstream. Do not
publish private engineering material as user docs.
Package-manager definitions under `packaging/distribution/` are maintained in this
public repository. Use public release URLs and retain native package-lifecycle
validation gaps until acceptance is complete. Keep publisher credentials,
contact form drafts and internal submission tracking outside this directory.
The Homebrew formula and its native acceptance workflow are maintained in the
public `finogeeks/homebrew-tap` repository; link to that owner instead of copying the formula here.
Issue templates and skills keep their established review and automation.

### Plugin package README ownership

Edit these READMEs with the plugin code in the private upstream repository.
Each plugin release replaces the public copies here. DSH, OpenCode and Kilo
also ship the same files in their npm packages. Hermes uses the Git catalog.

| Plugin | Package directory | Files |
| --- | --- | --- |
| DSH | `integrations/dsh/` | `README.md`, `README-zh.md` |
| OpenCode | `integrations/opencode/windows/` | `README.md`, `README-zh.md` |
| Kilo | `integrations/kilo/windows/` | `README.md`, `README-zh.md` |
| Hermes | `integrations/hermes/windows/` | Bilingual `README.md` |

Maintain all other plugin and PII-kit guides here, including the website
guides under `docs/site/guides/dsh/` and plugin `detail/` pages.

#### DSH package README ownership

[PR #227](https://github.com/finogeeks/finsafe/pull/227) supplied the original
DSH package READMEs. For existing marketplace listings, the release copies
both files byte for byte from `integrations/dsh/` to `integrations/dsh/windows/`.
Do not edit either copy here.
