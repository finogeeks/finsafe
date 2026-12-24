---
pageType: capability
---

# Agent network isolation on Windows: WFP and proxy

<a id="windows-network-isolation-and-wfp"></a>

[中文](../../zh-CN/architecture/windows-network.md)

FinShield uses Windows Filtering Platform (WFP) rules to restrict connections from an Agent’s protected AppContainer identity. WFP handles connections; Inspector checks request text on a configured proxy path that supports its protocol. The DSH and OpenCode Windows plugins default to `host` and do not automatically enable destination limits or PII inspection. See [plugin defaults](../protection/defaults.md).

<a id="which-layer-wfp-controls"></a>

## How Windows decides whether to allow a connection

During preparation and authorization, FinShield sets network rules for the AppContainer's Package SID. Windows permits or denies connections according to the originating container identity and network path. A script inside the protected Host remains subject to its identity's rules whether it runs in Python or Node.js. See [Microsoft's WFP documentation](https://learn.microsoft.com/en-us/windows/win32/fwp/about-windows-filtering-platform).

Identify the process opening the connection. Rules apply to the protected Host and descendants using the same constrained identity. Check the ordinary desktop Main, updater and host-local services separately. If an Agent reads and sends a synthetic contact list, check file access, connectivity from the execution process and then the original or replacement text at the receiver.

<a id="how-network-modes-affect-connections"></a>

## How the effective network mode changes a request

| Mode or policy | What happens to connections |
| --- | --- |
| `host` | Uses host networking. FinShield does not use this mode to restrict outbound destinations or enable a proxy or PII inspection. Windows Firewall, other security products or the network can still reject connections. |
| `none` | Entries that support this mode deny outbound connections from the protected identity. Test the address families and protocols your task needs from the actual execution process. |
| `proxy` in Windows effective configuration | Routes governed requests through a local proxy and uses network rules to restrict direct remote connections. Proxy destination rules apply only to traffic that uses it. |
| Generic CLI allowlist policy | The sandbox network boundary and proxy for that version enforce destinations. Older generic policies and Windows Candidate configurations use different field formats. Check local help and examples for your version. |

Change modes with your entry's supported configuration and authorization workflow. Completed preparation confirms that the selected authorization flow finished. Check the actual request to see whether the connection succeeds. Keep the original preparation or connection error. Deleting Windows filters, changing the identity, disabling protection or expanding destinations can hide its cause.

<a id="how-wfp-the-proxy-and-inspector-work-together"></a>

## What the proxy and Inspector handle

Windows first checks the connection from the protected process. Depending on the effective mode, an allowed connection can reach a destination directly or through a local service or Inspector.

```mermaid
flowchart LR
    A[Protected execution process] --> B[Windows network access checks]
    B -->|Denied| C[Connection error]
    B -->|Permitted local path| D[Local service or Inspector]
    D --> E[Destination service]
    B -->|Permitted direct path such as host| E
```

The proxy handles supported connections and destination rules. WFP does not decrypt HTTPS. For Inspector to check the body, the client must trust the inspection certificate, TLS and content inspection must be enabled, and the request must use a supported format. See [Inspector](inspector.md) and [network access and PII](../protection/network-pii.md).

Windows effective proxy configuration permits TCP and UDP loopback so the proxy and local applications can communicate. Actual loopback access also depends on the version, authorization result and Windows Firewall. A local service may act with its own permissions or open a separate remote connection. Even if the protected process cannot connect directly, check which connections the intermediary opens.

<a id="how-to-verify-network-restrictions"></a>

## How to check destinations and forwarding

Use synthetic content and a receiver you control. Record FinShield, test-client and Windows versions, execution entry and effective mode. For an Agent, also identify the Agent and the path that actually sends the request.

| Path | What to check |
| --- | --- |
| Allowed or denied remote destination | For an allowed request, compare the client result with the receiver record. For a denied request, keep the original connection or proxy error and confirm the receiver saw no request. Distinguish the denial from a service failure. |
| Selected proxy | Check whether the actual request used that proxy. A client may ignore its proxy environment variable. |
| Local service | Test required loopback communication and check for separate remote connections from the intermediary. |
| Content inspection | Compare ordinary and synthetic sensitive text. Inspect the received payload, or confirm the receiver got no request when blocking was expected. |

<a id="what-an-integration-should-retain"></a>

## What to record for an integration

Record the execution process, effective mode, authorization result, business destinations, proxy and certificate requirements. Distinguish a Windows connection restriction from a proxy denial or TLS failure. See [configuration](../protection/configuration.md), [Agent compatibility](../agents/compatibility.md) and [Windows system protection](../protection/windows-security.md).

> **Limits**
>
> A denied IPv4 TCP request covers that path. Test IPv6, UDP or other clients separately when your task needs them. Connectivity from an ordinary host process does not tell you what happened to the container's connection. See the [platform records](../reference/platform-records.md) for tested configurations.
