# FinSAFE skills (for AI agents)

> Older operation references link to the pre-cleanup version; check them against your installed release.

The operator skills under this directory are **self-contained**: an operator can use them with release
binaries from [GitHub Releases](https://github.com/finogeeks/finsafe/releases) and the skill
file — no local checkout of the documentation tree is required.

## Repository writing and bug reporting

Open this repository and read [AGENTS.md](../AGENTS.md), then the matching skill.
The writing skill uses the checkout's canonical pages and maintenance guide.
For contribution and publication scope, see [CONTRIBUTING.md](../CONTRIBUTING.md).

| Skill | Use when |
| --- | --- |
| [finsafe-write-docs](finsafe-write-docs/SKILL.md) | Outline, write, edit, or translate public quickstarts, guides, capability explanations, reference pages, and technical articles |
| [seo-geo-review](seo-geo-review/SKILL.md) | Review public documentation, integration guides, and technical articles for non-branded Google Search (SEO) and AI search (GEO) discovery |
| [humanizer](humanizer/SKILL.md) | Review every new or revised piece of English or Simplified Chinese public-facing prose for natural wording while preserving facts and technical meaning |
| [finsafe-report-bug](finsafe-report-bug/SKILL.md) | Collect evidence, check duplicates, file English bug reports, and verify fixes |

Humanizer review applies to documentation, website copy, repository and Agent
instructions, skills, release notes, and public issue or PR text. Use it after
fact checking and before the final technical comparison. Keep the task's
existing checks and human reader acceptance. The skill includes a pinned
upstream pattern catalog, its license and project-specific preservation rules.

The writing skill sets a word limit for each page type and includes templates for a
[quickstart](finsafe-write-docs/templates/quickstart.md),
[task guide](finsafe-write-docs/templates/task-guide.md),
[capability explanation](finsafe-write-docs/templates/capability-explanation.md),
[reference page](finsafe-write-docs/templates/reference.md),
and [technical article](finsafe-write-docs/templates/technical-article.md).

## Use an operator skill without a checkout

The operator skills below can also be used separately from this repository.

1. Give the agent the skill file (for example copy `finsafe-bundlectl/SKILL.md` into your agent’s skill path, or attach it to the session).
2. Ensure `finsafe-bundlectl` is on `PATH` and environment variables from the skill are set.
3. The skill includes install steps, commands, troubleshooting, and a minimal policy YAML example.

## Agent sandbox (Hermes, OpenCode, agy, …)

**Start here:** [docs/agent-sandbox-guide.md](https://github.com/finogeeks/finsafe/blob/bada9f48043eb09878c529d824190e5d7aa84d1f/docs/agent-sandbox-guide.md) · [中文](https://github.com/finogeeks/finsafe/blob/bada9f48043eb09878c529d824190e5d7aa84d1f/docs/agent-sandbox-guide-zh.md) — includes **`learn` / `explain`** workflows for agents.

| Skill | File | Use when |
|-------|------|----------|
| **finsafe-agent-sandbox-run** | [SKILL.md](./finsafe-agent-sandbox-run/SKILL.md) · [SKILL-zh.md](./finsafe-agent-sandbox-run/SKILL-zh.md) | Run agents; iterate policy with **`learn`**, **`explain`**, `--audit`, trace |
| **finsafe-agent-sandbox-verify** | [SKILL.md](./finsafe-agent-sandbox-verify/SKILL.md) | After agent runs: prove isolation (A/B/C/D) |
| **finsafe-trace-denials** | [SKILL.md](./finsafe-trace-denials/SKILL.md) | macOS: when **`learn`** reports 0 denials but stderr still denies paths |

## Enterprise fleet

| Skill | File | Use when |
|-------|------|----------|
| **finsafe-enterprise-setup** | [SKILL.md](./finsafe-enterprise-setup/SKILL.md) · [SKILL-zh.md](./finsafe-enterprise-setup/SKILL-zh.md) | End-to-end managed fleet: authority, Finogeeks `license.jws`, MDM, pilot checks |
| **finsafe-bundlectl** | [SKILL.md](./finsafe-bundlectl/SKILL.md) · [SKILL-zh.md](./finsafe-bundlectl/SKILL-zh.md) | Build / sign / publish policy bundles; MDM managed-required sentinel |

## Optional deeper reading (online only)

The operator skills avoid relative links to other repo files. If needed, full URLs:

- https://github.com/finogeeks/finsafe/releases
- https://github.com/finogeeks/finsafe/tree/main/docs
