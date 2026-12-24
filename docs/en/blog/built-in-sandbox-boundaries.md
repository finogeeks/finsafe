---
pageType: article
---

<a id="what-protection-may-still-be-needed-with-an-agent-built-in-sandbox"></a>

<a id="with-a-built-in-sandbox"></a>

<a id="claude-code-sandbox-limitations-file-tools-mcp-and-external-services"></a>

# What does the Claude Code sandbox protect?

[中文](../../zh-CN/blog/built-in-sandbox-boundaries.md)

Claude Code's built-in shell sandbox limits commands and their child processes. File tools, local MCP servers and hooks run outside that shell boundary. To decide whether your task needs an outer FinShield sandbox, identify which process performs each operation and check the controls available for that entry.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

<a id="a-concrete-case-claude-codes-local-shell-sandbox"></a>

## What does the local Claude Code CLI put in its sandbox?

This comparison covers the local CLI described in the official documentation reviewed on December 7, 2026. Claude Desktop and hosted cloud sessions have different entry points. The [public changelog snapshot](https://github.com/anthropics/claude-code/blob/2bc9f90a9b120b87be901fc32c371b59728655ce/CHANGELOG.md) started at 2.1.337. The documentation changes over time and does not tie every setting to that version. The records contain no installed 2.1.337 acceptance test. The earlier FinShield Arena record for Claude 2.1.314 and the macOS record for 2.1.212 each have their own version conditions.

According to the [Claude Code sandbox guide](https://code.claude.com/docs/en/sandboxing), the built-in sandbox confines shell commands and their child processes. Claude's native file and web tools, local MCP servers, and hooks run outside that shell boundary. The diagrams show the documented routes for each platform.

### macOS local CLI

On macOS, `sandbox-exec` applies Seatbelt. The command and its children run inside the shell boundary, and the sandbox proxy handles network access.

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

Linux and WSL2 require `bubblewrap` and `socat`. Shell commands run under bubblewrap with a separate network namespace. A local socket connects to the host proxy.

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

Native Windows commands run outside this built-in shell sandbox. WSL2 commands use the Linux route above. The separate [sandbox-runtime 0.0.83 source](https://github.com/anthropics/sandbox-runtime/tree/0bbebed0aa9a8e628dc4df8bc30293550a1988eb) describes a Windows implementation using a local account, a restricted token, and WFP. That component's source does not show that the local Claude Code entry delivers those controls.

```mermaid
flowchart LR
    A[Claude Code CLI on native Windows] --> S[Commands without built-in Shell confinement]
    A --> F[File tools / MCP]
    S --> C[Child processes]
    F -. request .-> E[External service]
```

<a id="enabled-permitted-and-confined-are-different-states"></a>

## Which settings affect a shell call?

| Setting to check | Documented behavior |
| --- | --- |
| Whether the sandbox is enabled | The [settings reference](https://code.claude.com/docs/en/settings-reference#sandbox-enabled) gives the default as `sandbox.enabled: false`. On a supported platform, use `/sandbox` or `sandbox.enabled: true` to enable it. With the default `failIfUnavailable: false`, the CLI can continue starting if the sandbox is unavailable. |
| Which commands are confined | By default, `allowUnsandboxedCommands` is `true`, so the permission flow can handle requests to retry outside the sandbox. Setting it to `false` removes that retry path. Check `excludedCommands` separately. Approval mode controls prompting. The OS enforces isolation. |
| Which settings take effect | A managed value can take precedence over a project setting. To check the actual session, see [Settings scope and precedence](https://code.claude.com/docs/en/settings). A file in the repository is only one source. |
| Files and networking | With the sandbox enabled, default read access is broad. Writable locations include the working directory, the per-user temporary directory, and added directories, subject to protected-path exceptions. The proxy handles access by domain. The allowed-domain list starts empty. The permission mode determines what happens with other hosts. |
| Credentials | Environment variables are inherited by default. The [credential settings](https://code.claude.com/docs/en/settings-reference#sandbox-credentials-files) support explicit deny or mask rules for files and environment variables. Check permissions separately for an external file tool or the receiving service account. |

A per-command sandbox and a runtime, container, or VM enclosing the entire Claude process cover different operations. The latter can also confine file tools, MCP servers it starts, and hooks. An already running external service keeps its own identity and permissions. See the official [sandbox environment comparison](https://code.claude.com/docs/en/sandbox-environments).

<a id="choose-the-missing-control-from-the-task"></a>

## Which control does this task still need?

**Hypothetical example.** A task edits a synthetic report and publishes it through an HTTP MCP service. The shell sandbox can confine the script that generates the report. For the native editor, check who has local write access. The remote publisher needs an identity scoped to the intended destination. If the report contains sensitive text, also check the policy on the actual request.

| Part of the task | Control to check |
| --- | --- |
| Files and Git | Check which files the native editor, hook, or MCP server can write, including shared Git metadata. FinShield's Windows plugins cover the execution Host, but their default writable scope is broad. Direct evidence of [cross-worktree isolation](worktree-protection-boundaries.md) is still missing. |
| Network and content | Identify the sender and whether an allowed domain may receive that text. A supported content inspection path needs separate configuration. The [plugin's host-network default](plugin-operation-coverage.md) leaves inspection off. The [PII delivery article](pii-detection-and-delivery.md) describes gaps for real Agent HTTPS and PII handling. For request checks, see [Sensitive text (PII)](../protection/pii.md). |
| Credentials | Check separately whether a secret is readable in a file or environment variable, masked on a request, or accessible to an external tool. Use the Agent's supported credential controls and restrict the service identity. FinShield's public records contain no general credential-broker acceptance test. Editing PII text and injecting credentials are different operations. |
| Processes and resources | Check memory, process count, runtime, and children after exit. In the [resource records](../protection/resource-limits.md), Windows 0.11.84 enforced Job memory, process-count, and timeout limits. Its tested entry did not enforce the CPU quota. macOS 0.11.48 exceeded the configured memory and process-count values. The Linux results depend on the recorded Docker and cgroup conditions. Check the particular platform and entry. |
| Desktop and devices | An existing browser, screen, clipboard, or another application may be outside the shell boundary. Windows [AppContainer and Job/UI controls](../protection/windows-security.md) address specific operations by covered processes. Camera, input, and other UI paths need their own checks. |
| External services | A permitted browser, MCP server, daemon, or API may act through another account. Restrict the account, resources, and authorization on the service. Local process isolation does not revoke remote permissions or confine an independent service. |

To follow the same text from a local file into a model request, see [File permissions and content inspection](file-permissions-and-content-inspection.md). For what the recipient can do with the data, see [Website restrictions](website-restrictions-and-disclosure.md).

<a id="existing-finshield-records-do-not-prove-combined-protection"></a>

## What evidence would show two sandboxes working together?

The [execution boundary record](../reference/execution-boundaries-2026-12-07.md) inventories the available evidence. The [AppContainer](appcontainer-child-processes.md) and [Git Bash](msys-git-bash-compatibility.md) articles cover individual components or complete tasks under their particular runtimes and authorization conditions on FinShield 0.11.72. They contain no result for this Claude configuration running with FinShield.

In the [macOS record](../reference/macos-verification-2026-12-03.md), Codex 0.152.0 completed the specified task using FinShield 0.11.48 host-network `run`. That trial bypassed Codex's own approval and sandbox, so only the outer sandbox was in scope. Claude 2.1.212 printed its version but failed login. The [protected Windows Codex task](../reference/windows-verification-2026-12-03.md) failed authentication before tool work. The [public Linux x64 record](../reference/linux-verification-2026-12-03.md) had no Landlock and no authenticated Agent task result.

The [Kudelski article](https://kudelskisecurity.com/research/sandboxing-coding-agents) describes dimensions to evaluate. Its authors explicitly exclude escape testing and security-audit conclusions. It offers no FinShield ranking. Use the Agent's own documentation for its specific capabilities. The [Sorami study](https://sorami.com.au/research/nvidia-openshell-agent-sandbox-test/) traces controls and deviations to OpenShell 0.1.2. [Cloudflare's design](https://blog.cloudflare.com/sandbox-auth/) distinguishes the workload, credential supplier, and receiving service. These sources help identify checks. FinShield's credential interfaces and a two-sandbox combination still need their own delivery and runtime evidence.

For Windows native CLI, the [Claude Code Personal Edition guide](../agents/claude.md) explains the FinShield process entry. Use [Compatibility](../agents/compatibility.md) to select another platform or form. With your own temporary files, compare an allowed write, a read-only edit and a denied read using the [verification guide](../protection/verify.md). Check the actual tool process and receiver where relevant; the cited records contain no combined trial of this Claude shell configuration and FinShield.
