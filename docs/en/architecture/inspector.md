# Inspector: how network requests reach content inspection

[中文](../../zh-CN/architecture/inspector.md) · [Architecture and diagrams](README.md) · [Network access, exfiltration, and PII](../protection/network-pii.md)

Inspector sits between the application and upstream service, proxies routed requests and inspects supported text according to configuration. It can allow, block, wait for approval or forward a request after valid edits. The request must pass through the proxy, and HTTPS content also requires TLS inspection. Traffic from other programs on the computer is not automatically inspected.

The following describes Windows configurations that support proxying, TLS and content inspection. The public DSH and OpenCode Windows plugins default to `host` networking, which does not enable Inspector content inspection. For configuration steps, see the [Windows PII integration example](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md); for Agent request coverage, see the [compatibility matrix](../agents/compatibility.md). Check the [product configuration](../protection/configuration.md), release notes and selected execution entry before enabling inspection.

## Try the content path locally

Windows builds with the **v0.11.85+** demo support `finsafe demo inspector`. It opens a bilingual page where ordinary text and a synthetic resident ID pass through the existing Inspector content path to a local mock receiver. Compare Warn, Ask and Block without an Agent, API key, YAML or certificate installation. See [the walkthrough](../getting-started/demos.md#catch-sensitive-text-before-it-is-sent). This demonstrates content processing, not HTTPS decryption or real-Agent traffic interception, and does not change installed policy.

## What conditions must a request meet?

Consider an Agent reading a sample customer file and sending the text to a model. The process involves three kinds of control: file access, connections and content:

| Layer | Question it addresses | Coverage |
| --- | --- | --- |
| File permissions | Which files may the Agent read or write? | Readable content may still be sent |
| Network fencing and destination policy | Is the connection to the destination allowed? | Restricts destinations, not sensitive payload content |
| Inspector proxying and TLS inspection | Can a routed request enter HTTP content processing? | Handles only routed, supported traffic and formats |
| Content detection and action policy | How is selected text checked and handled? | Depends on detection categories, finding actions and valid edits |

Windows WFP network fencing and Inspector address network access constraints and inspection of routed requests respectively. The presence of WFP does not prove that HTTPS is decrypted. Proxy configuration alone does not prove that direct connections outside the allowed scope are blocked. Verify both parts for the product you use.

A request routed through Inspector follows this processing path:

```mermaid
flowchart LR
    A[Routed application request] --> B[Inspector proxy and protocol processing]
    B --> C[Configured destination and content policy]
    C -->|Allow or allow after valid edits| D[Upstream service]
    C -->|Policy denial or error that stops the request| E[Return result to application]
```

## Why does HTTPS inspection involve certificates?

HTTPS normally prevents an intermediary proxy from reading the body. Supported inspection configurations use `mode: proxy` for proxy attachment and `tls_terminate: true` to enable TLS termination. The client establishes TLS with the inspection component, which makes a separate upstream connection. The client must trust the applicable inspection certificate, and the upstream certificate must also be validated.

This changes the application's HTTPS trust arrangement. Before enabling it, establish the inspection scope, how certificates are installed and removed, and who can access the inspection component and retained records. Use the selected product's supported trust workflow. Do not resolve connection errors by disabling application certificate validation. An installed certificate, enabled field, or running process alone does not prove that a request entered inspection.

`tls_terminate` and PII are separate settings. Even after TLS processing, invoking a detector requires valid content configuration, a supported model protocol, and applicable text. The public example with `endpoints: ["*.*"]` has a broad destination scope; it is not a strict model-service allowlist.

## What does the detector receive?

FinShield selects the current input from an intercepted outbound model API request, then supplies the selected text to the detector. The public protocol covers supported text from the current user message, or current tool results and the immediately preceding assistant message. A check does not rescan the entire history or the whole disk.

Images, binary attachments, opaque content, custom protocols, traffic outside the integration, and local files absent from the model request must not be treated as covered by this text detector. Rewriting complex Anthropic Messages tool-result and thinking source mappings is not yet supported. See the [PII protocol](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md) for the complete scope. [Network access, exfiltration, and PII](../protection/network-pii.md) owns the finding actions and text boundaries.

Only the first entry in `plugins` is selected. Later entries do not run when the first detector has no finding or fails. An external EXE is a trusted extension outside AppContainer; choosing that EXE is a separate trust decision.

## What result establishes redaction?

- `warning` permits forwarding. A warning alone does not stop the original text. Forwarding replacement text also requires valid edits from the external plugin, `allow_rewrite`, and successful validation.
- `block` stops a request with a finding. Permission to rewrite does not override blocking policy.
- `approval_required` waits for approval of that request. It is not a lasting grant for all later requests.

The public resident-ID example uses a format regex to change the synthetic value `11010119900101123X` to `110XXX123X`. The input field may still show the original text; inspect the actual forwarded payload. The example does not validate calendar dates or checksums and is not a PII accuracy measurement.

## Retention and forwarding are separate

The public PII template sets `llm_content.retention: true`. When original-text retention is enabled, local records may contain the original even if outgoing text has been redacted. Manage access, retention, and removal according to the selected product. Redaction does not establish that local originals have been deleted.

Content findings, network errors, and conversation retention serve different purposes. A missing record alone does not prove that a request was not sent. An existing record alone does not prove that the upstream received edited content. Verification must connect the application result with a receiver you control or supported records of the actual payload.

## How do saved settings become active?

The public integration example distinguishes desired configuration, effective configuration, and running settings:

1. Updating `candidate.yaml` saves the desired values.
2. The public example's materialization operation generates `effective.yaml`.
3. A content refresh affects subsequently processed requests. Requests already being processed keep their previous settings. If Inspector is not running, refresh reports that state; the next normal protected application launch loads the configuration.
4. Changes to TLS, destination scope, or other permissions can still require the normal authorization workflow. A content refresh does not authorize them.

Windows configurations that support a shared Inspector allow multiple applications for the same user and security domain to share the inspection process. Application exit and Inspector shutdown are separate lifecycle events. After Inspector stops or fails, do not assume a running ordinary application automatically restores its original connections. Follow the reported recovery steps; restart the application and verify again when needed.

See the [redactor integration example](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md) for the complete procedure. It replaces the complete network configuration and backs up files, so preserve any existing narrower destination scope. Materialization or refresh failures report errors. The script does not automatically roll back or equate a saved file with active runtime settings.

## How can you verify the path and diagnose failures?

Use a destination you control and synthetic text. Record FinShield, test-client and platform versions, execution mode and configuration source. For Agent integration coverage, also record the Agent and its actual request path:

| Check | Result to observe |
| --- | --- |
| Request path | The particular request enters the selected product's supported inspection path |
| TLS and destination | Correct client trust; an allowed destination works; a destination denied by the current policy is rejected |
| Ordinary text | A normal request completes; connection failure is distinguished from policy denial |
| Findings and blocking | The configured action occurs; a controlled receiver gets no request when it is blocked |
| Valid edits | The receiver sees the expected replacement, beyond what the input field or plugin preview shows |
| Tool results | Tool-returned text is tested as well as manually entered text |
| Configuration refresh | New requests use the new settings; not-running and failure states are reported as observed |
| Retention | Actual stored content and access scope are checked separately from forwarding |

Detector failure, invalid results, certificate errors, and Inspector unavailability are not clean inspection results. A request format or path outside the scope is not a request checked and found safe. A detector failure, timeout or non-applicable check may allow forwarding to continue; without a valid replacement, the original text may reach the upstream service. **`on_finding: block` specifies the action after a finding; it does not guarantee blocking on every detector failure, timeout, or non-applicable check.** If a use case requires requests to stop on inspection failure too, verify the delivered version's actual failure handling. In the public integration workflow, recompression failures return an HTTP error rather than recovering by discarding edits and sending the original body.

A standalone plugin test checks the detector’s result for the supplied text. After integrating an application, use the table above to check real requests, restart and recovery. See [Configuration explained](../protection/configuration.md) for fields and the [network and content self-check](../protection/verify.md#check-network-and-sensitive-content-handling) for test methods.
