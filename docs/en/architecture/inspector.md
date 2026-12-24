---
pageType: capability
---

<a id="inspector-how-network-requests-reach-content-inspection"></a>

# Agent content inspection: FinShield Inspector

<a id="inspector"></a>

[中文](../../zh-CN/architecture/inspector.md)

FinShield Inspector checks selected current-input text in supported Agent model requests sent through its proxy, then applies the configured warning, blocking, approval or rewrite policy. The DSH and OpenCode Windows plugins default to `host` networking. To inspect request bodies, configure the proxy, content policy and HTTPS trust for the entry that sends the request.

<a id="try-the-content-path-locally"></a>

## Try inspection with a local mock model

Windows v0.11.85 and later builds that include the demo support `finsafe demo inspector`. Send an ordinary message and a synthetic resident ID from the bilingual demo page to compare Warn, Ask and Block with a local mock receiver. It uses the existing Inspector path without an Agent, API key, YAML or certificate installation. Installed policy stays in place. Check real Agent traffic and HTTPS decryption at your own entry. See the [walkthrough](../getting-started/demos.md#catch-sensitive-text-before-it-is-sent).

<a id="what-conditions-must-a-request-meet"></a>

## How a request reaches Inspector

File rules determine whether the Agent can read the text. Windows WFP rules restrict connections. The proxy applies destination rules to the requests it handles. A request to a reachable model enters text inspection only if it passes through Inspector using a supported protocol and format. Check direct-connection restrictions and proxy receipt separately.

```mermaid
flowchart LR
    A[Routed application request] --> B[Inspector proxy and protocol processing]
    B --> C[Configured destination and content policy]
    C -->|Allow or allow after valid edits| D[Upstream service]
    C -->|Policy denial or error that stops the request| E[Return result to application]
```

<a id="why-does-https-inspection-involve-certificates"></a>

## Who does the HTTPS client trust?

In a supported configuration, `mode: proxy` routes requests through the proxy and `tls_terminate: true` enables TLS termination. The client establishes TLS with Inspector and trusts its inspection certificate. Inspector connects to the upstream service and validates its certificate. Before installing the certificate, confirm the inspection scope, who can access Inspector and its records, and how to remove the certificate. For connection errors, follow the product's trust procedure and keep client certificate validation enabled.

PII detection needs its own configuration after you enable `tls_terminate`. The public example uses a broad `endpoints: ["*.*"]` scope. Keep your narrower list if only specific model services should be reachable. Check [configuration](../protection/configuration.md), release notes and the [compatibility matrix](../agents/compatibility.md) for your entry and version.

<a id="what-does-the-detector-receive"></a>

## Which text reaches the detector?

Inspector extracts supported text from the current user message in an outbound model API request, or from current tool results and the immediately preceding assistant message. It does not rescan the full history, disk or files absent from the request. Images, binary attachments, opaque content, custom protocols and unrouted requests fall outside this text check. Rewrite mapping for complex Anthropic Messages tool results and thinking is not supported. See the [PII protocol](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md).

`plugins` selects only the first entry. Later detectors do not run if the first returns no finding or fails. Choose an external EXE you trust because it runs outside AppContainer.

<a id="what-result-establishes-redaction"></a>

## What reaches the receiver after a finding?

| Action | Result |
| --- | --- |
| `warning` | Allows forwarding. Replacement text requires valid edits from the external plugin, `allow_rewrite` and successful validation. |
| `block` | Stops the request with the finding, even when rewriting is allowed. |
| `approval_required` | Waits for a decision on this request. Later requests follow their own content and policy. |

The public example uses a format regex to replace synthetic ID `11010119900101123X` with `110XXX123X`. The input field may still show the original. Check the payload at the receiver. The example checks neither dates nor checksums and cannot measure PII detection accuracy.

<a id="retention-and-forwarding-are-separate"></a>

## What stays on the machine?

The public template sets `llm_content.retention: true`. Local records may retain the original even when the receiver gets redacted text. Check stored content, who can read it and when it is removed. Findings, network errors and conversation records serve different purposes. Confirm delivery against your own receiver or a record of the actual payload. See [content retention](../protection/records-retention.md).

<a id="how-do-saved-settings-become-active"></a>

## Which requests use a configuration change?

In the [Windows redactor example](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md), edit `candidate.yaml` to save the desired values, then generate `effective.yaml`. The example backs up files and replaces the entire network configuration. Preserve any narrower destination scope. Generation or refresh failures report errors. The script does not roll back automatically.

After a content refresh, newly processed requests use the new settings. Requests in progress keep the old ones. If Inspector is stopped, refresh reports that state. The next normal protected application launch loads the configuration. Changes to TLS, destinations or other permissions may still require authorization.

In configurations that support a shared Inspector, applications in the same security domain under the same user can share its process. Closing an application and stopping Inspector are separate events. After Inspector stops or fails, a running ordinary application may not restore its connection automatically. Follow the reported error, restart the application if necessary and test again.

<a id="how-can-you-verify-the-path-and-diagnose-failures"></a>

## How to distinguish a block, an edit and a connection error

Use a destination you control and synthetic text. Record FinShield, client and platform versions, execution mode and configuration source. For an Agent, also identify its version and the path that actually sends the request.

| Check | What to observe |
| --- | --- |
| Connection and TLS | Confirm that the request reached Inspector and the client trusts its certificate. An ordinary request should complete at an allowed destination. A denied destination should return the corresponding error. |
| Input and tool results | Send manually entered text and tool-returned text separately. For a block, check that the receiver got no request. For an edit, check the replacement text it received. |
| Refresh and recovery | Send a new request after refresh. Keep the actual stopped, certificate-error or connection-failure result, then check requests after restart and recovery. |

> **Limits**
>
> - `on_finding: block` acts on a finding. A detector failure, timeout or inapplicable check may still allow forwarding, including the original text. Invalid results, certificate errors and Inspector unavailability are not clean checks. If failure must stop delivery, test how your installed version handles it.
> - The public integration returns an HTTP error if recompression fails. It does not discard edits and send the original. A standalone plugin test checks only the supplied text. See the [PII delivery records](../reference/pii-delivery-2026-12-07.md) and [self-check](../protection/verify.md#check-network-and-sensitive-content-handling) for actual delivery and blocking.
