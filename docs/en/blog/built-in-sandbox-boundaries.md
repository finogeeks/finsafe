# What protection may still be needed with an Agent built-in sandbox?

[中文](../../zh-CN/blog/built-in-sandbox-boundaries.md) · [Technical blog](README.md)

**Additional protection is useful when a task uses files, credentials, processes, desktop controls or services outside the built-in sandbox's actual boundary.** First identify what the chosen Agent already confines. Then address a specific uncovered operation; adding a second product does not establish complete coverage or compatible nesting.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

## A concrete case: Claude Code's local Shell sandbox

This article selects **local Claude Code CLI**, not Claude Desktop or hosted cloud sessions. Sources are the official documentation reviewed on December 7, 2026 and the public [changelog snapshot beginning with 2.1.337](https://github.com/anthropics/claude-code/blob/2bc9f90a9b120b87be901fc32c371b59728655ce/CHANGELOG.md). The documentation is rolling and does not bind every described setting to that release. It is a documented-behavior comparison, not installed **2.1.337** acceptance. In particular, it does not retroactively describe the built-in settings used in the older FinShield Claude **2.1.314** Arena or **2.1.212** macOS records.

The official [sandbox guide](https://code.claude.com/docs/en/sandboxing) confines Shell commands and their children; built-in file/web tools, local MCP servers and hooks run outside that Shell boundary. It lists macOS, Linux and WSL2 support, while native Windows commands run unsandboxed. The following diagrams are **conceptual documented routes**, not observed executions.

### macOS local CLI

```mermaid
flowchart LR
    A[Claude Code CLI outside Shell boundary] --> S[Shell command under Seatbelt]
    S --> C[Covered command children]
    S --> P[Sandbox network proxy]
    A --> F[Native file / web tools outside Shell boundary]
    A --> M[Local MCP / hooks outside Shell boundary]
    M -. external request .-> E[Browser / remote service with own permissions]
```

### Linux and WSL2 local CLI

```mermaid
flowchart LR
    A[Claude Code CLI outside Shell boundary] --> S[Shell command under bubblewrap]
    S --> C[Covered command children]
    S --> N[Separate network namespace]
    N --> P[Host proxy over local socket]
    A --> F[Native file / web tools outside Shell boundary]
    A --> M[MCP / hooks / external services separately authorized]
```

### Native Windows local CLI

```mermaid
flowchart LR
    A[Claude Code CLI on native Windows] --> S[Commands without built-in Shell confinement]
    A --> F[File tools / MCP]
    S --> C[Child processes]
    F -. request .-> E[External service]
```

The OS primitives are Seatbelt via `sandbox-exec` on macOS and bubblewrap/network namespaces on Linux/WSL2. Linux/WSL2 need `bubblewrap` and `socat`; WSL2 is not the native Windows process route. The public standalone [sandbox-runtime 0.0.83 source](https://github.com/anthropics/sandbox-runtime/tree/0bbebed0aa9a8e628dc4df8bc30293550a1988eb) separately describes a Windows local-account/restricted-token/WFP implementation. That component mechanism does not establish its delivery in Claude Code's built-in entry.

## Enabled, permitted and confined are different states

The official [settings reference](https://code.claude.com/docs/en/settings-reference#sandbox-enabled) lists `sandbox.enabled: false` by default. `/sandbox` or `sandbox.enabled: true` enables it on an available platform. `failIfUnavailable` defaults to `false`; requesting sandboxing does not by itself require startup to fail when unavailable. `allowUnsandboxedCommands` defaults to `true`, allowing an unsandboxed retry through the permission flow. Setting it to `false` removes that retry path; `excludedCommands` still requires separate review. These are documented settings, not settings observed on a user's machine.

[Settings scope and precedence](https://code.claude.com/docs/en/settings) matter because a managed value can govern a session instead of a project value. Approval mode controls prompts; it is not the OS mechanism. The official [environment comparison](https://code.claude.com/docs/en/sandbox-environments) distinguishes a per-command boundary from enclosing the whole Claude process in a runtime, container or VM. The latter can also constrain its file tools, launched MCP servers and hooks; already running external services keep their own authority.

For an enabled Shell sandbox, the guide documents broad default reads, writes to the working directory, per-user temporary directory and added directories subject to protected-path exceptions, plus proxy-mediated domain access. Allowed domains start empty; treatment of other hosts depends on permission mode. Environment variables are inherited. The current [credential settings](https://code.claude.com/docs/en/settings-reference#sandbox-credentials-files) support explicit file/environment deny and mask rules. Thus “built-in sandboxes cannot protect credentials” would be inaccurate. Configured Shell rules still do not establish coverage of an outside file tool or receiving account.

## Choose the missing control from the task

| Task boundary | Question after enabling the built-in sandbox | Specific additional protection and evidence limit |
| --- | --- | --- |
| Files and Git state | Can a native file tool, hook or MCP write somewhere the Shell cannot? Can it change common Git metadata? | A boundary around the actual I/O process can matter. FinShield Windows plugins target the execution Host, but their default writable baseline is broad. [Cross-worktree isolation remains unverified](worktree-protection-boundaries.md) |
| Network and content | Which component sends the request? Is the allowed destination also allowed to receive this text? | A supported content-inspection path can answer a different question from domain access. FinShield's [plugin host-network default](plugin-operation-coverage.md) does not enable it; current real-Agent HTTPS/PII gaps remain in the [PII article](pii-detection-and-delivery.md) |
| Credentials | Is a secret readable in files/environment, masked for a request, or available to an external tool? | Use the selected Agent's supported credential controls and a narrowly authorized service identity. The FinShield public material supplies no general credential-broker acceptance; PII edits are not credential injection |
| Processes and resources | Must the workload stay within a memory/process/runtime bound? What happens to children on exit? | [FinShield resource evidence](../protection/resource-limits.md) includes Windows 0.11.84 Job memory/process limits and timeout, but inactive CPU rate control. macOS 0.11.48 exceeded configured memory/process values; Linux results depend on the recorded Docker/cgroup host. No universal quota or nesting result follows |
| Desktop and devices | Does the task control the real browser, screen, clipboard or another application? | Local Shell isolation cannot establish the permissions of an existing desktop application. Windows [AppContainer and Job/UI controls](../protection/windows-security.md) address named operations on covered processes; historical effects do not establish every camera, input or UI path |
| External services | Can a permitted browser, MCP, daemon or API use another identity to act elsewhere? | Configure service-side accounts, resources and authorization. Local process confinement does not revoke remote permissions or contain an independently running server |

**Hypothetical example:** a task edits a synthetic report and publishes it through an HTTP MCP service. The Shell sandbox can confine a script generating the report, while the native editor and remote publisher follow separate boundaries. A process boundary covering the editor could restrict local writes. The publisher still needs an identity scoped to the intended destination, and any sensitive text needs an evidenced request policy. This is a task analysis, not a tested layered configuration.

The existing [file and content article](file-permissions-and-content-inspection.md) follows the same data across local permissions and the model request; [website restrictions](website-restrictions-and-disclosure.md) distinguish destination access from receiving-service authority.

## Existing FinShield records do not prove combined protection

The [#127 boundary review](../reference/execution-boundaries-2026-12-07.md) inventories evidence without new trials. The [AppContainer](appcontainer-child-processes.md) and [Git Bash](msys-git-bash-compatibility.md) articles preserve FinShield **0.11.72**, component versus complete-task differences, and their original authorization/runtime conditions. They do not test today's Claude built-in configuration together with FinShield.

The [macOS record](../reference/macos-verification-2026-12-03.md) contains a complete **Codex 0.152.0** task through FinShield **0.11.48** host-network `run`, with Codex approval/sandbox bypass disclosed. It does not establish nesting of two active sandboxes. Claude **2.1.212** printed its version but failed login. The [Windows](../reference/windows-verification-2026-12-03.md) protected Codex task failed authentication before tool work; the [public Linux x64](../reference/linux-verification-2026-12-03.md) conditions had no Landlock and no authenticated Agent task. Those failures remain visible when judging extra protection.

The [Kudelski article referenced by #130](https://kudelskisecurity.com/research/sandboxing-coding-agents) contributes evaluation dimensions, not a FinShield ranking. Its authors explicitly exclude escape testing/security-audit conclusions; its general built-in-feature summary must not replace current Agent-specific documentation. The [Sorami OpenShell study](https://sorami.com.au/research/nvidia-openshell-agent-sandbox-test/) keeps controls and deviations attributable to OpenShell **0.1.2**. [Cloudflare's Sandbox auth design](https://blog.cloudflare.com/sandbox-auth/) separates the workload, credential supplier and receiving service. None establishes a delivered FinShield credential interface or current combined-Agent acceptance.

Select controls for the actual task and executor using the [canonical integration guide](../agents/README.md) and [compatibility matrix](../agents/compatibility.md). Extra protection has value where its documented mechanism and scoped evidence address an uncovered operation. Compatibility, effective defaults and a complete Agent result remain separate questions; there is no universal ranking or substitution guarantee.
