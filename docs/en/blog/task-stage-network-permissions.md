---
pageType: article
---

<a id="do-dependency-setup-and-task-execution-need-the-same-network-permissions"></a>

<a id="network-permissions-by-task-stage"></a>

# AI agent network isolation by task stage

[中文](../../zh-CN/blog/task-stage-network-permissions.md)

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

AI agent network isolation starts with deciding which destinations, operations and credentials each stage needs. Downloading dependencies requires access to package sources; execution needs model, MCP or business APIs when the task uses them, while some local tasks can run offline. In FinShield, the selected entry determines when a narrower policy takes effect: check the next process or request and any work still using the old permissions.

<a id="separate-needs-before-choosing-a-policy"></a>

## Where does a reporting task need the network?

**Hypothetical example.** A task builds a report from fixed dependencies and local synthetic data. Consider downloading, running the task and publishing separately so each connection has a purpose.

| Stage | What it may need | Which permissions to decide separately |
| --- | --- | --- |
| Download dependencies | Package and source repositories, mirrors and actual artifact destinations. Private sources may need download credentials. | A domain may host content from different publishers. Check artifact integrity, request methods and paths as well as destination access. |
| Install or build | Local caches, compilers and any necessary build downloads. | Installation scripts can execute code and may use the network and credentials available at this stage. |
| Run locally | Inputs, outputs and prepared dependencies. | Consider offline execution. A dependency that downloads resources, checks a license or fetches remote data at runtime may fail. |
| Call a model or service | Model endpoints, approved MCP or business APIs and appropriate authentication. | Model and tool requests may share one process’s network permissions. |
| Publish the report | The approved service, resource, operation and account. | Publication has a remote effect and needs its own authorization. Package-download credentials may be unsuitable. |

npm installations can run `install` and `prepare` scripts. Behavior depends on the package and its manager. As you prepare the artifacts the task needs, check what a writable shared cache may retain. Stop supplying download credentials once execution no longer needs them. An offline stage still runs the code it receives. [npm scripts](https://docs.npmjs.com/cli/v11/using-npm/scripts/)

Kudelski’s comparison examines platform, filesystem, network granularity, secrets and dynamic changes separately. Its scope excludes sandbox-escape auditing. Those questions can inform selection. For your task, check both destination access and service-account permissions. [Evaluation scope](https://kudelskisecurity.com/research/sandboxing-coding-agents) · [Website restrictions and disclosure](website-restrictions-and-disclosure.md)

<a id="a-stage-boundary-needs-an-activation-boundary"></a>

## Where can the policy change?

If a FinShield entry selects its policy at launch, one design uses separate launches for setup and execution. Review the artifacts at handoff, end the setup process, then start a new Host with the execution policy. That can take additional startup time and require transferring state. Keeping a broader policy is simpler, but setup destinations may remain reachable during execution.

```mermaid
flowchart LR
    D[Define setup needs] --> P[Select supported setup policy and launch]
    P --> O[Prepared artifacts and retained state]
    O --> R[Review handoff and end setup execution]
    R --> N[Activate supported execution policy on new Host or launch]
    N --> T[Run task with only required destinations]
    O -. not automatically erased .-> C[Caches files credentials and remote work]
```

The diagram illustrates a design choice. Check which controls the selected platform provides. Cloudflare has demonstrated switching outbound handlers after dependency preparation. For FinShield, check the supported interface for each entry. Existing records cover neither a universal switch nor immediate revocation. They do not compare the timing or security of these designs. [Cloudflare reference design](https://blog.cloudflare.com/sandbox-auth/) · [Change and apply settings](../protection/configuration.md) · [Policy ownership and recovery](../enterprise/governance.md#policy-lifecycle)

<a id="what-activates-on-each-supported-entry"></a>

## When does each entry apply a change?

| Platform and entry | Activation point and evidence |
| --- | --- |
| Windows personal CLI or desktop entry | Change configuration in the selected installation, generate the effective policy and prepare or authorize permissions as needed. After changing file rules or startup options, start a new protected process. A Codex TUI reconnect may reuse the old `app-server`. [Change one rule on a Windows standalone install](../protection/configuration-windows.md) |
| Windows DSH or OpenCode plugin | Complete the installation or update authorization the plugin requires. Exit, reopen and check the new Host. The public 0.11.87 plugins default to `network.mode: host`, which activates neither destination filtering nor Inspector. The public contracts document neither a general policy editor nor paired measurements of old and new network behavior. |
| Windows external PII integration | The public script saves Candidate, generates Effective and requests an Inspector refresh. Subsequent requests take the new content settings. Requests already processing keep their settings. Permission or TLS changes still require authorization when applicable. Refresh leaves OS confinement in place. The script did not measure propagation delay. [Script walkthrough](https://github.com/finogeeks/finsafe/blob/75667ff/pii-plugins/examples/redactor/README.md#what-the-script-applies) |
| macOS personal CLI | The next `run` or `self-confine` reads the wrapper YAML and compiles a Seatbelt policy. On macOS 26.6.1 arm64 with package v0.11.85 (executable 0.11.48), the old `run` could still write while the new launch denied the same write. Network probes and a Codex 0.152.0 host-network task ran separately. [macOS record](../reference/macos-verification-2026-12-03.md) |
| Linux personal CLI | The next supported `run` applies the wrapper YAML within the host’s capabilities. The public x64 0.11.48 executable in privileged Docker linuxkit also showed different write results in old and new processes. That environment lacked Landlock and seccomp, undeclared paths could remain readable, and `self-confine` failed closed. A separate 0.9.105 result does not verify this package. [Linux record](../reference/linux-verification-2026-12-03.md) |
| Managed or SaaS | Check the delivered interfaces for distribution, worker activation and rollback. Personal-edition and plugin observations do not cover fleet propagation or management menus. |

The entries above are documented in the December 7 public snapshot and activation record. The macOS and Linux write tests measured file rules. The host and none network probes used separate launches. They did not measure a live network transition or establish common defaults across platforms. [Public snapshot](https://github.com/finogeeks/finsafe/tree/75667ff) · [Activation evidence](../reference/execution-boundaries-2026-12-07.md#activation-evidence) · [Check the network switch on macOS or Linux](../protection/network-check-unix.md) · [Website and request rules](../protection/network-rules.md)

<a id="existing-work-has-four-different-lifetimes"></a>

## What may keep its old permissions?

| Object | What to check at handoff |
| --- | --- |
| Existing Host | Check the policy it selected at startup. After saving a new file, confirm that a process has started with the new rules. |
| Child of an old Host | Even with a new PID, check what it inherited. Existing records leave policy selection for these children open. |
| Established connection | No before-and-after comparison covered the same TCP, keep-alive, WebSocket or HTTP MCP connection. Inspector settings for subsequent requests cannot tell you whether an existing connection closed or became restricted. |
| Accepted remote job | Check job status and account permissions at the receiving service. Even after the local process stops or its network access narrows, you may still need to cancel the remote job, handle existing results or revoke credentials there. |

The Windows 0.11.87 local PII demo observed one held request released in D08. That trial did not test arbitrary parameter binding, replay protection, later revocation or stage transitions. For D03 and D09, delivery is `indeterminate` and conformance is `unresolved`. [December 7 request record](../reference/pii-delivery-2026-12-07.md#trials)

At handoff, record the artifacts and credentials to retain, the process to stop, the entry for the next launch and the person responsible for recovery. Check what remains and verify the actual operation. Review the service account and any separate approval to publish. [Stop, update and uninstall](../protection/lifecycle.md) · [Check that protection works](../protection/verify.md) · [Where Agent credentials live](agent-credential-custody.md) · [What a script approval covers](script-approval.md) · [Data flows](../architecture/README.md#data-flows) · [Enterprise pilot](../enterprise/README.md#pilot-plan)
