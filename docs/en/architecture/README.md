# Security mechanisms and architecture

[中文](../../zh-CN/architecture/README.md) · [Documentation](../README.md)

Start with a concrete security question, then return to configuration and task guides. A mechanism, a released interface and one observed test result each have their own scope. Check your platform, release and integration route.

## Trace the execution boundary {#execution-boundaries}

The UI that accepts a task, the Host that executes it, and the service that authorizes a remote action can be different processes and identities. The following is a boundary map for the documented Windows DSH/OpenCode plugin model, not a new SDK contract or a test of every arrow. Public plugin designs linked below establish the Host/Main separation; [plugin defaults](../protection/defaults.md) and [compatibility records](../agents/compatibility.md) establish the version and configuration limits.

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

The box denotes execution admitted through the selected protection route. Check that the actual tool and descendants retain that boundary; a process name or parent PID alone is not acceptance evidence. A local MCP server belongs inside only when it is launched and verified there. An already running MCP service, external browser or remote tool keeps its own permissions. A protected client can still ask such a service to act; the client boundary does not confine the service. An updater or Desktop Main outside the box is not covered by the Host's protected status.

| Boundary | Responsible checker and evidence to inspect |
| --- | --- |
| UI to execution Host | Integration launch and protection status, then an actual allowed/denied tool operation. Agent tool confirmation is separate from FinShield/OS authorization. |
| Host, tools and descendants to local resources | OS enforcement under the effective file/system/resource policy. Inspect [activation](../protection/configuration.md), [file rules](../protection/file-access.md) and [Windows desktop limits](../protection/windows-security.md). Writable targets remain writable. |
| Process to network | The selected network mode and applicable platform controls. The Windows plugin default is host networking; the optional [WFP/proxy path](windows-network.md) needs separate configuration and traffic verification. |
| Request to content inspection | [Inspector](inspector.md), supported TLS/protocol parsing and the selected detector. Only requests that actually traverse this path receive its checks. |
| Independent tool or remote API | Its operator and service authorization. Check the service identity, token permissions and action result separately from local protection. |

For macOS CLI, replace the Windows execution mechanism with the selected Seatbelt launch; for Linux CLI, use the available bubblewrap/namespaces and host-dependent Landlock/seccomp/cgroup controls. The diagram does not imply identical child, UI, network or recording behavior. The [platform records](../protection/README.md#compare-protection-by-platform) retain macOS executable 0.11.48 results and public Linux x64 0.11.48 Docker results, including missing Landlock and incomplete Agent acceptance. Managed/SaaS boundaries require their delivered deployment contract.

## Trace data, credentials and retained state {#data-flows}

This map describes possible data movement, not an always-on inspection pipeline. The optional Inspector branch requires the supported entry and settings in [network and PII](../protection/network-pii.md). The default host-network plugins do not take that branch.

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

| Data or state | Who checks it, and where the boundary ends |
| --- | --- |
| Typed input | The application receives it directly. File-deny rules do not sanitize it; selected current text may be inspected only on a covered outbound model request. |
| File content and tool results | OS file rules decide local reads. Once readable content enters a tool result or context, outbound policy must address sending it. Independent MCP/browser content does not inherit the client's file policy. |
| Model request | Network controls decide reachable destinations; Inspector and its selected detector check supported current text. Earlier history, images, opaque blocks and arbitrary uploads are not universally covered by the [text protocol](../protection/network-pii.md#what-pii-inspection-covers). |
| Model response | The provider returns content to the client and context. The outbound PII workflow does not establish universal response sanitization or prompt-injection prevention. Subsequent tool operations still need their own boundary. |
| Credentials and authenticated sessions | File policy can deny a credential path. It does not remove secrets already passed in environment variables, input, context or a service session. The remote service checks token/account permissions. No general credential-injection setup is established for these local entries. |
| Agent session and workspace | The Agent/application owns persistence; permitted file writes remain possible. [Stopping execution](../protection/lifecycle.md) does not delete all files or revoke third-party sessions/tokens. |
| Logs and retained content | Enabled sources determine what is recorded. Inspector retention can keep original text even after outbound redaction; operators must control record access and retention. CLI diagnostics are not complete conversation records. See [records and evidence limits](../protection/records.md). |

Credential injection outside the workload, identity-aware request decisions and dynamic outbound policy are useful [reference designs](https://blog.cloudflare.com/sandbox-auth/). They are not proof of a delivered FinShield credential broker, tenant isolation or method/path permission interface. To verify a real flow, record the emitting process, entry/version, effective settings, selected route and receiver result using synthetic data; retain missing coverage as unverified.

## Security mechanisms

| Topic | Question it answers |
| --- | --- |
| [Windows network isolation and WFP](windows-network.md) | Whose connections are restricted, how do WFP and the proxy differ, and how can you verify them? |
| [Windows desktop interaction and Job UI](windows-job-ui.md) | Which interactions are restricted, what do compatibility choices change, and how do you inspect effective values? |
| [Inspector network and content inspection](inspector.md) | Which requests are inspected, how are certificates and original text handled, and what happens on failure? |

For user-visible effects, see [Windows system and desktop protection](../protection/windows-security.md) and [network access and PII](../protection/network-pii.md). For operations, see [development and integration](../development/README.md) and [advanced configuration and CLI reference](../reference/cli-configuration.md).

## Plugin architecture

These designs come from public integration packages and retain their documented version and acceptance limits. They explain existing plugins; they do not establish a complete general-purpose host SDK contract.

- [DSH plugin architecture](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/DESIGN.md)
- [OpenCode plugin architecture](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/DESIGN.md)

## Product diagrams and platform boundaries

- [Windows](../overview/windows.html)
- [Linux / macOS](../overview/linux-macos.html)
- [FinShield](../overview/finshield.html)
- [mechanisms and evaluation archive](../reference/whitepaper.md)

## Plugin protocol and integration

- [PII protocol](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md)
- [PII integration](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/integration.md)
