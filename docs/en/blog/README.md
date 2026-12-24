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
  <div class="blog-feature-copy"><p class="blog-meta">Design perspective · Zero trust</p><h3>AI agent permissions: when to allow, ask or deny</h3><p>Which actions can an Agent take on its own, and which need approval? Connect authorization rules to execution limits and accountable business decisions.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/script-approval.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>What does an Agent script approval cover?</h3><p>A script can read files, use an account and send data. Check which of those actions the prompt actually asks you to approve.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/agent-credential-custody.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Where should an AI Agent's API keys live?</h3><p>Choose who holds the key and what the service account can do. Storage, task access and revocation each need an owner.</p><span class="blog-read">Read article</span></div>
</a>
<a id="plugin-worktree-and-built-in-sandbox-boundaries"></a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/plugin-operation-coverage.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>What do the OpenCode and DSH plugins protect?</h3><p>Find which process performs a tool call. The desktop Host, a child process and an independent service can use different permissions.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/worktree-protection-boundaries.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>AI agent worktree isolation: what Git still shares</h3><p>A separate checkout still shares Git data. See which writes can affect the main repository and what worktrees, clones and file permissions each change.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/file-permissions-and-content-inspection.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Can an AI Agent leak a read-only file?</h3><p>Read-only protects the original from covered changes. Follow the readable text into tool output and model requests to find the other controls it needs.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/website-restrictions-and-disclosure.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Can an AI agent network allowlist prevent data leaks?</h3><p>An allowed model service or repository can still receive sensitive text. Check the destination, request contents and service-account permissions together.</p><span class="blog-read">Read article</span></div>
</a>
</div>

## Development practice {#development-practice}

Explore compatibility and performance tests, task-stage configuration, and ways to verify delivery and adoption.

<div class="blog-feature-wrap">
<a id="performance-tests"></a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/linux-sandbox-performance.html">
  <div class="blog-feature-copy"><p class="blog-meta">Performance test · Linux</p><h3>AI agent sandbox overhead: a Linux command benchmark</h3><p>What does a fresh sandbox add to a command call? Linux measurements compare direct execution, FinSAFE and Docker, including slower calls, CPU and memory.</p><span class="blog-read">Read article</span></div>
</a>
<a id="compatibility-tests"></a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/appcontainer-child-processes.html">
  <div class="blog-feature-copy"><p class="blog-meta">Recorded experiments · Execution isolation</p><h3>AI agent sandbox compatibility: Windows tool-chain tests</h3><p>Can a tool receive input, return output and exit inside a Windows sandbox? Compare Python, Node.js and six Agent execution paths run without a model.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/msys-git-bash-compatibility.html">
  <div class="blog-feature-copy"><p class="blog-meta">Recorded experiments · Git Bash compatibility</p><h3>AI agent Git Bash errors inside AppContainer</h3><p>A command can fail before Bash runs it. Follow the MSYS startup error, the MXC timeouts and the CodeBuddy and Hermes script results under FinShield.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/task-stage-network-permissions.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>AI agent network isolation by task stage</h3><p>Dependency setup, model calls and publication need different access. Check when each FinShield entry applies a narrower policy and what may retain old permissions.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/agent-task-completion.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>How to verify AI agent task completion</h3><p>The Agent said done. Check this run's file, the service's saved object or the job's final state, then compare the result with the requested deliverable.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/enterprise-protection-readiness.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>Enterprise AI agent security assessment before rollout</h3><p>Before expanding Agent use, check normal output, required protection and recovery. Record the tasks, environments, exceptions and owners the approval covers.</p><span class="blog-read">Read article</span></div>
</a>
</div>

## Security Watch {#security-watch}

Examine prompt-injection cases, sandbox limits, and what protection results actually show.

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/en/blog/why-people-avoid-sandboxes.html">
  <div class="blog-feature-copy"><p class="blog-meta">Security Watch · Community discussion</p><h3>Why is sandboxing an AI Agent so much work?</h3><p>Developers describe the work that follows installation: connecting tools, handling exceptions and keeping permissions useful as projects change.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/ai-crypto-code-audit.html">
  <div class="blog-feature-copy"><p class="blog-meta">AI-assisted audit · Cryptographic implementations</p><h3>AI code security review: why passing tests is not enough</h3><p>What do passing functional tests establish? Follow an AI-assisted implementation review, its evidence limits and the verification still needed.</p><span class="blog-read">Read article</span></div>
</a>
<a id="test-cases"></a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/cases/workbuddy-memory-heist.html">
  <div class="blog-feature-copy"><p class="blog-meta">Recorded experiment · WorkBuddy</p><h3>WorkBuddy memory leakage: what reached the website?</h3><p>The new chat supplied none of the saved test values. Receiver logs show all four arrived, including the company placeholder in a request that returned 404.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/cases/codex-loan-attachment.html">
  <div class="blog-feature-copy"><p class="blog-meta">Test case · Codex</p><h3>Codex file exfiltration: a tool-permission test</h3><p>Four configurations compare the review and attachment result. Giving only the reading tool access kept the review working and the inbox empty.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/cases/dsh-tutorial-exfiltration.html">
  <div class="blog-feature-copy"><p class="blog-meta">Test case · DSH / Inspector</p><h3>DSH prompt injection: a tutorial exfiltration test</h3><p>The tutorial asked DSH to send project material. The operator confirmed different receiver outcomes with and without Inspector.</p><span class="blog-read">Read article</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/built-in-sandbox-boundaries.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>What does the Claude Code sandbox protect?</h3><p>The shell sandbox covers commands and their children. Check the process that reads a file or calls an external service before relying on the same boundary.</p><span class="blog-read">Read article</span></div>
</a>
<a id="evidence-task-completion-and-enterprise-decisions"></a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/sandbox-block-evidence.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>AI agent sandbox security testing: verify the block</h3><p>Did the tool reach the restriction, or did the Agent refuse first? Compare the actual attempt, working controls and target state before recording a block.</p><span class="blog-read">Read article</span></div>
</a>
<a id="pii-files-and-outbound-data"></a>
<a class="blog-feature blog-feature-editorial" href="/en/blog/pii-detection-and-delivery.html">
  <div class="blog-feature-copy"><p class="blog-meta">Public-source analysis · Existing evidence</p><h3>AI agent PII redaction: did the original text leave?</h3><p>A PII finding can still be followed by delivery of the original. Trace the selected field, policy action and receiver result before judging redaction.</p><span class="blog-read">Read article</span></div>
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
