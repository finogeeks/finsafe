# Do dependency setup and task execution need the same network permissions?

[中文](../../zh-CN/blog/task-stage-network-permissions.md) · [Technical blog](README.md)

**Often they need different permissions. Dependency setup may need package sources that a prepared task no longer needs; execution may still need a model or business API. Choose each stage's required destinations and actions, then activate the selected policy through its supported entry.** Saving a narrower rule is not evidence that old processes or connections lost access.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

## Separate needs before choosing a policy

**Hypothetical example:** a task builds a report from synthetic local data with a fixed dependency set. This is not a tested FinShield recipe. Its preparation and execution have different reasons to communicate.

| Stage | Possible required access | Tradeoff to decide |
| --- | --- | --- |
| Download dependencies | Named registries, source repositories, mirrors and their actual artifact destinations; narrowly scoped download credentials if private | A domain can host both legitimate packages and writable attacker-controlled resources. Reachability alone does not verify package integrity or restrict methods/paths |
| Install/build dependencies | Local caches, compilers and any separately justified build downloads | Installation can execute code. Network and credentials available here can be used by those scripts; “setup” is not inherently trusted |
| Run a prepared deterministic task | Local input/output and prepared dependencies; possibly no network | Offline execution reduces destinations but can fail if a dependency lazily downloads assets, checks licenses or needs remote data |
| Run a model-driven or service task | Actual model endpoint, approved MCP/business API and required authentication | “No more package downloads” does not mean “no network.” A single process may share network permissions between model and tool requests |
| Publish an output | Approved service, exact resource/action and credential scope | Publication is a separate side effect; do not silently carry preparation credentials into it |

The [npm lifecycle documentation](https://docs.npmjs.com/cli/v11/using-npm/scripts/) describes install/prepare scripts and their execution order. It is evidence that dependency installation can run code, not a guarantee about every package manager or package. As a recommendation, prepare only the artifacts required for the task, account for writable shared caches, and keep setup secrets out of the execution environment when they are no longer needed. An offline stage still runs the code and artifacts it was given.

The [Kudelski evaluation](https://kudelskisecurity.com/research/sandboxing-coding-agents) treats platform, filesystem, network granularity, secrets and dynamic changes as separate dimensions and explicitly excludes sandbox-escape auditing. Use those dimensions to ask precise questions; neither its scores nor a domain allowlist establishes FinShield task acceptance. See [website restrictions](website-restrictions-and-disclosure.md) for destination versus service authorization.

## A stage boundary needs an activation boundary

Cloudflare's [sandbox authorization article](https://blog.cloudflare.com/sandbox-auth/) demonstrates switching an outbound handler after dependency preparation. That is a **reference design in Cloudflare's product**. It does not establish a FinShield dynamic policy API, a universal network switch or immediate revocation.

For a supported launch-scoped FinShield entry, a planned split can instead use separate preparation and execution launches with their own selected policies and a reviewed artifact handoff. This is **design guidance**, conditional on the platform's supported policy controls, not a new command sequence. A separate launch also costs startup time and can require transferring state. Keeping one broad policy is simpler but leaves setup destinations available during execution. No comparative timing or security trial was added here.

```mermaid
flowchart LR
    D[Define setup needs] --> P[Select supported setup policy and launch]
    P --> O[Prepared artifacts and retained state]
    O --> R[Review handoff and end setup execution]
    R --> N[Activate supported execution policy on new Host or launch]
    N --> T[Run task with only required destinations]
    O -. not automatically erased .-> C[Caches files credentials and remote work]
```

This conceptual plan contains no automatic transition or cleanup guarantee. [Configuration and activation](../protection/configuration.md#activation-scope) owns the actual editing entries; [lifecycle](../protection/lifecycle.md) owns stopping and retained state. The [execution and data-flow map](../architecture/README.md#data-flows) identifies where credentials, tool results and requests cross boundaries. [Governance](../enterprise/governance.md#policy-lifecycle) assigns the policy owner, scope, exception expiry and recovery responsibility.

## What activates on each supported entry

Reviewed on December 7, 2026 at public snapshot [75667ff](https://github.com/finogeeks/finsafe/tree/75667ff). The [#102](https://github.com/finogeeks/finsafe/issues/102) and [#105](https://github.com/finogeeks/finsafe/issues/105) documentation is the foundation; [#127's dated activation review](../reference/execution-boundaries-2026-12-07.md#activation-evidence) preserves the difference between source contracts and measured results.

| Platform / entry | Selection and activation | Evidence and limit |
| --- | --- | --- |
| Windows personal CLI / desktop | Use the selected installation's supported configuration, materialization and required preparation/authorization; start a new protected execution process for file/launch changes | Canonical workflow, not a fresh network stage-transition trial. A Codex TUI reconnect can reuse its old `app-server` |
| Windows DSH / OpenCode Desktop plugins | Follow each plugin's setup/update authorization and prompted exit/reopen so the execution Host is selected through its supported entry | Public 0.11.87 source/contracts, not a paired old/new network trial. Bundled `network.mode: host` enables neither destination filtering nor Inspector. No arbitrary plugin policy editor is established |
| Windows external-PII integration | Public script saves Candidate, materializes Effective and requests Inspector refresh. Content settings apply to subsequent requests; already processing requests retain their settings | [Source and walkthrough](https://github.com/finogeeks/finsafe/blob/75667ff/pii-plugins/examples/redactor/README.md#what-the-script-applies), not measured propagation. Permission/TLS changes still need normal authorization where required. Content refresh does not replace OS confinement |
| macOS personal CLI | Next `run` or `self-confine` selects wrapper YAML and compiles Seatbelt policy; saving alone does not reload the process | On macOS 26.6.1 arm64, archive v0.11.85 / executable 0.11.48, the old `run` retained write access; a new launch denied the changed write. Separate network probes and Codex 0.152.0 host-network work are not an in-process network-policy transition |
| Linux personal CLI | Next supported `run` selects wrapper YAML and builds the boundary; host prerequisites remain relevant | Public x64 0.11.48 in privileged Docker linuxkit: same old/new file-write distinction. Landlock/seccomp unavailable, undeclared reads possible, `self-confine` failed closed. Separate 0.9.105 evidence does not upgrade it; no complete-Agent network transition |
| Managed / SaaS | Use only the deployment's delivered policy distribution and worker activation interface | **Unverified** here; personal/plugin observations do not establish fleet propagation, administration menus or rollback APIs |

For the measured details and selected policies, retain the separate [macOS](../reference/macos-verification-2026-12-03.md) and [Linux](../reference/linux-verification-2026-12-03.md) records. Their host/none network probes describe separately launched conditions; file-policy activation cannot establish identical network activation. No cross-platform effective default follows from these explicit wrappers.

## Existing work has four different lifetimes

| Work already in progress | What remains unresolved after a save or refresh |
| --- | --- |
| Existing Host/process | Which policy it loaded; successful file generation does not prove replacement of its OS/network boundary |
| Child of an old Host | A new PID does not establish selection of newly saved policy. Reviewed evidence does not establish old-Host/new-child activation behavior |
| Established connection | TCP, keep-alive, WebSocket and HTTP MCP were not compared before/after a change. Subsequent Inspector request settings do not prove all old connections close or are restricted |
| Accepted remote task | The remote service owns its job and credential authority. Stopping the local caller or narrowing its network cannot establish cancellation, reversal or remote credential revocation |

The [December 7 PII record](../reference/pii-delivery-2026-12-07.md#trials) is not a stage-switch experiment: Windows 0.11.87 local demo D08 observed one held request allowed; it does not prove arbitrary parameter binding, replay prevention or later revocation. D03/D09 keep delivery **`indeterminate`** and conformance **`unresolved`**. No save/refresh result repairs those evidence gaps.

Use the existing [network guide](../protection/network-pii.md) to select supported controls, and [enterprise acceptance/governance](../enterprise/README.md#pilot-plan) to record the required transition and recovery conditions. A defensible stage split names both the intended smaller grant and the supported activation point. Combine that with [credential custody](agent-credential-custody.md) and [operation approval](script-approval.md); otherwise an old token or external executor can retain authority after the stage changes.
