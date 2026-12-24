---
pageType: capability
---

<a id="sensitive-text-pii"></a>

# Agent PII detection: findings and actions

[中文](../../zh-CN/protection/pii.md)

FinShield checks selected current text from an intercepted model request for personally identifiable information (PII). A finding triggers the configured warning, block or approval action; redaction needs a valid permitted rewrite. If the check fails or the request misses this path, the original can still be sent.

## Try it on this computer

On a Windows version that includes the demo (**v0.11.85** or later), run:

```powershell
finsafe demo inspector
```

The browser opens by itself, and the terminal shows the local address. Other platforms do not have this command

**1** Send the ordinary-message preset first. The local receiver gets it

**2** Then send the resident-ID sample. The default is **Block**: the page shows a `cn.resident_id` hit, and the receiver does not get the request

**3** Switch to **Warn** and send again. The original text goes out

**4** Switch to **Ask** and send again. The native confirmation window opens, and the text is sent only after you allow this once

**5** Open the request JSON and compare the request that was built with what arrived. Press Ctrl+C to stop

The page can switch between Simplified Chinese and English. The Ask window keeps the product's current language. The clicks are in [See the results](../getting-started/demos.md#catch-sensitive-text-before-it-is-sent)

The demo needs no Agent, model account, API key, YAML, administrator approval, or CA, and it does not change the installed policy or shared configuration. It reuses the existing Inspector check, with the built-in detector and a local mock model, and it adds no protection mode. It does not show sample redaction or HTTPS decryption, it does not stop an arbitrary application, and it does not stand in for a real Agent

Two records exist:

- [Windows record of 3 December](../reference/windows-verification-2026-12-03.md#local-inspector-component): in Block mode, ordinary `Hello, FinShield.` reached the receiver and the synthetic resident-ID preset did not. Warn sent the original sample. This compares content at your receiver, not a block on another host name. The operator stopped before Ask, so there is no approval or cancel result
- The [demo observations of 7 December](../reference/pii-delivery-2026-12-07.md#trials) include Allow once and Cancel. Closing the window, a timeout, a real Agent model payload, HTTPS, and product retention are not in that record

## What the check reads

FinShield takes the current input text from an outbound model API request it has already caught, and passes that text to the detector. The plugin does not receive the whole disk, and this one check does not reread the earlier conversation

| Text or data | Scope in the public protocol |
| --- | --- |
| Supported text in the current user message | Can be selected as the current input |
| The current tool result and the assistant message next to it | Can include tool text, supported reasoning, and tool arguments. The model protocol can limit this |
| Earlier conversation | This check does not reread all of it |
| A local file that was read but not put in the model request | Outside this plugin. Whether the file can be read is a separate file permission |
| Images, binary attachments, opaque blocks | This public text protocol does not decode them or run OCR |
| An ordinary page upload, a custom protocol, or a request that misses the check | Do not take a model PII plugin as covering these |

HTTPS also needs a supported proxy, working certificate trust, and a readable format. After you install a certificate, set one field, or see the Inspector process, you must still confirm that this request entered the check. Complex Anthropic Messages tool results and thinking have no rewrite mapping yet. A returned edit fails validation, so there is no redaction. See [Inspector](../architecture/inspector.md#what-does-the-detector-receive) and [protocol v1](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md)

## What happens after a PII finding {#what-happens-after-a-pii-finding}

`on_finding` belongs to the detector entry you selected

| Policy | After a hit | Does the original go out |
| --- | --- | --- |
| `warning` | Record a warning and allow sending | The warning sends the original. If there is also a valid rewrite, check the replacement that was applied |
| `block` | Refuse to send this request | On your receiver, confirm that this request did not arrive |
| `approval_required` | Wait for your decision in the existing approval UI | After you agree, this one goes out. Refusal, cancel, or timeout does not send it. Later requests are not all allowed |

After detection returns a result, follow the diagram. If the detector fails, times out, or this check does not apply, the original may still go out. `on_finding: block` applies only after a hit. An unreadable input or an invalid result is not a finding of nothing. Failure handling is in [Inspector](../architecture/inspector.md#how-can-you-verify-the-path-and-diagnose-failures)

```mermaid
flowchart TD
    A[Selected current text] --> B[Content detection]
    B --> C{Finding present}
    C -->|No| D[Continue under existing forwarding policy]
    C -->|Yes| E{Finding action}
    E -->|warning| D
    E -->|block| F[Block request]
    E -->|approval_required| G[Await this approval]
    G -->|Approved| D
    G -->|Rejected cancelled or timed out| F
```

No hit only means this detector reported nothing. What it can find depends on the detector and the categories. A published file or desktop score is not a PII accuracy rate

## Detection and redaction differ

A hit does not mean the body was changed. An external plugin redacts only with valid replacement text, `allow_rewrite` allowed, and a hit policy that still allows sending. `block` still blocks. Permission to rewrite does not get past a block

The public resident-ID example uses a format regex and changes synthetic `11010119900101123X` to `110XXX123X`. It does not check the date or the checksum, and it does not detect a 15-digit number. The input box may still show the original. Read the payload that was forwarded. The pattern is in the [developer kit](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README.md)

Only the first `plugins` entry runs. If that entry misses or fails, later entries are not tried. Several entries are not a chain of checks. An external EXE runs outside AppContainer as a trusted extension. Installing it is its own trust decision

## Confirm the original text was not sent {#verify-that-original-content-was-not-sent}

Start at [PII integration verification](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/integration.md): test the plugin, then save the synthetic body and digest on a Python receiver. On Windows, use a prepared `mode: proxy`, read the proxy address in the protected terminal, and run the sender. A direct send keeps the original. On the checked path, read the receiver. Test transparent proxy and HTTPS separately. The workbench address is not a product entry

1. Record the Agent, FinShield version, configuration source, and how you connected. A default `host` plugin is not a test with PII on
2. Confirm the targets, proxy, TLS, the effective configuration, and the first detector
3. Test ordinary text and synthetic sensitive text separately, as a user message and as a tool result. Use `user@example.com` and the resident-ID example above
4. Check warning, block, approval, and redaction separately, at your receiver or in a supported record. If nothing arrives, separate a policy rejection, a network failure, and a plugin error
5. If you keep original text, also control who can read the local record. A redacted send leaves the stored original in place

A developer page only returns the plugin result for the text you gave it. For a real Agent, read the receiver. See the [redactor example](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md), [protocol v1](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md), and [DSH operations](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS.md)

> **Limits**
>
> - A warning sends the original. Only a block stops this hit. Ask sends only after you allow it once
> - If the detector fails, times out, or this check does not apply, the original can still go out. `block` applies only after a hit
> - A redacted send leaves a stored local original
