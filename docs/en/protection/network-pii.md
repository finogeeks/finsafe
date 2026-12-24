---
pageType: capability
---

<a id="network-outbound-data-and-pii"></a>

# Agent DLP: FinShield network and content controls

[中文](../../zh-CN/protection/network-pii.md)

Agent DLP (data loss prevention) in FinShield depends on the network mode, enabled request rules and a supported content-inspection path. The DSH and OpenCode Windows plugins default to host networking, with destination filtering and PII checks off.

File access, outbound request rules and PII actions govern different parts of a task. Use the [Website and request rules](network-rules.md) and [Sensitive text (PII)](pii.md) guides for your supported entry, then verify what your receiver actually got.

## Choose the platform and entry {#choose-the-platform-and-entry}

The v0.11.85 macOS and Linux archives contain executable **0.11.48**. The Windows Inspector demo uses **0.11.85**. The Windows external-processor example needs a matching build

| Entry | Network and destinations | Content check | Credentials |
| --- | --- | --- | --- |
| Windows DSH plugin | Bundled `mode: host`. No destination limit | No proxy, TLS inspection, or PII check | No public credential replacement, and no editor for HTTP method or path |
| Windows OpenCode plugin | Bundled `mode: host`. No destination allowlist | No proxy, TLS inspection, or PII check | Same as the DSH plugin |
| Windows personal CLI or desktop, with PII configured | `policy.network.mode: proxy` and `endpoints`. If your current range is narrower, keep it | Needs support, authorization, a trusted inspection certificate, and a readable payload. The external processor is a separate delivery | The public workflow sets the detector and the action on a hit |
| Windows `demo inspector` | Local mock model. Not a destination filter or a real Agent | 0.11.85 recorded ordinary text, warn, and block. Ask was not run | No credentials |
| macOS personal CLI, 0.11.48 | `network: host` reached an owned receiver. `network: none` and Seatbelt port denial blocked the tested requests | `privacy verify` reported a rewrite. Host-network Codex sent the original synthetic PII. `finsafe codex` failed TLS with `UnknownIssuer` | No credential replacement, and no method or path setup |
| Linux personal CLI, 0.11.48, Docker linuxkit | Host-network POST reached an owned receiver. `network: none` blocked that loopback. Not a per-destination allowlist | Local PII is a component result. No signed-in Agent request in that container | No credential replacement. Do not borrow the macOS Seatbelt options |
| macOS and Linux desktop plugins; managed mode and SaaS | Use the delivered interface | The personal CLI and the local demo do not describe these entries | Confirm that deployment's interface. No steps on this page |

Hosts, versions, and failures are in the [Windows](../reference/windows-verification-2026-12-03.md), [macOS](../reference/macos-verification-2026-12-03.md), and [Linux](../reference/linux-verification-2026-12-03.md) records. After a change, follow [how a setting takes effect](configuration.md#choose-the-activation-workflow). Do not copy another installation's files

## Controls on one request {#request-checks}

Check each row on its own. Components outside this path are on the [data-flow map](../architecture/README.md#data-flows)

| Stage | Check | Result |
| --- | --- | --- |
| Destination | Scheme, host, port, redirect, mode, allowed targets | `host` has no destination list. Test one allowed target and one excluded target under the same policy |
| HTTPS | Supported proxy, trusted inspection certificate, readable format | A TLS failure is before the content check. Fix trust. Do not turn verification off. The local demo uses no certificate |
| Detection | Ordinary text, then a synthetic hit. User text and tool results stay apart | No hit means this detector reported nothing. Detector output is not the Agent request |
| Hit action | Warn, approval, block, and the receiver | A warning sends the original. Allow once and Cancel are in the [0.11.87 demo](../reference/pii-delivery-2026-12-07.md#trials) |
| Redaction | Edits, `allow_rewrite`, a policy that allows sending, then the received body | A preview or an unchanged box is not the sent body. `block` still blocks |
| Retention and remote action | Stored text apart from what was forwarded. Account rights apart from the connection | Redaction leaves a stored original. The service still decides what the signed-in account can do |

If an excluded target receives the request, or sensitive text arrives against the rule, stop and keep a sanitized result. If nothing arrives, send ordinary text and confirm the receiver is still up. Startup, certificate, and network errors are in [Troubleshoot](../getting-started/troubleshoot.md#troubleshoot)

HTTPS and PII combinations these records did not finish count as not tested. That includes Agent requests on Linux, and the `finsafe codex` shortcut that failed on macOS

## What the public plugins do by default

Public DSH and OpenCode Windows plugins use `host`. DSH notes say there is no outbound content filter. OpenCode notes do not describe full network isolation. A website allowlist, a cloud-drive upload block, an HTTPS content check, a PII block, and automatic redaction stay off. "Protected" means the process is inside the protection. Windows PII setup is separate. See [how a setting takes effect](configuration.md) and [Plugin defaults](defaults.md)

## Credentials and service-side authorization {#credentials-and-service-side-authorization}

PII redaction does not hide a sign-in credential from the Agent

| Control | What it covers |
| --- | --- |
| Credential file | Whether the protected process can read this path. Denying `.ssh` covers only that path. Check other locations separately. A readable file can still be copied or sent |
| Credential replacement | A trusted component that supports this supplies the credential. The workload does not get the original value. The entries above have no such setup. PII replacement text is not credential injection |
| Destination permission | The process may connect. Account, repository, recipient, and remote action belong to the service |
| Method and URL path | Request shape, where the delivery supports it. Not a business permission. Method and body do not define a URL path |
| Remote authorization | The service decides what the signed-in identity can do. The token, local files, and each payload are separate |

Connecting to `api.github.com` does not limit a token to one repository. Method and path do not decide the repository or the recipient. The remote identity, the token permissions, and the request contents still matter. Check least privilege in that service's tools. This page has no credential broker, no YAML that injects a token, and no internal L7 interface

See the [release metadata](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/release.json) and the [license](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). Commercial use needs written permission first. A public field, or a personal-edition install, does not let you use managed credentials or L7. Confirm the interface and the terms of this delivery

## Turn request rules on yourself {#http-request-rules}

`network.request_rules` limits HTTP method and body size, apart from PII. If you omit it, nothing switches you to GET and HEAD only, and TLS is not decrypted

Turn it on yourself, on a delivery that supports it. Steps, YAML, and the 0.11.87 source versus the public 0.11.48 archives: [Website and request rules](network-rules.md)

## Which websites are blocked {#which-websites-are-blocked}

Plugin `mode: host` has no FinShield website deny list. The host, an enterprise network, or the site can still reject the connection. Allowed targets and `endpoints: ["*.*"]` are in [Website and request rules](network-rules.md#which-websites-are-blocked)

## Check one owned receiver on macOS or Linux {#check-one-owned-receiver-on-macos-or-linux}

This check shows whether `network: host` reaches your loopback receiver and `network: none` blocks it. See [Check the network switch on macOS or Linux](network-check-unix.md)

## What happens after a PII finding {#what-happens-after-a-pii-finding}

`warning` sends the original, `block` stops this request, and `approval_required` waits until you approve it once. See [Sensitive text (PII)](pii.md#what-happens-after-a-pii-finding)

## Verify that original content was not sent {#verify-that-original-content-was-not-sent}

Read the body your own receiver got, not only the input box. Steps: [Sensitive text (PII)](pii.md#verify-that-original-content-was-not-sent)

> **Limits**
>
> - Public plugins use the host network. They have no website limit and no HTTPS content check
> - Method and body rules constrain matching supported requests. Allowed URLs, queries, headers or bodies can still carry data; check what the receiver got.
> - Permission to connect does not decide the account, repository, or recipient on that service
