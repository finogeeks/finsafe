---
pageType: capability
aside: false
pageClass: fs-architecture-page
---

# Agent sandbox architecture: FinShield security mechanisms

<a id="security-mechanisms-and-architecture"></a>

FinShield enforces local process permissions through operating-system mechanisms. Its Agent sandbox architecture separates protected execution, network controls and request inspection. The diagrams cover Windows x64 (0.11.87) and the macOS arm64 and Linux x86_64 CLI (0.11.48), showing which processes, data and services remain outside each boundary.

[中文](../../zh-CN/architecture/README.md) · [Documentation](../README.md)

## Interactive product architecture {#interactive-architecture}

The diagram shows the execution boundary, file checks and network paths together. Moving dots show request direction. Select a component to open its guide, or enlarge the diagram for a closer view.

<ProductArchitecture />

## Enforcement on each platform

| Platform | Mechanism | What it enforces | Needs |
| --- | --- | --- | --- |
| Windows | [AppContainer](../protection/windows-security.md) | Restricts access to files, registry keys and other processes | AppContainer token and access rules on the target object |
| Windows | [Job object and UI restrictions](windows-job-ui.md) | Restricts clipboard and window access, and supports memory and process limits | Job membership, enabled UI restrictions and configured resource limits |
| Windows | [WFP and proxy](windows-network.md) | WFP restricts direct connections. The proxy checks destinations. | Authorized AppContainer rules and proxy mode. Plugins default to host networking. |
| macOS | [Seatbelt](../overview/linux-macos.md) | Restricts file, process and network operations | System `sandbox-exec` and a selected policy |
| Linux | [bubblewrap and namespaces](../overview/linux-macos.md) | Isolates filesystem mounts and, in `network: none`, the network | Working bubblewrap, permitted namespaces and matching helper programs |
| Linux | [Landlock](../overview/linux-macos.md) | Blocks reads of files outside the policy’s allowed paths | Kernel Landlock support and the matching Landlock shim |
| Linux | [seccomp](../overview/linux-macos.html) | Filters selected system calls | Kernel support for seccomp filtering |
| Linux | [cgroup v2](../protection/resource-limits.md) | Limits memory, task count and CPU time | Configured quotas and delegation of the corresponding cgroup v2 controllers |

## Execution boundary {#execution-boundaries}

The diagram shows the Windows plugin model for DSH and OpenCode.

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 15, 'rankSpacing': 40, 'padding': 8, 'wrappingWidth': 110}}}%%
flowchart TD
    UI[Desktop UI / Main] -->|Task| H
    subgraph P[Protected execution]
        H[Execution Host] --> T[Local tools]
        T --> C[Descendants]
        H --> LM[Local MCP]
    end
    T -->|Resources| OS[OS policy]
    C --> OS
    LM --> OS
    H -->|IPC or request| EXT[External MCP / browser]
    EXT -->|Own identity and permissions| S[External services]
    H --> N[Network path]
    C --> N
    LM --> N
    N -->|Default: host| S
    N -.->|Configured| I[Proxy / Inspector]
    I --> S
    S --> AUTH[Service authorization]
```

The box contains the protected execution Host and the tools, descendants and local MCP servers running inside its sandbox. An MCP server, browser or remote tool that was already running keeps its own permissions. The desktop Main process and updater run outside the box.

On macOS and Linux, the terminal starts the command through `finsafe run` with the selected policy.

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 15, 'rankSpacing': 40, 'padding': 8, 'wrappingWidth': 110}}}%%
flowchart TD
    T[Terminal] --> R[finsafe run]
    R --> C[Sandboxed command]
    C --> P[Child processes]
    R -->|Applies| OS[Operating-system policy]
    OS -->|Constrains| C
    OS -->|Selects network mode| N[Network path]
    C --> N
    P --> N
```

| Boundary | Who checks it |
| --- | --- |
| UI to execution Host | The plugin reports the [Host’s protection status](../protection/defaults.md). An allowed or denied tool operation shows which permissions apply. |
| Host, tools and descendants to local resources | The operating system checks access against the [active policy](../protection/configuration.md). |
| Process to network | The selected network mode governs connections. The Windows plugins use [host networking](windows-network.md) by default. |
| Request to content inspection | [Inspector](inspector.md) routes supported request text to the selected detector. HTTPS inspection also needs certificate trust. |
| Independent tool or remote API | The tool uses its own permissions. The [remote service](../protection/network-pii.md#credentials-and-service-side-authorization) authorizes actions for the authenticated account. |

## Data, credentials and records {#data-flows}

Content inspection is optional and the default Windows DSH and OpenCode plugin configurations leave it off.

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 15, 'rankSpacing': 40, 'padding': 8, 'wrappingWidth': 110}}}%%
flowchart TD
    U[User input] --> A[Agent context]
    F[Files] -->|Allowed reads| T[Tool results]
    X[MCP / browser results] --> T
    T --> A
    A --> Q[Model request]
    K[Credentials / tokens] -->|If available to client| Q
    Q -->|Uninspected route| M[Model / external service]
    Q -.->|Configured inspection route| I[Inspector / detector]
    I -->|Allowed content| M
    M --> R[Response]
    R --> A
    A -->|Persist| ST[Session / workspace]
    I -.->|When retention enabled| L[Content records]
    T -.->|Enabled sources| D[Diagnostics]
```

| Data or state | Who checks it and where the check stops |
| --- | --- |
| Typed input | The application receives what the user types. File rules govern reads from disk, while outbound inspection checks selected text on a routed request. |
| File content and tool results | The operating system checks the tool’s file reads. Once the tool returns the text, outbound rules govern sending it. |
| Model request | Network controls check the destination. On the inspection route, the detector checks selected text from the current input. |
| Model response | The provider returns the response to the application. Outbound inspection ends at the request, and subsequent tool actions have their own permission checks. |
| Credentials and authenticated sessions | File rules govern reads from credential paths. The remote service decides what an existing token or session can do. |
| Agent session and workspace | The application saves session data where file rules permit writing. Workspace cleanup and token revocation are separate from [stopping execution](../protection/lifecycle.md). |
| Logs and retained content | Enabled sources determine which events appear in [diagnostics](../protection/records.md). With retention enabled, Inspector can keep original text even after redacting the outgoing request. |

For these entries, FinShield can restrict reads of a [credential file](../protection/network-pii.md#credentials-and-service-side-authorization), but there is no documented setup for substituting or injecting the credential.

> **Limits**
>
> - On macOS, `run` enforced a timeout, but the memory and process limits let the workloads exceed their settings. Verify any required memory or process cap with a bounded workload. [macOS record](../reference/macos-verification-2026-12-03.md)
> - Without Landlock, the public Linux x64 CLI could read an undeclared credential file. Check Landlock support and test an undeclared path before relying on read restrictions. [Linux file checks](../reference/linux-verification-2026-12-03.md)
> - The public Linux x64 record covers CLI checks in Docker and contains no complete Agent task. Verify the full task with your Agent on the intended host. [Linux Agent record](../reference/linux-verification-2026-12-03.md)

## Read more

| Topic | Platform | Page |
| --- | --- | --- |
| Network connections | Windows | [Windows network isolation and WFP](windows-network.md) |
| Desktop interaction | Windows | [Job UI restrictions](windows-job-ui.md) |
| Content inspection | Windows | [Inspector request processing](inspector.md) |
| System access | Windows | [System and desktop protection](../protection/windows-security.md) |
| Outbound requests | All | [Network access and PII](../protection/network-pii.md) |
| Integration routes | All | [Development and integration](../development/README.md) |
| CLI settings | Windows | [Advanced configuration and CLI reference](../reference/cli-configuration.md) |
| DSH desktop plugin | Windows | [DSH architecture](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/DESIGN.md) |
| OpenCode desktop plugin | Windows | [OpenCode architecture](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/DESIGN.md) |
| Platform diagrams | Windows | [Windows overview](../overview/windows.html) |
| Platform diagrams | macOS and Linux | [Linux and macOS overview](../overview/linux-macos.html) |
| Product diagrams | All | [FinShield overview](../overview/finshield.html) |
| Historical evaluations | Windows | [Mechanisms and evaluation archive](https://github.com/finogeeks/finsafe/blob/f7f9c4194cf0188d8b9e9990551a04f124a62ee1/docs/en/reference/whitepaper.md) |
| PII extension protocol | Windows | [Plugin protocol](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md) |
| PII extension testing | Windows | [Plugin integration](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/integration.md) |
