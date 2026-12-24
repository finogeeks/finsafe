---
pageType: article
---

<a id="which-operations-are-protected-after-installing-a-finshield-plugin"></a>

<a id="what-a-plugin-protects"></a>

# DSH and OpenCode plugin protection: files, child processes and MCP

[中文](../../zh-CN/blog/plugin-operation-coverage.md)

On Windows, the FinShield plugins for DeepSeek Harness (DSH) and OpenCode Desktop protect the execution Host, the backend process that runs Agent tools. File tools and children use the permissions of their actual executor; an existing browser or independent MCP service keeps its own permissions. Plugin defaults also leave host networking available, so checking file access and checking an upload require separate observations.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

For current setup, compare the plugin and Personal Edition entries in the [DSH overview](/en/agents/dsh.html) or [OpenCode overview](/en/agents/opencode.html). Each entry selects its own installation and policy. Use the [file verification guide](../protection/verify.md) with your own temporary files, checking the actual tool result and the file from outside the Agent.

<a id="the-execution-host-is-the-useful-starting-point"></a>

## Which process do the desktop plugins protect?

The two diagrams below show the design in the [public Windows plugin source and package snapshot](https://github.com/finogeeks/finsafe/tree/a8a9dc5aa66df8cbdf761d327339f9a6931480bc) for 0.11.87. The desktop window connects to the Host. A separate updater coordinates native installation and authorization outside AppContainer. Protecting the Host does not bring those components into its AppContainer. On macOS, Linux, or another Agent, check the integration for that entry.

### DSH Desktop on Windows

The [DSH plugin reference](/en/agents/dsh-plugin.html) describes the entry. The cited Windows snapshot requires Windows x64, DSH `>=0.2.1-rc.5 <0.3.0`, and Node `>=24.9.0`. The [desktop entry](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/dsh/windows/src/desktop.js) loads the DSH runtime and reads the current process token. The [activation code](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/dsh/windows/updater/common/activation.js) distinguishes a process already inside AppContainer from one that still needs permission preparation and a handoff to the protected Host.

```mermaid
flowchart LR
    U[DSH Desktop UI outside execution boundary] --> H[DSH execution Host / Node runtime]
    P[Plugin and ordinary updater] -. prepare / observe Host identity .-> H
    H --> F[Native file tool if executed in Host]
    H --> S[Shell / PowerShell]
    S --> C[Python / Node / build children]
    H --> M[Local stdio MCP if launched here]
    H -. service request .-> E[Existing browser / HTTP MCP outside boundary]
    H -. outbound request .-> N[Host network / external API]
```

The prepared FinShield policy applies to the Host and the children it covers. A native tool that opens a file inside the Host uses the Host's permissions directly. It does not have to start PowerShell. If a different process opens the file, check that process. The source shows how the integration selects a Host. To identify who actually ran a tool, check the operation itself. See [Locate the tools that actually execute](../agents/README.md#locate-the-tools-that-actually-execute).

### OpenCode Desktop on Windows

The cited Windows snapshot targets OpenCode Desktop/SDK 2.3.0. Current setup is in the [OpenCode plugin guide](/en/agents/opencode-plugin.html). A separate record for 2.3.2 covers exit after installation. The [Host code](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/opencode/windows/src/host.js) checks that the native Host PID matches the Host performing the work. A status query reads the native identity. If the query fails, the result omits the protection fields. The [desktop connection code](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/opencode/windows/src/desktop.js) can reuse a service, so a new window or chat may still connect to the original Host.

```mermaid
flowchart LR
    U[OpenCode Desktop Main / UI outside sandbox] --> H[Connected execution Host / backend runtime]
    P[Plugin / native handoff] -. retain Main and replace Host .-> H
    H --> F[Native file tool if executed in Host]
    H --> S[Shell]
    S --> C[Tool child processes]
    H --> M[Local stdio MCP if launched here]
    U -. independent connection .-> B[Existing browser outside sandbox]
    H -. RPC .-> E[HTTP MCP / daemon outside sandbox]
    H -. outbound request .-> N[Host network / external API]
```

FinShield protects the connected execution Host. Desktop Main remains an ordinary process. After a policy change, complete the preparation and reopening steps, then check the actual process and connection. A status indicator does not tell you when each existing child or connection picked up the rule. See [Change and apply settings](../protection/configuration.md#activation-scope).

<a id="follow-each-operation-to-its-actual-executor"></a>

## How can you trace a tool call?

| Operation | Where to find the executor | What needs a separate check |
| --- | --- | --- |
| Native read, search, or edit | Identify the process opening the file. It may be the Host. | To check a native editor, try an edit with that tool and inspect the file from the host. The records do not test every native tool individually. |
| Shell and children | Identify the shell and any Python, Node, or build processes it started. Check their identities and effective permissions. | After a child starts, check which files it actually reads or writes. When the task ends, check whether the child exits. |
| Local stdio MCP | Find the server process that was started and its children. | Discovery lists tools. Look for an actual call to judge the result. A server started outside the protected chain keeps its own permissions when the client connects. |
| HTTP MCP or build daemon | Identify the existing local or remote service and its identity. | The client may have permission to connect. The service's permissions determine which files and credentials it can use and what it can do remotely. |
| Browser tool | Distinguish a new, covered browser child from an existing browser controlled over a connection. | An existing browser stays in its original boundary. Check the permissions for its profile, downloads, and signed-in actions. |
| Model, tool HTTP, or UI request | Identify the component opening the connection and trace the route to its destination. | To establish Inspector coverage, check requests from the UI and independent services separately. |

For other integrations, see [Connect your Agent](../agents/README.md). The [tool coverage record](../reference/execution-boundaries-2026-12-07.md#tool-coverage) identifies both observations and gaps. The [Kilo plugin](../agents/kilo.md), Hermes Desktop launcher, and CLI wrappers each have their own version requirements. See [Compatibility](../agents/compatibility.md). Windows desktop records apply to the Windows entries they name.

<a id="a-file-boundary-and-a-request-boundary-can-differ"></a>

## If the tool can read a file, can it send the text?

The Candidates bundled with [DSH](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/dsh/windows/policy/candidate.yaml) and [OpenCode](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/opencode/windows/policy/candidate.yaml) specify `filesystem_coverage.root: read_write`, exceptions for named paths, and `network.mode: host`. The default writable scope extends beyond the workspace. The permissions actually in use depend on the selected installation's Effective configuration and authorization. See [Plugin defaults](../protection/defaults.md). Host networking leaves FinShield destination filtering, TLS inspection, and PII redaction off by default. For the controls on a particular request, see [Network, outbound data and PII](../protection/network-pii.md#request-checks).

```mermaid
flowchart LR
    F[File accessible to actual executor] --> T[Tool result / selected model text]
    T --> R{Actual request route}
    R --> H[Plugin host-network default]
    H --> X[External service with separate authorization]
    R -. separately configured inspectable route .-> I[Proxy / supported TLS / Inspector policy]
    I --> X
```

**Hypothetical example.** A covered tool reads `report-synthetic.txt` from a writable directory. A shell then sends the text in a POST to an allowed service. File restrictions could work as intended while host networking still permits the upload. If an external browser uploads the text, its own identity and request route apply. To determine whether the receiver got the original or redacted text, see [File permissions and content inspection](file-permissions-and-content-inspection.md), [PII detection and delivery](pii-detection-and-delivery.md), and [Website restrictions](website-restrictions-and-disclosure.md).

<a id="what-the-earlier-records-actually-establish"></a>

## Which tools did earlier records cover?

- The [AppContainer record](appcontainer-child-processes.md) covers 29 mechanism checks and six execution-entry flows on Windows 11 23H2 with FinShield 0.11.72. The AgentScope 2.0.12 and OpenCode 1.19.6 MCP entries initialized, discovered tools, and shut down the services. Neither entry called an MCP tool or completed a model task.
- The [Git Bash record](msys-git-bash-compatibility.md) identifies the compatible MSYS DLL and the different authorization conditions used with FinShield 0.11.72 on November 30. CodeBuddy 2.187.0 completed the specified model-driven Bash task. Other entries cover only the components they tested.
- In the [December 3 macOS record](../reference/macos-verification-2026-12-03.md#complete-agent-file-and-host-network-checks-through-run), Codex 0.152.0 completed the specified task with an explicit host-network `run` policy. The v0.11.85 archive contained executable 0.11.48. On Windows, Codex failed authentication before calling a tool. The public Linux x64 record contains no authenticated Agent task. Keep results from those entries separate from the two Windows desktop plugins.

[Choose the entry you use](../agents/README.md#select-a-platform-and-a-launch-route), then match each tool, browser, MCP call, or request to its executor, effective permissions, and observed result. For a task involving a shared repository or a per-command sandbox, see [Worktrees and the main repository](worktree-protection-boundaries.md) and [With a built-in sandbox](built-in-sandbox-boundaries.md).
