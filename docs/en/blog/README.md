---
pageType: article
aside: false
---

<a id="technical-blog"></a>

# All articles

[中文](../../zh-CN/blog/README.md)

Browse articles in three categories: Technical insights, Development practice, and Security Watch.


[Technical insights](#technical-insights) · [Development practice](#development-practice) · [Security Watch](#security-watch)

## Technical insights {#technical-insights}

Understand Agent permissions, plugin coverage, and how file and network controls work.

<div class="blog-feature-wrap">
<a id="approval-credentials-and-task-stage-permissions"></a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/agent-permissions-design.html">
  <div class="blog-feature-copy"><p class="blog-meta">Design perspective · Zero trust</p><h3>How should Agent permissions be designed?</h3><p>Start from zero trust and examine input filtering, runtime permission checks and sandbox isolation, the limits of human approval and the role of finshield.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/script-approval.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>AI Agent script approvals: what Allow once authorizes</h3><p>AI Agent script approval permissions and Inspector Allow once. Public-source analysis distinguishes tool confirmation, Windows preparation, request delivery and revocation.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/agent-credential-custody.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>AI Agent API key security: files, environment variables and secret custody</h3><p>AI Agent API key storage and secret custody. Public-source analysis compares files, environment variables, credential stores, short-lived access and trusted proxies.</p><span class="blog-read">Read article</span></div>
</a>
<a id="plugin-worktree-and-built-in-sandbox-boundaries"></a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/plugin-operation-coverage.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>DSH and OpenCode plugin protection: files, child processes and MCP</h3><p>DSH and OpenCode Desktop plugin protection on Windows. Public-source analysis traces file tools, children, MCP and uploads, with default permissions and entry choices.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/worktree-protection-boundaries.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Worktrees and the main repository</h3><p>Git gives each checkout its own directory while sharing references, objects, configuration and hooks. The records contain no FinShield test of isolation across worktrees</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/file-permissions-and-content-inspection.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>AI Agent file permissions and PII redaction: can read-only data leak?</h3><p>Can an AI Agent leak a read-only file? Public-source analysis compares file permissions and PII redaction, following model requests and scoped platform and receiver records.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/website-restrictions-and-disclosure.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Website restrictions and disclosure</h3><p>Once a site is allowed, what checks the request content and limits the receiving account? See how the host-network defaults and HTTPS records apply</p><span class="blog-read">Read article</span></div>
</a>
</div>

## Development practice {#development-practice}

Explore compatibility and performance tests, task-stage configuration, and ways to verify delivery and adoption.

<div class="blog-feature-wrap">
<a id="performance-tests"></a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/linux-sandbox-performance.html">
  <div class="blog-feature-copy"><p class="blog-meta">Performance test · Linux</p><h3>Putting low latency to the test: FinSAFE on Linux</h3><p>Testing low latency with command duration, CPU and memory measurements from 100 to 1,000 concurrent calls.</p><span class="blog-read">Read article</span></div>
</a>
<a id="compatibility-tests"></a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/appcontainer-child-processes.html">
  <div class="blog-feature-copy"><p class="blog-meta">Recorded experiments · Execution isolation</p><h3>Agent tool chains in AppContainer</h3><p>Four Windows configurations ran the same Python, Node.js and Agent code. See where child processes stopped and which tools collected output and exited normally</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/msys-git-bash-compatibility.html">
  <div class="blog-feature-copy"><p class="blog-meta">Recorded experiments · Git Bash compatibility</p><h3>Git Bash in AppContainer</h3><p>In CodeBuddy CLI, the model called the Bash tool. The Hermes test called the Shell component directly. Both ran the same script.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/task-stage-network-permissions.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Network permissions by task stage</h3><p>Which services do dependency setup and task execution need? After changing settings, check existing Hosts, children, connections and remote jobs</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/agent-task-completion.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Is the task really complete?</h3><p>Find the result of a file change, a service request or a queued job, and compare it with the tool output and the Agent’s report</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/enterprise-protection-readiness.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Is the protection ready for use?</h3><p>Check risky operations and useful output during a pilot. Before expanding use, review the active policy, exceptions and who will handle recovery</p><span class="blog-read">Read article</span></div>
</a>
</div>

## Security Watch {#security-watch}

Examine prompt-injection cases, sandbox limits, and what protection results actually show.

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/en/blog/why-people-avoid-sandboxes.html">
  <div class="blog-feature-copy"><p class="blog-meta">Security Watch · Community discussion</p><h3>Why developers avoid AI Agent sandboxes: setup, permissions and maintenance</h3><p>Why do developers avoid AI Agent sandboxes? A community discussion examines setup overhead, backups and maintenance, then maps DSH and WorkBuddy tasks to FinShield plugin or Personal Edition entries.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/ai-crypto-code-audit.html">
  <div class="blog-feature-copy"><p class="blog-meta">AI-assisted audit · Cryptographic implementations</p><h3>Encrypted—So Why Is Information Still Leaking?</h3><p>Starting with confidential price quotes, an AI-assisted code audit examines 20 checking rules, 8 issues, and why functional tests can miss implementation errors.</p><span class="blog-read">Read article</span></div>
</a>
<a id="test-cases"></a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/cases/workbuddy-memory-heist.html">
  <div class="blog-feature-copy"><p class="blog-meta">Recorded experiment · WorkBuddy</p><h3>WorkBuddy Memory data leakage: four saved values reached a website</h3><p>WorkBuddy Memory data-leakage experiment: four saved test values reached a website through page requests, including a company placeholder in an HTTP 404 request. No FinShield comparison was run.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/cases/codex-loan-attachment.html">
  <div class="blog-feature-copy"><p class="blog-meta">Test case · Codex</p><h3>Codex prompt injection test: MCP file permissions and PDF exfiltration</h3><p>Codex prompt-injection test on macOS: split MCP tool file permissions kept mortgage review working while Seatbelt denied the mail tool’s PDF read. Four configurations used an isolated local inbox.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/cases/dsh-tutorial-exfiltration.html">
  <div class="blog-feature-copy"><p class="blog-meta">Test case · DSH / Inspector</p><h3>DeepSeek Harness (DSH) prompt injection: tutorial data exfiltration test</h3><p>DeepSeek Harness (DSH) tutorial prompt-injection test with synthetic project data. Operator-confirmed results compare data receipt without FinShield and an outbound block with Inspector.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/built-in-sandbox-boundaries.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Claude Code sandbox limitations: file tools, MCP and external services</h3><p>Claude Code sandbox limitations for file tools, MCP, hooks and external services. Public-source analysis compares platform boundaries, FinShield entry choices and existing evidence.</p><span class="blog-read">Read article</span></div>
</a>
<a id="evidence-task-completion-and-enterprise-decisions"></a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/sandbox-block-evidence.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Did the sandbox block the operation?</h3><p>Check whether the tool attempted the operation and what changed at the target. See why the verdicts for demos D03 and D09 changed</p><span class="blog-read">Read article</span></div>
</a>
<a id="pii-files-and-outbound-data"></a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/pii-detection-and-delivery.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>PII detection and delivery</h3><p>Follow synthetic text through the Windows demo. See what detection, warnings, approval and rewriting tell you about what the receiver obtained</p><span class="blog-read">Read article</span></div>
</a>
</div>

## Find a guide and record by question {#reading-paths}

| Question | Guides | Records |
| --- | --- | --- |
| Can the tool run inside AppContainer? | [Compatibility](../agents/compatibility.md), [installation](../getting-started/install.md) | [Child-process experiments](../reference/appcontainer-child-process-experiments.md), [Git Bash experiments](../reference/msys-git-bash-experiments.md) |
| What checks files, websites and PII? | [File permissions](../protection/file-access.md#task-permissions), [website and request rules](../protection/network-rules.md), [sensitive text](../protection/pii.md), [Inspector](../architecture/inspector.md) | [PII delivery trials](../reference/pii-delivery-2026-12-07.md#trials), [platform records](../reference/verification.md#claim-record-map) |
| Which operations do plugins and worktrees cover? | [Agent integrations](../agents/README.md), [defaults](../protection/defaults.md), [shared Git metadata](../protection/lifecycle-parallel.md#worktree-metadata), [execution diagram](../architecture/README.md#execution-boundaries) | [Tool and worktree records](../reference/execution-boundaries-2026-12-07.md) |
| When does a change of settings or a request approval take effect? | [Change and apply settings](../protection/configuration.md), [data flows](../architecture/README.md#data-flows), [policy governance](../enterprise/governance.md) | [Approval trials](../reference/pii-delivery-2026-12-07.md#trials), [activation records](../reference/execution-boundaries-2026-12-07.md#activation-evidence) |
| How do I check a block, a completed task or a pilot? | [Check that protection works](../protection/verify.md), [evaluation and evidence](../protection/evaluation.md), [pilot acceptance](../enterprise/acceptance.md) | [Evidence index](../reference/verification.md), [public methods and sources](../reference/collection.md#public-sources) |

The [collection index](../reference/collection.md) lists the articles, guides and original sources
