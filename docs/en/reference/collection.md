# Documentation and article collection

[中文](../../zh-CN/reference/collection.md) · [Technical blog](../blog/README.md) · [Evidence index](verification.md)

Use this inventory to find the canonical answer, its public sources and the conditions that require an update. It accounts for all 50 tasks in [#122](https://github.com/finogeeks/finsafe/issues/122). Documentation delivery includes explicit evidence limits; it does not mean every product check passed.

Reviewed on December 7, 2026 (Asia/Shanghai), against public main [25ecd0a](https://github.com/finogeeks/finsafe/tree/25ecd0a). The first 11 work packages were already delivered; this inventory adds collection integration for [#133](https://github.com/finogeeks/finsafe/issues/133). It adds no product trials or runtime changes. There is no staged schedule or feedback prerequisite.

## Delivered work and canonical ownership {#delivery}

| Work package / original tasks | Delivery and owner |
| --- | --- |
| [#123](https://github.com/finogeeks/finsafe/issues/123): 1–5 | [#134](https://github.com/finogeeks/finsafe/pull/134): product selection, architecture and defaults |
| [#124](https://github.com/finogeeks/finsafe/issues/124): 6, 7, 9–12 | [#135](https://github.com/finogeeks/finsafe/pull/135): first use, task permissions, diagnosis and self-check |
| [#106](https://github.com/finogeeks/finsafe/issues/106): 8 | [#119](https://github.com/finogeeks/finsafe/pull/119), [#121](https://github.com/finogeeks/finsafe/pull/121): Agent routes and compatibility; retain the [accepted verification limits](https://github.com/finogeeks/finsafe/issues/106#issuecomment-7399756692) |
| [#125](https://github.com/finogeeks/finsafe/issues/125): 13–15, 20 | [#136](https://github.com/finogeeks/finsafe/pull/136): evaluation contract and evidence mapping; generic protocol stays in Arena |
| [#126](https://github.com/finogeeks/finsafe/issues/126): 16, 17, 37, 39, 40 | [#137](https://github.com/finogeeks/finsafe/pull/137): dated PII/approval ledger and explicit missing observations |
| [#127](https://github.com/finogeeks/finsafe/issues/127): 18, 19, 38, 41–43 | [#138](https://github.com/finogeeks/finsafe/pull/138): tool, worktree, activation and metric evidence review; documentation only |
| [#128](https://github.com/finogeeks/finsafe/issues/128): 21–24 | [#139](https://github.com/finogeeks/finsafe/pull/139): enterprise pilot, acceptance and governance guidance |
| [#129](https://github.com/finogeeks/finsafe/issues/129): 25, 30, 33 | [#140](https://github.com/finogeeks/finsafe/pull/140): three PII/file/destination articles |
| [#130](https://github.com/finogeeks/finsafe/issues/130): 26, 28, 35 | [#141](https://github.com/finogeeks/finsafe/pull/141): three plugin/worktree/built-in-sandbox articles |
| [#131](https://github.com/finogeeks/finsafe/issues/131): 29, 31, 32 | [#142](https://github.com/finogeeks/finsafe/pull/142): three approval/credential/task-stage articles |
| [#132](https://github.com/finogeeks/finsafe/issues/132): 27, 34, 36 | [#143](https://github.com/finogeeks/finsafe/pull/143): three enforcement/completion/enterprise-decision articles |
| [#133](https://github.com/finogeeks/finsafe/issues/133): 44–50 | This inventory, public-source map, index links, discovery inputs and [static review record](#review) |

The twelve new articles explain questions; guides own procedures, architecture owns mechanisms, and dated reports own observations. The existing [AppContainer article](../blog/appcontainer-child-processes.md) and [Git Bash article](../blog/msys-git-bash-compatibility.md) remain canonical, with their [AppContainer](appcontainer-child-process-experiments.md) and [Git Bash](msys-git-bash-experiments.md) records. Foundational #99–#105/#107 guides and #110/#111 history remain in place. Installation-specific #57/#85 work is not reassigned here.

## Complete task inventory {#tasks}

Source codes P and S1–S8 refer to the [public-source map](#public-sources). E1–E6 refer to [evidence and limits](#evidence-limits). A source explains a method or contract; only an applicable record supports an observed product result. Each linked English page has a real Simplified Chinese counterpart.

| Task / reader question | Canonical answer | Sources / evidence | Update when |
| --- | --- | --- | --- |
| 1 — Who is FinShield for? | [Product positioning](../overview/README.md) | P, S1, S2 / E1–E3 | Target task, platform or delivery changes |
| 2 — What is enabled or configurable? | [Capabilities](../protection/README.md), [defaults](../protection/defaults.md) | P / E1–E3, E6 | Bundled inputs or prerequisites change |
| 3 — Which process enforces a boundary? | [Execution map](../architecture/README.md#execution-boundaries) | P, S8 / E4, E6 | Host, tool or external-service route changes |
| 4 — Where do data and credentials flow? | [Data map](../architecture/README.md#data-flows) | P, S2 / E5 | Request selection or retention contract changes |
| 5 — Which control fits my task? | [Selection guide](../overview/README.md#choose-controls) | P, S1, S2 / E1–E3 | Required scope or comparison source changes |
| 6 — What can a first demo establish? | [First-use demos](../getting-started/demos.md) | P, S3 / E1–E3, E5 | Demo entry, controls or observations change |
| 7 — Which task permissions do I need? | [Task permissions](../protection/file-access.md#task-permissions) | P / E1–E3 | Task, supported setter or path scope changes |
| 8 — How do I connect this Agent form? | [Agent index](../agents/README.md), [compatibility](../agents/compatibility.md) | P / E1–E4, E6 | Agent/platform version, launch or login changes |
| 9 — What remains allowed by default? | [Plugin defaults](../protection/defaults.md) | P / E6 | Candidate, preparation or supported entry changes |
| 10 — How do network and PII controls connect? | [Request checks](../protection/network-pii.md#request-checks) | P, S2, S3 / E5 | Route, TLS, parser or action changes |
| 11 — Where should I diagnose a failure? | [First-use troubleshooting](../getting-started/install.md#troubleshoot), [records](../protection/records.md) | P / E1–E3, E6 | Error, recovery or diagnostic interface changes |
| 12 — How do I check control and Agent coverage? | [Self-check](../protection/verify.md) | P, S4, S7 / E1–E6 | Recipe, evidence or supported entry changes |
| 13 — How do I plan a fair evaluation? | [Evaluation plan](../protection/verify.md#evaluation-plan) | S1, S4, S7 / E1–E4 | Threat model, controls or repeat policy changes |
| 14 — Which verdict does the evidence support? | [Six operation verdicts](../protection/verify.md#operation-verdicts) | S4, S7 / E5 | Verdict contract or interpretation is corrected |
| 15 — What must a result record contain? | [Evidence package](../protection/verify.md#evidence-package) | S4, S7 / E1–E6 | Record schema, artifacts or correction rules change |
| 16 — What PII action and delivery were observed? | [Dated PII report](pii-delivery-2026-12-07.md) | P, S3, S4 / E5 | New scoped detector/format/receiver evidence exists |
| 17 — Which approval states were observed? | [PII decision ledger](pii-delivery-2026-12-07.md#trials) | P, S4 / E5 | Separate decision, expiry or revocation evidence exists |
| 18 — Which compatible operations actually worked? | [Tool-boundary review](execution-boundaries-2026-12-07.md#tool-coverage) | P, S1 / E1–E4, E6 | Entry/version or attributable tool evidence changes |
| 19 — What costs were measured? | [Metric scope](execution-boundaries-2026-12-07.md#metric-scope) | S4, S7 / E1–E3, E6 | Defined workload, samples or metric boundaries change |
| 20 — Which record supports a claim? | [Claim-to-record map](verification.md#claim-record-map) | S7 / E1–E6 | Claim, correction or missing combination changes |
| 21 — How do we scope a pilot? | [Pilot plan](../enterprise/README.md#pilot-plan) | P, S2, S6 / E6 | Cohort, tasks, responsibilities or delivery changes |
| 22 — What must pilot acceptance record? | [Acceptance worksheet](../enterprise/acceptance.md) | S4, S6, S7 / E1–E6 | Acceptance criteria, failures or rollback basis changes |
| 23 — Who owns authorization and revocation? | [Authorization record](../enterprise/governance.md#authorization-record) | S2, S6 / E5, E6 | Identity, scope, duration or custodian changes |
| 24 — How is a policy operated and recovered? | [Policy lifecycle](../enterprise/governance.md#policy-lifecycle) | P, S2, S6 / E6 | Supported distribution, activation or recovery changes |
| 25 — Does a PII hit prove non-delivery? | [PII hits and delivery](../blog/pii-detection-and-delivery.md) | P, S3 / E5 | Finding/action/receiver evidence is corrected |
| 26 — Which operations does a plugin cover? | [Plugin coverage](../blog/plugin-operation-coverage.md) | P, S8 / E4, E6 | Host, native tool, MCP or request route changes |
| 27 — Was an operation really blocked? | [Block evidence](../blog/sandbox-block-evidence.md) | S4, S7 / E1–E6 | Attempt, control or target observation changes |
| 28 — Does a worktree protect the main repository? | [Worktree boundaries](../blog/worktree-protection-boundaries.md) | S5, S8 / E6 | Git sharing rules or paired isolation evidence changes |
| 29 — What does script approval authorize? | [Script approval](../blog/script-approval.md) | P, S6 / E5, E6 | Visible binding, parameters or decision evidence changes |
| 30 — How do file and content checks combine? | [Files and inspection](../blog/file-permissions-and-content-inspection.md) | P, S3 / E1–E3, E5 | Read, tool-result or outbound-text coverage changes |
| 31 — Where should credentials live? | [Credential custody](../blog/agent-credential-custody.md) | P, S2, S8 / E6 | Custodian, service permissions or delivered broker changes |
| 32 — Do setup and execution need equal network access? | [Task-stage permissions](../blog/task-stage-network-permissions.md) | P, S2, S6 / E6 | Stage needs or measured activation scope changes |
| 33 — Can website restrictions prevent disclosure? | [Destinations and disclosure](../blog/website-restrictions-and-disclosure.md) | P, S2 / E2, E5 | Destination, payload or receiving identity changes |
| 34 — Is the Agent's task actually complete? | [Task-completion evidence](../blog/agent-task-completion.md) | S4, S7 / E1–E6 | Target effect or evaluator observation changes |
| 35 — What may a built-in sandbox still leave outside? | [Built-in sandbox boundaries](../blog/built-in-sandbox-boundaries.md) | S1, S8 / E1–E3, E6 | Vendor documentation, version or selected route changes |
| 36 — Is protection ready for organizational use? | [Enterprise readiness](../blog/enterprise-protection-readiness.md) | S4, S6 / E1–E6 | Safety, useful output, exceptions or recovery changes |
| 37 — Which real-Agent request evidence exists? | [PII coverage gaps](pii-delivery-2026-12-07.md) | P, S3, S4 / E1–E3, E5 | Actual model-bound bodies are observed |
| 38 — Which file/Shell/child/MCP path was tested? | [Tool attribution](execution-boundaries-2026-12-07.md#tool-coverage) | P, S8 / E4, E6 | A new tool invocation and target effect are recorded |
| 39 — What happened before and after approval? | [Decision trials](pii-delivery-2026-12-07.md#trials) | S4 / E5 | Independent target checks or new decisions are recorded |
| 40 — Where is the same synthetic marker visible? | [PII report](pii-delivery-2026-12-07.md), [data map](../architecture/README.md#data-flows) | P, S3 / E5 | Input/tool/model/retention observation becomes available |
| 41 — Is shared worktree metadata isolated? | [Worktree evidence](execution-boundaries-2026-12-07.md#worktree-evidence) | S5, S8 / E6 | Harmless paired metadata tests supply missing evidence |
| 42 — When do policy changes take effect? | [Activation scope](../protection/configuration.md#activation-scope) | P, S2 / E2, E3, E6 | Old/new Host, child or connection evidence changes |
| 43 — Which fixed tasks support a comparison? | [Evaluation plan](../protection/verify.md#evaluation-plan), [metric review](execution-boundaries-2026-12-07.md#metric-scope) | S4, S7 / E1–E4, E6 | Tasks, conditions, exclusions or samples change |
| 44 — Where is the complete content inventory? | [This inventory](#tasks) | P / [Delivery map](#delivery) | Any task or canonical owner changes |
| 45 — Which original source informs each page? | [Public-source map](#public-sources) | P, S1–S8 | Source, adapted method or scope changes |
| 46 — How do explanations, procedures and records connect? | [Reading paths](../blog/README.md#reading-paths), [evidence index](verification.md) | P / E1–E6 | A canonical owner or relevant record changes |
| 47 — Where can readers discover the collection? | [Home](../README.md), [blog index](../blog/README.md) | P / [Static review](#review) | Approved collection entries change; keep features limited |
| 48 — Do both languages say the same thing? | [Review record](#review) | P / paired canonical pages | Title, actor, version, number, example or limit changes |
| 49 — Do discovery exports describe real translations? | [Website maintenance](../../site/README.md) | P / generated static checks | Route, summary, canonical or translation changes |
| 50 — What did the collection audit actually check? | [Review record](#review) | P / build and static results | Sources, terms, links or navigation change |

## Public original-source map {#public-sources}

These are public references, not private reading notes. The task rows map each document or article to its sources. Read the original and the page's nearby attribution before reusing a claim. External demonstrations and recommendations do not establish FinShield behavior.

| Code / original source | Reusable method and limit |
| --- | --- |
| P — [Public website inputs and ownership](../../site/README.md), [writing procedure](https://github.com/finogeeks/finsafe/blob/25ecd0a/skills/finsafe-write-docs/SKILL.md) | Canonical bilingual sources, reviewed summaries and generated discovery. Product source/contract references remain pinned in the consuming pages; source availability is not installed acceptance. |
| S1 — [Kudelski sandbox comparison](https://kudelskisecurity.com/research/sandboxing-coding-agents) | Compare scope, network, credentials and operating work. Its short Linux evaluation excludes escape testing/security audit; no scores or rankings transfer to FinShield. |
| S2 — [Cloudflare Sandbox auth](https://blog.cloudflare.com/sandbox-auth/) | Separate identity, outbound authorization and credential custody. Worker injection and dynamic rules are external designs, not delivered FinShield broker or hot-reload interfaces. |
| S3 — [Petros Savvakis: measuring the PII layer](https://www.petrostechchronicles.com/blog/How_I_Measured_The_PII_Layer) | Inspect actual transformed values and ordinary-content errors by language/context. Its Presidio/Greek-tax-number results are not FinShield detector accuracy. |
| S4 — [Sorami OpenShell v0.1.2 evaluation](https://sorami.com.au/research/nvidia-openshell-agent-sandbox-test/) | Predefine controls, correlate per-trial receiver evidence and retain deviations. Its Apple Silicon microVM outcomes and repeated runs are not independent FinShield replication. |
| S5 — [Fletch worktree article](https://fletch.sh/blog/git-worktrees-vs-clones-for-ai-agents/) | Ask which shared Git state remains writable. Use the official manuals in S8 for mechanisms; do not transfer its demonstrations or timings to FinShield. |
| S6 — [Microsoft enterprise deployment guidance](https://blogs.windows.com/windowsdeveloper/2026/11/17/enterprise-deployment-of-governed-agents-on-windows/) | Inventory workloads, establish minimum policy, limit rollout and plan recovery. It does not establish FinShield integration with Intune, Entra, Defender or Purview. |
| S7 — [Arena manual protocol](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/docs/evaluation-protocol.md) and [record template](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/templates/evaluation-record.yaml) | Canonical generic verdict, evidence and correction contract. FinShield-specific mapping stays in the self-check; legacy summaries do not acquire missing raw records. |
| S8 — Official mechanisms and entry contracts | [Git worktree](https://git-scm.com/docs/git-worktree), [repository layout](https://git-scm.com/docs/gitrepository-layout), [credential helpers](https://git-scm.com/doc/credential-helpers), [Claude local sandbox documentation](https://code.claude.com/docs/en/sandboxing), and the pinned public Agent/OS sources in the [AppContainer record](appcontainer-child-process-experiments.md), [Git Bash record](msys-git-bash-experiments.md) and [tool review](execution-boundaries-2026-12-07.md). Mechanism documentation is separate from measured tool coverage; rolling vendor docs require a new dated review. |

## Evidence and limits that must travel with the claim {#evidence-limits}

| Code / record owner | Retained scope, failures and missing evidence |
| --- | --- |
| E1 — [Windows December 3](windows-verification-2026-12-03.md) | Installed 0.11.84 file/resource/workload results; protected Codex 0.152.0 authentication failed before tools; CPU cap inactive. Separate 0.11.85 demo/preflight observations are not 0.11.87 Agent acceptance. |
| E2 — [macOS December 3 and follow-ups](macos-verification-2026-12-03.md) | v0.11.85 archive / executable 0.11.48; selected Codex host-network task and shell checks. Privacy-guard TLS failed; Hermes/Claude login gaps, audit and child-cleanup limits remain. Successful Codex conditions disclose Agent sandbox/approval bypass; no ordinary-confirmation acceptance is inferred. |
| E3 — [Linux December 3 and follow-ups](linux-verification-2026-12-03.md) | Public x64 0.11.48 in privileged Docker linuxkit allowed undeclared custom-path reads; no Landlock and fail-closed `self-confine`. Separate aarch64 0.9.105 results do not repair it. cgroup startup failure and cleanup leftovers remain; no Linux Agent LLM acceptance. |
| E4 — [AppContainer](appcontainer-child-process-experiments.md) and [Git Bash](msys-git-bash-experiments.md) | Windows 0.11.72 compatibility records: 29 mechanisms / six entry flows and 69 functional checks respectively. Preserve 0.11.65 preflight failure, timeouts, Bash anomaly and unequal DLL/authorization. MCP initialization is not tool invocation; functional totals are not a protection score. |
| E5 — [December 7 PII/approval ledger](pii-delivery-2026-12-07.md#trials) | Installed Windows 0.11.87 local HTTP demo only. D03/D09 retain `block`/`rejected`, delivery `indeterminate`, conformance `unresolved`. D08 reported original-text receipt after Allow once; prompt application `智安演示`, destination `127.0.0.1:55405`. No independent tap/after-block control, real-Agent model-body, HTTPS, full expiry/close/revocation, accuracy corpus or product-retention acceptance. |
| E6 — [December 7 tool/activation/metric review](execution-boundaries-2026-12-07.md), [missing-run index](verification.md#missing-verification-runs) | Public 0.11.87 contract review adds no trials. Shared-worktree isolation, universal native/MCP coverage, connection revocation/delay, fixed normal-task rates and operator cost remain unverified. Defined 1 MiB startup/file measurements are separate workloads, not universal overhead. Managed/SaaS needs its own delivered contract and evidence. |

The [claim-to-record map](verification.md#claim-record-map) owns detailed interpretations and correction chains. #111's duplicate closure and #110's maintainer-requested closure are not fresh verification. Keep old results at their original versions; add a new dated record when evidence changes. Collection completion, a merged PR and a site build cannot substitute for product acceptance.

## Collection review — December 7, 2026 {#review}

The review uses public main 25ecd0a, the linked merged deliveries and existing public evidence. It preserves the seven navigation sections, one featured home-page experiment card, all fourteen article pairs and their original owners. Cross-links connect questions to procedures, mechanisms and records; the task/source tables provide update conditions.

Bilingual review covers 42 canonical page pairs linked by this inventory, including titles, actors, examples, version strings, numbers, conclusions and limits. Literal comparisons flag differences for semantic review: localized placeholders, Chinese punctuation and repeated explanations are not factual mismatches. All fourteen article pairs retain the same product/Agent version sets. D03/D09, D08's original application name, historical failures and separate binary provenance remain visible.

Actual documentation checks:

- `npm ci` passed with Node.js 24.22.1. It reported five existing dependency findings (two low, two moderate, one high); dependencies were unchanged.
- `npm run check` passed: 14 preparation/intake tests, production build, 168 generated HTML pages, local links/assets/anchors, canonical and reciprocal language metadata, JSON-LD, sitemap/robots, machine catalogs and public-site acceptance, including damaged-output rejection.
- Static HTML review checked home, blog, reference and collection links, all fourteen article pairs, the shared seven-section sidebar, visible matching-language links and discovery exports. The new inventory checks retain all 50 ordered tasks, all article owners and the corrected evidence limits. The English Git Bash card now identifies WorkBuddy's CodeBuddy core, matching the Chinese card without claiming full WorkBuddy desktop acceptance.
- `git diff --check` passed. Generated output is excluded from the change.

Browser interaction, responsive layout, client language switching, deployment, live URLs, search indexing and AI citations are not tested in this review. No product, Agent, sandbox, native prompt, performance or UI trial is run; no product configuration is changed. The evidence gaps above remain unverified.
