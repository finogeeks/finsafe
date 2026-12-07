# Can website restrictions prevent sensitive-data disclosure?

[中文](../../zh-CN/blog/website-restrictions-and-disclosure.md) · [Technical blog](README.md)

**They can reduce reachable destinations, but permitting or denying websites alone does not establish that sensitive data cannot leave.** An allowed model or collaboration service can still receive sensitive text. Destination permission, payload inspection and the receiving account's permissions answer separate questions.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

## A permitted host can serve many accounts and actions

Consider a **hypothetical** task that permits a model endpoint and `api.github.com`, then posts a synthetic document to a repository. The destination check may permit the connection. It does not identify whether that repository is the intended one, whether it is public, or whether the credential can modify other repositories. Likewise, a model request can go to an intended provider while containing a value that should have stayed local.

| Control | Reader's question | Limit |
| --- | --- | --- |
| Destination permission | May this process connect to this destination under the effective policy? | A hostname is not an account, recipient or resource permission |
| Payload inspection | Does supported selected text trigger an action, or receive valid edits? | A clean result does not prove all content safe; a warning or approval can permit original text |
| Receiving-service authorization | What may the authenticated account/token do to which resource? | Remote authorization does not establish local file protection or inspection of every request |
| Credential handling | Can the workload read the credential, or does a trusted component supply it? | Replacing PII in a body is not credential injection or token scoping |

This is why denying a file-sharing hostname can help with one destination without proving the absence of disclosure through an allowed model, repository or API. The [network guide](../protection/network-pii.md#credentials-and-service-side-authorization) owns supported setup and its limits; it supplies no universal website-category deny list or general credential-broker interface.

## Check which network policy is actually in use

The public Windows [DSH](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/dsh/windows/policy/candidate.yaml) and [OpenCode](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/opencode/windows/policy/candidate.yaml) configurations use `mode: host`. That baseline does not enable FinShield destination restrictions, proxying or PII inspection. Host and enterprise network rules may still reject a connection. Protected Host status is evidence about an execution entry, not proof of an active website policy. See [plugin defaults](../protection/defaults.md).

The separate public [external-PII template](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/network-policy.example.yaml) selects `mode: proxy`, `tls_terminate: true` and `endpoints: ["*.*"]`. That is a broad destination scope, not a model-only allowlist. Its `warning`, `allow_rewrite: true` and `retention: true` describe different content/storage choices. It needs a matching external-processor-capable build and activation; copying this example over a narrower policy could broaden the permitted scope.

The public material does not fully specify endpoint matching for apex domains, subdomains, IPs, ports or URL paths. No wildcard syntax beyond that documented example is inferred here. Redirects, API calls and CDNs may use different destinations from the page a user opens. [WFP/network fencing](../architecture/windows-network.md) and the [Inspector proxy](../architecture/inspector.md) have different responsibilities: connection restrictions do not establish content visibility, and a proxy setting does not alone establish that direct connections outside policy are denied.

## Reading content requires more than reaching the proxy

For supported HTTPS inspection, the client must use the inspection path and trust its applicable certificate, and the request must have a supported format. A local HTTP demo has no such TLS acceptance. The public [PII protocol](../development/pii-protocol.html) selects current user text or current tool results and preceding assistant content; it does not scan every upload, image, binary block or all history. File reads absent from a model request are outside that text contract. User input bypasses file-read controls entirely.

The [external regex sample](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/src/lib.rs) predicts a format-based replacement such as `11010119900101123X` → `110XXX123X`. It lacks calendar/checksum validation and differs from the built-in detector. This source-derived example proves neither effective rewriting nor receipt. The built-in local demo does not redact. [Detection, warning, approval, blocking and delivery](pii-detection-and-delivery.md) must retain their separate meanings.

Existing records illustrate the limits without establishing universal coverage:

| Record / route | Existing observation | What it does not prove |
| --- | --- | --- |
| [Windows, December 7](../reference/pii-delivery-2026-12-07.md), installed 0.11.87, local Inspector demo / built-in detector | Warn and Allow once reported original synthetic receipt at the demo-owned mock model | No real-Agent, destination-allowlist or HTTPS acceptance. D03/D09 `block`/`rejected` with no `received` event retain delivery `indeterminate`, conformance `unresolved`; independent receipt evidence and after-trial controls are missing |
| [macOS, December 3](../reference/macos-verification-2026-12-03.md#network-and-pii-on-this-host), macOS 26.6.1 arm64, v0.11.85 archive / executable 0.11.48, Codex 0.152.0 | Explicit host-network `run` let an Agent-directed tool POST the original synthetic value to an owned receiver; separate `finsafe codex` failed TLS with `invalid peer certificate: UnknownIssuer` | Tool HTTP is not the model-bound body. Local rewrite output and TLS failure do not establish successful model-request inspection |
| [Linux, December 3](../reference/linux-verification-2026-12-03.md), same release / executable 0.11.48 in privileged Docker linuxkit, emulated amd64 | Shell host-network POST reached an owned receiver; local PII checks ran | No authenticated Agent or HTTPS acceptance; not native Linux coverage |

The [December 4 macOS/Linux host-versus-none follow-up](../protection/network-pii.md#check-one-owned-receiver-on-macos-or-linux) recorded ordinary controls before and after the none-mode attempt. That supports those scoped reachability comparisons. It is not a comparison of permitted and excluded destinations under one allowlist, and contains no HTTPS or PII result. None of these records establishes managed/SaaS or every desktop integration's behavior.

## Service permissions remain a separate decision

Cloudflare's April 13, 2026 [original Sandbox auth article](https://blog.cloudflare.com/sandbox-auth/) describes trusted outbound handlers that can inject credentials and apply identity-aware request rules, with a separate TLS interception arrangement. It offers a useful design distinction: the workload, the component supplying a credential and the receiving service need not have the same authority. It is a methodological reference, not evidence that FinShield delivers those interfaces.

For the local FinShield entries above, no general public credential-injection, method/path editor or business-resource authorization setup is established by this review. Hiding a token from a workload would also leave the service's token/account permissions to configure. Allowing `api.github.com`, for example, does not scope a token to one repository. A permitted HTTP method and path would not by themselves establish the intended business authorization either.

For the hypothetical document task, choose a supported destination policy, content action and receiving identity according to the data and resource involved. Keep [file permissions](file-permissions-and-content-inspection.md) and [local retention](../protection/records.md) in that decision: an outbound rewrite does not remove stored originals, and stopping local execution does not revoke remote sessions. The [platform/entry guide](../protection/network-pii.md#choose-the-platform-and-entry) and [evidence index](../reference/verification.md) provide the supported procedures and the limits of existing observations.
