---
pageType: article
---

<a id="website-restrictions-and-disclosure"></a>

# Can an AI agent network allowlist prevent data leaks?

[中文](../../zh-CN/blog/website-restrictions-and-disclosure.md)

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

<a id="can-website-restrictions-prevent-sensitive-data-disclosure"></a>

An AI agent network allowlist limits which destinations the executor may reach. A permitted model service or repository can still receive sensitive content, so check the request body and the receiving account's permissions separately. For a document submission, confirm the repository, visibility and token scope as well as the effective network path.

<a id="a-permitted-host-can-serve-many-accounts-and-actions"></a>

## What do the site, body and account controls cover?

**Hypothetical example**. A task permits connections to a model service and `api.github.com` and asks the Agent to submit a synthetic document. A successful connection shows that the host is reachable. Check the document for sensitive values, the repository’s visibility and whether the token can modify other repositories

| Question | What to check |
| --- | --- |
| Which services are reachable? | Read the effective destination policy for the executing process. Denying a file-sharing hostname restricts that destination. Other permitted models, repositories and APIs can still receive requests |
| What did the document contain when sent? | Content actions apply to selected text. A field may be outside the selection even if there is no finding. A warning or Allow once can deliver the original |
| Who can act on which repository? | Check the account, token and resource permissions at the receiving service. Remote authorization does not supply local file protection or body inspection |
| Who can use a credential? | Check whether the workload can read the token and whether a trusted component supplies it. Replacing PII in a request body leaves the token’s permissions unchanged |

See [credentials and service-side authorization](../protection/network-pii.md#credentials-and-service-side-authorization) and [website and request rules](../protection/network-rules.md) for supported local settings. The public guides provide no general website-category deny list or credential-broker interface

<a id="check-which-network-policy-is-actually-in-use"></a>

## Which network path is active?

The public Windows configurations for [DSH](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/dsh/windows/policy/candidate.yaml) and [OpenCode](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/opencode/windows/policy/candidate.yaml) use `mode: host`. With this default, FinShield does not restrict destinations, proxy connections or inspect PII. Host or enterprise network rules can still deny a connection. Protected Host status identifies the execution entry. Read the network settings to see whether website rules are active. [Plugin defaults](../protection/defaults.md)

A separate [external PII template](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/network-policy.example.yaml) sets `mode: proxy`, `tls_terminate: true` and `endpoints: ["*.*"]`. That broad scope is unsuitable as a model-only allowlist. `warning` controls warnings, `allow_rewrite: true` permits rewriting and `retention: true` enables retention. The template requires a build that supports external processors and settings that have taken effect. Copying it over a narrower policy may broaden the permitted scope

Public documentation does not fully specify how `endpoints` in this PII template matches apex domains, subdomains, IP addresses, ports or URL paths. Use documented syntax and account for redirects, APIs and CDNs that may connect to other destinations. The [Windows network fence](../architecture/windows-network.md) controls connections. The [Inspector proxy](../architecture/inspector.md) handles requests that pass through it. After enabling the proxy, check separately whether out-of-policy direct connections are denied

<a id="reading-content-requires-more-than-reaching-the-proxy"></a>

## When can inspection see an HTTPS body?

The client must use the inspection path, trust the applicable certificate and send a supported request format. The [PII protocol](../development/pii-protocol.html) selects current user text, or trailing tool results and immediately preceding assistant content. It does not inspect every upload, image, binary block or prior message. Files outside a model request fall outside this text selection. Direct user input involves no file read

The [external regex sample](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/src/lib.rs) predicts the replacement `110XXX123X` for the synthetic input `11010119900101123X`. It checks format without checking date or checksum. Trace the request to determine what was rewritten and received. The local demo uses a different, built-in detector and does not redact. [Detection and delivery](pii-detection-and-delivery.md)

| Platform and entry | What happened |
| --- | --- |
| [Windows](../reference/pii-delivery-2026-12-07.md), installed 0.11.87, local Inspector demo | Warn reported receipt of the synthetic original at the mock model. In D08, the native prompt showed `智安演示`. After Allow once, the demo’s own `received` event reported receipt of the original. D03 returned `block` and D09 returned `rejected`, both without a `received` event. Neither trial had independent receipt evidence or a subsequent ordinary control. Both delivery verdicts remain `indeterminate` and conformance `unresolved`. The demo did not exercise a real Agent, a destination allowlist or HTTPS |
| [macOS](../reference/macos-verification-2026-12-03.md#network-and-pii-on-this-host) 26.6.1 arm64, v0.11.85 archive, executable 0.11.48 | Under `run` with explicit host networking, Codex 0.152.0 directed a tool to POST the synthetic original to an owned receiver. That HTTP request came from the tool. A separate `finsafe codex` route reported `invalid peer certificate: UnknownIssuer`. Neither local rewrite output nor the TLS failure shows the body received by a model |
| [Linux](../reference/linux-verification-2026-12-03.md), same release and executable 0.11.48 | On privileged Docker linuxkit with emulated amd64, a host-network Shell POST reached an owned receiver. Local PII checks also ran. There was no authenticated Agent or HTTPS result |

The [December 4 macOS and Linux network comparison](../protection/network-check-unix.md#check-one-owned-receiver-on-macos-or-linux) sent ordinary controls before and after the none-mode attempt. This compared reachability under specific host and none configurations. It did not compare allowed and excluded destinations under one allowlist or measure HTTPS or PII handling

<a id="service-permissions-remain-a-separate-decision"></a>

## How does the receiving service limit an account?

Cloudflare’s April 13, 2026 [Sandbox auth article](https://blog.cloudflare.com/sandbox-auth/) describes trusted outbound handlers that apply identity-aware rules and supply credentials, with a separate TLS interception arrangement. The workload, the component supplying the credential and the receiving service can each have different permissions. The public Windows 0.11.87 release source supports an explicit `network.request_rules` configuration that limits supported HTTP methods and body size by destination. To check whether a rule takes effect, confirm the delivered version, the proxy path and the actual request result. Public material for these local entries supplies no general method and path editor or setup for Cloudflare-style credential injection or business-resource authorization. [Website and request rules](../protection/network-rules.md)

> **Limits**
>
> - Even if the workload cannot see the token, check which repositories the service lets that token access and whether it can read or write each one. Those permissions still apply when a local rule permits an HTTP method and path. If access must end with the task, revoke the remote session at the service
> - For the hypothetical task, check [file permissions](file-permissions-and-content-inspection.md) and [local retention](../protection/records-retention.md). Rewriting an outgoing body leaves stored originals intact. The records above cover specific platforms and entries. Managed services, SaaS and other desktop integrations need their own records. [Choose the platform and entry](../protection/network-pii.md#choose-the-platform-and-entry) · [Evidence index](../reference/verification.md)
