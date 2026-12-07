---
aside: false
---

# Technical blog

[中文](../../zh-CN/blog/README.md)

<p class="blog-eyebrow">FINSHIELD ENGINEERING</p>

Read recorded Agent execution experiments and explanations of protection boundaries. The evidence, completion, enterprise, approval, credential, task-stage, plugin, worktree, built-in sandbox, PII, file and website articles use public sources, synthetic examples and existing records; they add no product trials.

The [collection inventory](../reference/collection.md) maps all 50 tasks, canonical owners, public sources, evidence limits and update conditions. It includes twelve new question-led articles below and preserves the two earlier experiment articles.

## Follow a question to guidance and evidence {#reading-paths}

| Reader question / articles | Formal guidance | Existing evidence |
| --- | --- | --- |
| PII hits, file access and website restrictions | [Network/PII request checks](../protection/network-pii.md#request-checks), [task permissions](../protection/file-access.md#task-permissions), [Inspector](../architecture/inspector.md) | [PII delivery ledger](../reference/pii-delivery-2026-12-07.md#trials), [platform claim map](../reference/verification.md#claim-record-map) |
| Plugin, worktree and built-in sandbox boundaries | [Agent routes](../agents/README.md), [defaults](../protection/defaults.md), [shared Git metadata](../protection/lifecycle.md#worktree-metadata), [execution map](../architecture/README.md#execution-boundaries) | [Tool/worktree review](../reference/execution-boundaries-2026-12-07.md), AppContainer and Git Bash records linked from their articles |
| Script approval, credential custody and task stages | [Activation/approval](../protection/configuration.md), [data flows](../architecture/README.md#data-flows), [governance](../enterprise/governance.md) | [Approval ledger](../reference/pii-delivery-2026-12-07.md#trials), [activation review](../reference/execution-boundaries-2026-12-07.md#activation-evidence) |
| Block evidence, useful task completion and enterprise readiness | [Self-check and verdicts](../protection/verify.md), [pilot acceptance](../enterprise/acceptance.md) | [Evidence index](../reference/verification.md), [original methods and sources](../reference/collection.md#public-sources) |

The cards retain each article's question and evidence status. Follow the guide for an operation and the dated record for its observed result; no collection-wide product pass is inferred.

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/en/blog/appcontainer-child-processes.html">
  <div class="blog-feature-copy"><p class="blog-meta">Recorded experiments · Execution isolation</p><h3>How FinShield makes Agent tool chains work inside AppContainer</h3><p>From a presentation tool chain to real Agent code: where native AC and MXC stall, and how FinShield keeps Python and Node.js execution working.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/msys-git-bash-compatibility.html">
  <div class="blog-feature-copy"><p class="blog-meta">Recorded experiments · Git Bash compatibility</p><h3>How FinShield makes Git Bash work in a Windows sandbox</h3><p>Bash initialization, pipelines, WorkBuddy's CodeBuddy core and Hermes entries: compare native AC, MXC and FinShield, with code and recorded results.</p><span class="blog-read">Read article</span></div>
</a>
</div>

## Evidence, task completion and enterprise decisions

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/en/blog/sandbox-block-evidence.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>How can you tell that a sandbox really blocked an operation?</h3><p>Connect working controls, the actual attempt and target observations; preserve the corrected D03/D09 limits.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/agent-task-completion.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>How can you verify an Agent's claim that a task is complete?</h3><p>Compare Agent text, tool returns, target state and evaluator records for files, external services and asynchronous work.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/enterprise-protection-readiness.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>How should an enterprise decide whether Agent protection is ready for use?</h3><p>Decide pilot admission, expansion and continued use from safety, useful output, effective policy, exceptions and recovery responsibility.</p><span class="blog-read">Read article</span></div>
</a>
</div>

## Approval, credentials and task-stage permissions

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/en/blog/script-approval.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>What do you approve when you approve a script?</h3><p>Separate business authorization, preparation, tool confirmation and content approval; relate the prompt to operations and preserve the limits of Allow once.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/agent-credential-custody.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Where should Agent credentials live?</h3><p>Compare files, environment variables, stores, short-lived access and reference proxy injection, with named custodians, service permissions and residual risks.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/task-stage-network-permissions.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Do dependency setup and task execution need the same network permissions?</h3><p>Compare actual stage needs and supported activation points, separating existing Hosts, children, connections and remote work from saved settings.</p><span class="blog-read">Read article</span></div>
</a>
</div>

## Plugin, worktree and built-in sandbox boundaries

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/en/blog/plugin-operation-coverage.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Which operations are protected after installing a FinShield plugin?</h3><p>Follow the DSH and OpenCode execution Hosts, native file tools, Shell children, MCP, browsers and request routes without treating a status indicator as tool acceptance.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/worktree-protection-boundaries.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Does a separate worktree protect the main repository?</h3><p>Use Git's official sharing rules to distinguish separate checkouts from permissions on refs, objects, config and hooks. FinShield cross-worktree isolation remains unverified.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/built-in-sandbox-boundaries.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>What protection may still be needed with an Agent built-in sandbox?</h3><p>Compare task boundaries with Claude Code's documented local Shell sandbox, separating platform mechanisms, defaults, credentials and outside services.</p><span class="blog-read">Read article</span></div>
</a>
</div>

## PII, files and outbound data

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/en/blog/pii-detection-and-delivery.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Does a PII detection hit mean the original value was not sent?</h3><p>Separate findings, warnings, approvals, blocking, effective rewrites, receipt and retention, with the corrected Windows demo verdicts.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/file-permissions-and-content-inspection.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>How do file permissions and sensitive-content inspection work together?</h3><p>Follow direct input, file reads, tool results and model requests, with the separate Windows, macOS and Linux evidence limits.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/website-restrictions-and-disclosure.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Can website restrictions prevent sensitive-data disclosure?</h3><p>Distinguish destination permission, payload checks and receiving-service account permissions, including host defaults and HTTPS gaps.</p><span class="blog-read">Read article</span></div>
</a>
</div>

For integration, use the [compatibility matrix](../agents/compatibility.md) and [installation guide](../getting-started/install.md).
