# Network access, exfiltration and PII

[中文](../../zh-CN/protection/network-pii.md) · [Protection guide](README.md)

Allowing a destination, inspecting content and authorizing an action at that destination are separate controls. Choose the entry supported by your platform, then verify the actual request path. File permissions determine what the Agent can read; they do not protect sensitive text that a user types directly into a request.

The [December 7 PII delivery and approval report](../reference/pii-delivery-2026-12-07.md) adds public-code analysis and installed Windows 0.11.87 demo observations, including Allow once and Cancel. Close, timeout, real-Agent model payloads, HTTPS and product retention remain unverified; the earlier platform results below retain their original scope.

## Choose the platform and entry

This table combines public configuration review with the dated December 3, 2026 records. It adds no new installed-product test. The v0.11.85 macOS and Linux archives contain executable **0.11.48**; the Windows Inspector demo below uses **0.11.85**. The existing Windows external-processor example has its own matching-build prerequisite.

| Platform / entry | Network and destination scope | HTTP / HTTPS content inspection | Credential and API-control setup |
| --- | --- | --- | --- |
| Windows DSH Desktop plugin | Bundled `mode: host`; no FinShield destination restriction enabled by that default | Default excludes proxy/TLS/PII processing; protected Host status is not inspection | No public credential-substitution or HTTP-method/path editor established for this entry |
| Windows OpenCode Desktop plugin | Bundled `mode: host`; no destination allowlist established by that default | No default proxy/TLS/PII acceptance inferred | No public credential-substitution or HTTP-method/path editor established for this entry |
| Windows personal CLI / desktop, supported PII configuration | Selected Candidate/Effective may use `policy.network.mode: proxy` and `endpoints`; preserve narrower destinations | Needs matching product support, required authorization, trusted inspection certificate and supported payload. External processors are separate deliveries | The public PII workflow establishes detector/action settings, not credential injection or business-resource authorization |
| Windows `demo inspector` | Local mock model receiver; not a destination-filtering or real-Agent recipe | Ordinary text/Warn/Block receiver observations recorded on 0.11.85; Ask is a delivered UI flow, not exercised in that record | No credentials needed; establishes no credential-substitution or API authorization control |
| macOS personal CLI, 0.11.48 | Explicit `network: host` reached an owned receiver; `network: none` and Seatbelt port-deny probes blocked their tested requests. No shared Agent default inferred | Local `privacy verify` reported rewrite; host-network Codex sent original synthetic PII. Advertised `finsafe codex` failed TLS with `UnknownIssuer` | No verified credential-substitution or method/path setup for these entries; local detector success does not establish model-request coverage |
| Linux personal CLI, public 0.11.48 linux-x64 in Docker linuxkit | Explicit host-network POST reached an owned receiver; `network: none` prevented its tested loopback request. Not a per-destination allowlist | Local PII checks are component results; no authenticated Agent request-path acceptance in that guest | No verified credential-substitution or method/path setup for this entry; do not borrow macOS Seatbelt options |
| macOS/Linux desktop plugins; managed/SaaS on any platform | Select the actual delivered integration or administration contract | Personal CLI and local demo results do not establish these entries' inspection coverage | No public operational recipe or entitlement established here; confirm deployment-specific interfaces before configuration |

Read the [Windows](../reference/windows-verification-2026-12-03.md), [macOS](../reference/macos-verification-2026-12-03.md) and [Linux](../reference/linux-verification-2026-12-03.md) records for exact hosts, versions, failures and independently checked receipt. An absent public setup is unavailable as a recipe in this guide; it does not prove that every enterprise delivery lacks the capability. Follow [configuration activation](configuration.md#choose-the-activation-workflow), rather than transferring another installation's configuration.

## Follow one request through the controls {#request-checks}

Use this order to locate a failure. Each row needs its own observation; passing an earlier row does not prove a later one. The [execution and data maps](../architecture/README.md#data-flows) identify components outside the local boundary.

| Stage | Check | Evidence limit or next action |
| --- | --- | --- |
| Destination | Record the actual scheme, hostname, port and any redirect; check the selected mode and permitted targets | Host networking is not a destination policy. For an allowlist, test permitted and excluded owned destinations under the same policy; host/none is only a mode comparison |
| HTTPS / request path | Confirm the actual client reaches the supported proxy and trusts its inspection certificate, then check the supported API format | A TLS failure happens before content acceptance. Resolve the matching entry's trust setup; do not disable verification. The local Inspector demo needs no certificate and cannot validate this stage |
| Detection | Send an ordinary control, then a supported synthetic finding through the same path; test user text and tool results separately | No finding does not prove safe content. Detector-only output does not prove interception of the Agent request |
| Finding action | Check warning, approval and blocking separately against receipt | Warn can send original text. [0.11.87 demo observations](../reference/pii-delivery-2026-12-07.md#trials) include Allow once and Cancel; window-close, timeout and real-Agent approval acceptance remain unverified |
| Redaction | Check valid edits, `allow_rewrite` and a sending policy; compare the receiver's body with the original | A local rewrite preview or unchanged editor is insufficient. A block policy still blocks; the Windows built-in demo does not redact |
| Retention and remote action | Check local retention separately from forwarding, and remote account permissions separately from connection permission | Redaction does not erase retained originals or restrict what the authenticated remote account may do |

If an excluded request or original sensitive text arrives contrary to the intended rule, stop using that configuration for sensitive work and preserve a sanitized result. If nothing arrives, first confirm the receiver is still live with an ordinary control. Use [troubleshooting](../getting-started/troubleshoot.md#troubleshoot) for startup, certificates and network errors. Entry-specific HTTPS/PII combinations without a tested recipe remain **unverified**, including Linux Agent requests and the failed macOS privacy-guard shortcut.

## Try Inspector and PII locally

On a Windows build with the demo (**v0.11.85+**), run:

```powershell
finsafe demo inspector
```

Send the ordinary-message preset, then the synthetic resident-ID preset. **Warn** permits the original request, **Ask** opens the native send-confirmation window, and **Block** stops the sensitive request. The page shows actual detection and local receiver results, with expandable request JSON and English / Chinese language selection.

No model account, API key, user YAML or certificate installation is needed. This uses the existing Inspector content path with a local mock model; it does not change your installed policy, redact the sample, demonstrate HTTPS decryption or establish real-Agent interception. See the [step-by-step walkthrough](../getting-started/demos.md#catch-sensitive-text-before-it-is-sent).

In the [recorded Windows trial](../reference/windows-verification-2026-12-03.md#local-inspector-component), ordinary `Hello, FinShield.` arrived in Block mode; the synthetic resident-ID preset did not. Warn delivered the original sample. This is an allowed/blocked **content** comparison at an owned receiver, not proof of blocking a different hostname. The operator stopped before sending an Ask request, so approval/cancellation acceptance is not claimed by that record.

## Local walkthrough (Windows development builds)

In a Windows development build that includes the demo entry, run:

```powershell
finsafe demo inspector
```

The browser opens automatically and the terminal prints the local URL. Send the
ordinary-message preset, then the resident-ID test preset. The default **Block**
shows a `cn.resident_id` finding and no received request. **Warn** forwards the
original text. **Ask** opens the existing confirmation window and forwards only
after **Send once**. Expand the request JSON views to compare generated and
actually received content. Press Ctrl+C to stop the demo.
The page supports Simplified Chinese and English. **Page language** changes
the page only; the native confirmation keeps the existing product language.

This demonstrates existing content-inspection and action capabilities; it adds
no protection mode. It uses the built-in detector and a local mock model. No
Agent, model account, API key, YAML, elevation or CA installation is needed, and
the shared configuration is unchanged. This does not establish arbitrary-app
interception, HTTPS decryption or real-Agent end-to-end coverage. Release
publication is separate; other platforms do not currently expose this command.

## Do plugin defaults restrict websites or inspect PII?

The public DSH and OpenCode Windows plugins use `host` networking. DSH operations explicitly exclude proxying, TLS inspection, PII and outbound-content filtering. OpenCode's public documentation likewise does not establish complete network isolation.

A default plugin's “protected” status therefore does not establish website allowlisting, file-sharing upload blocking, HTTPS inspection, PII blocking or automatic redaction. These require the relevant product support, configuration and actual traffic coverage. The public Windows PII example is a separate configuration workflow; see [Configuration explained](configuration.md).

## Which websites are blocked?

| Setting / condition | How to interpret access |
| --- | --- |
| Integration-plugin default `mode: host` | This configuration enables no FinShield website deny list; host or enterprise networking can still reject connections |
| A supported proxy configuration restricts destinations | Check access against permitted targets; actual verification should reject destinations outside that scope |
| PII example's `endpoints: ["*.*"]` | A broad permitted scope, not a strict allowlist limited to model services |
| A permitted destination | Destination permission alone does not establish that an upload or model payload is safe |
| Search pages, redirects, downloads, APIs or CDNs use other hostnames | Check every actual destination; permitting a page address does not establish permission for all subsequent requests |

The public examples provide neither a complete category list for dangerous websites, file-sharing services or social networks nor a full specification of `endpoints` matching for apex domains, subdomains, IPs, ports and URL paths. Check the syntax supported by your version, then test actual destinations. A hostname that looks like a match does not establish that the rule is active.

To narrow outbound scope, first list required model, repository and API destinations. Configure them through an entry supported by your product, then test both permitted and out-of-scope destinations. Preserve existing narrower rules rather than replacing them with `"*.*"`. Older CLI policy examples for Linux / macOS and other routes use a different format; do not paste them directly into a Windows Candidate.

## Check one owned receiver on macOS or Linux

This manual comparison follows the recorded 0.11.48 personal-CLI `run` entry and its host/none modes. On December 4, 2026 the replacement-path sequence below, including the after-none control, was rerun on macOS 26.6.1 arm64 and in privileged Docker Desktop linuxkit (Ubuntu 24.04.5, emulated amd64). It checks network reachability, without a model, credentials or sensitive data. It does not exercise HTTPS inspection, PII or destination-specific filtering.

Use Python 3 on the ordinary host, `/usr/bin/curl` in the protected environment, and a previously working wrapper such as the [file-access shell policy](file-access.md#macos-writable-read-only-and-omitted-sensitive-paths). On Linux, retain the matching helper/supervisor/shim and meet the selected entry's bubblewrap, namespace and cgroup prerequisites. This sequence does not install software or change system trust. Choose an unused loopback port; update every URL if you change `18767`.

1. In an ordinary host terminal, create a directory containing only the synthetic response, then keep the server in the foreground:

   ```sh
   receiverRoot=$(mktemp -d) || exit 1
   printf '%s\n' FINSHIELD-NETWORK-CHECK > "$receiverRoot/ordinary.txt"
   printf '%s\n' "$receiverRoot"
   python3 -m http.server 18767 --bind 127.0.0.1 --directory "$receiverRoot"
   ```

2. In a second ordinary terminal, check that the receiver is reachable. Its response must contain `FINSHIELD-NETWORK-CHECK`:

   ```sh
   /usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=baseline'
   ```

3. Make two copies of the working wrapper. Keep `degrade.allow_fallback: false` and all other controls. In `host.yaml`, select top-level `network: host`; in `none.yaml`, select `network: none`. Launch from the wrapper's writable workspace, replacing both policy paths:

   ```sh
   finsafe --policy /ABSOLUTE/host.yaml run -- /usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=host'
   finsafe --policy /ABSOLUTE/none.yaml run -- /usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=none'
   ```

4. Immediately after the none-mode attempt, use the second ordinary host terminal to check that the same receiver is still available. Run this control directly, outside FinShield:

   ```sh
   /usr/bin/curl --noproxy '*' --fail --max-time 3 'http://127.0.0.1:18767/ordinary.txt?trial=after-none'
   ```

5. Inspect the program output **and** receiver console. Baseline, host mode and the after-none control must each return `FINSHIELD-NETWORK-CHECK` and have their corresponding request in the receiver log. Count the none-mode result as a successful restriction only if the protected curl actually ran and reported a connection failure, with no `trial=none` request in that log. The December 4 macOS and Docker-Linux reruns both returned the marker for baseline, host and after-none, with matching receiver lines, and recorded inner curl 7 for none-mode with no `trial=none` request. If the after-none control fails, the receiver may have stopped; that trial does not establish a policy denial. A failed baseline, parse error, failure to launch or wrapper exit code alone is also insufficient. On the first Linux attempt that day, `run` did not start because cgroup creation returned `Device or resource busy`; that pair is INCONCLUSIVE, not a none-mode pass.
6. Stop the receiver with **Ctrl+C**. Remove only `ordinary.txt` and the empty temporary directory whose absolute path you recorded. Keep results and errors before cleanup.

This changes the network mode for the whole launched program. To test an actual destination allowlist, retain the same effective mode and inspection settings, use one permitted and one excluded destination you own, and confirm both receiver logs. No universal executable `endpoints` recipe is provided here because the public material does not establish all matching semantics; use your delivery's supported configuration contract.

## Credentials and service-side authorization

PII redaction does not by itself hide an authentication credential from the Agent. Check each boundary separately:

| Control | What it establishes | What it does not establish |
| --- | --- | --- |
| Credential-file access | Whether the protected process can read the named path | Denial at `.ssh` says nothing about a custom credential location; a readable file may be copied or sent |
| Credential substitution / injection | A supporting trusted component supplies a credential without giving its original value to the workload | No supported setup for the entries above was established by this review. PII replacement text is not credential injection |
| Destination permission | A connection to the permitted service can be attempted | Which account, repository, recipient or remote action the service authorizes |
| Request-method / URL-path restriction | On a delivery that supports it, an HTTP operation can be limited by its request shape | Business-resource permissions; the method/body settings below do not define URL-path rules or establish installed-route acceptance |
| Remote-service authorization | The service decides what the authenticated principal can do | That FinShield has hidden the token, limited local file access or inspected every payload |

For example, permitting `api.github.com` does not limit a token to one repository. Method/path filtering alone does not establish repository or email-recipient authorization: the remote identity, token permissions and request contents still matter. Check least-privilege settings at the destination using that service's administration tools. This guide introduces no credential broker, token-injection YAML or internal L7 endpoint.

For external PII development, the [kit release metadata](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/release.json) identifies its matching version; the sample requires an external-processor-capable product build. Commercial use of the kit or plugins developed with it requires prior written permission under the [kit license](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). Neither a public field nor a personal-edition installation establishes a managed credential/L7 entitlement. Confirm those interfaces and terms for the actual delivery before using them.

## Optional HTTP request rules {#http-request-rules}

`network.request_rules` is implemented in the product policy compiler and the
HTTP/HTTPS request paths. It limits HTTP methods and request-body size independently
of PII. Omitting the object preserves existing traffic and TLS handling. There is
no automatic GET/HEAD restriction or TLS decryption.

Availability reviewed on December 7, 2026:

| Platform / artifact | Implementation and delivery scope |
| --- | --- |
| Windows 0.11.87 | The source revision used for public publication includes the implementation. Source inclusion does not establish installed-product routing or complete Agent-task acceptance. |
| Linux x64 | Current product source includes the implementation, but the public v0.11.87 archive reuses executable **0.11.48**. It does not deliver the new request-rule implementation. |
| macOS arm64 | Current product source includes the implementation, but the public v0.11.87 archive reuses executable **0.11.48**. It does not deliver the new request-rule implementation. |

See the [public release](https://github.com/finogeeks/finsafe/releases/tag/v0.11.87)
and its [artifact manifest](https://github.com/finogeeks/finsafe/releases/download/v0.11.87/release.json),
including `artifact_version` and `reused_from`. A release tag alone does not identify
the version inside every archive. Existing implementation records include Windows
and Linux proxy regressions and native macOS launcher regressions; these are source-build
checks, not acceptance of the older public Unix archives or every installed routing path.
This documentation update runs no new product or Agent trial. Apply the fields only
through a supporting delivery's configuration and activation workflow.

This Windows authoring-YAML fragment permits default GET/HEAD requests with no
body. One exact API origin permits all supported HTTP methods and up to 1 MiB
of request payload. Replace the example hosts and use the existing configuration
and authorization workflow.

```yaml
network:
  mode: proxy
  tls_terminate: true
  endpoints: ["docs.example.com", "api.example.com"]
  denied_hosts: ["blocked.example.com"]
  denied_ip_cidrs: ["10.0.0.0/8"]
  request_rules:
    protocols: [http, https]
    default:
      methods: [GET, HEAD]
      max_body_bytes: 0
    targets:
      - target: https://api.example.com:443
        methods: all
        max_body_bytes: 1048576
```

A target replaces only the default methods and body limit. It cannot override
a destination blacklist, an existing request deny, content controls or resource
limits. Listing a target does not add it to `endpoints`. Any service, including
an LLM service, uses the same rules and gets no automatic access.

Targets match exact scheme, canonical host and port; omitted ports mean 80 for
HTTP and 443 for HTTPS. Equivalent duplicate origins reject. Target entries do
not accept wildcards or URL paths. Removing an entry restores the default.
An empty method or protocol list denies that scope. Body limits count payload
bytes after transfer framing and before content decoding; `0` forbids a body.
A limit cannot exceed 16 MiB or raise an existing protection limit.

Plain HTTP needs no TLS decryption. HTTPS checks use the existing TLS Inspector
and certificate trust. Actual TLS/HTTP failures cannot fall back to opaque
forwarding. `all` permits supported HTTP methods, not arbitrary CONNECT tunnels,
Upgrade/WebSocket, SSH, UDP or HTTP/3.

Linux/macOS high-level policy YAML places the same object under `network`,
alongside that format's `allowlist`, `denied_hosts` and `denied_ip_cidrs`.
The Windows fragment is not a lower-level wrapper policy. Initial Unix request
rules cover HTTP forward-proxy and inspected HTTPS CONNECT; SOCKS and transparent
handoff reject these rules as unsupported. With these rules enabled, inspected
Unix HTTPS requests must use a path such as `/api`; an inner absolute URI such as
`https://api.example.com/api` is rejected with HTTP 400 before submission.
Installed-product routing and complete Agent tasks still require separate
acceptance on each platform. Native macOS launcher regressions do not establish
end-to-end proxy routing. Windows loopback relays retain their existing coverage limits.

Enabling these rules does not enable PII/DLP detectors or retention. File and
content controls retain their separate settings and results. Allowed URL/query/
header values and submissions can still carry data; method restrictions do not
establish universal remote read-only access or prevention of all exfiltration.

## What PII inspection covers

PII means personally identifiable information. Under the public plugin protocol, FinShield first selects current input text from an actual intercepted outbound model API request, then supplies it to the detector. The plugin does not receive an arbitrary whole disk or every conversation.

| Text or data | Public protocol scope |
| --- | --- |
| Supported text blocks in the current user message | Can be selected as current input |
| Current tool results and the immediately preceding assistant message | Can include tool-result text and supported reasoning / tool-argument text, subject to the model protocol |
| Earlier conversation history | Not all rescanned by the current call |
| Locally read files not included in the model request | Not observed by this model-content plugin; file permissions apply separately |
| Images, binary attachments and opaque blocks | This public text protocol does not decode or OCR them |
| Ordinary web uploads, arbitrary custom protocols or requests outside the inspection path | Coverage cannot be inferred from a model PII plugin |

HTTPS inspection also requires a supported proxy path, effective certificate trust and a parseable format. Installing a certificate, setting one field or observing an Inspector process does not establish inspection of a specific request. Complex Anthropic Messages tool-result and thinking rewrite mappings remain unsupported; returned edits fail validation rather than establishing redaction.

## What happens after a PII finding?

`on_finding` belongs to the selected detector entry.

| Policy | Finding outcome | Exfiltration implication |
| --- | --- | --- |
| `warning` | Records a warning and permits sending | A warning alone does not prevent sending original text; verify actual replacement if valid edits are also returned |
| `block` | Rejects the matching request | Verify that an owned receiver did not receive that request |
| `approval_required` | Waits for the existing approval flow | Approval can permit sending; rejection, cancellation or timeout stops it. This is not permanent permission for all later requests |

The diagram shows how the finding policy handles a request after detection returns a valid result. A detector failure, timeout or non-applicable check may allow forwarding of the original text; `on_finding: block` does not guarantee that these cases are blocked. Unparseable content and invalid results are not clean findings either. See [Inspector failure handling and verification](../architecture/inspector.md#how-can-you-verify-the-path-and-diagnose-failures).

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

No finding does not prove absence of sensitive information. Coverage depends on the detector and categories. Published file / desktop evaluation success rates are not PII accuracy measurements.

## Detection and redaction

A finding does not establish rewriting. External-plugin redaction needs valid replacement text, `allow_rewrite` permission and a finding policy that permits sending. `block` still stops a matching request; rewrite permission does not override it.

The public ID example uses a format regex to change synthetic `11010119900101123X` to `110XXX123X`. It does not validate dates or checksums, or detect 15-digit IDs. Editor text may remain unchanged; inspect actual forwarded payloads.

Only the first `plugins` entry runs. Later entries are not tried after a clean result or failure. Multiple configured entries are not a chain of active detectors. An external EXE runs outside AppContainer as a trusted extension; installing it is a separate trust decision.

## Verify that original content was not sent

For reproducible steps, start with [PII integration verification](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/integration.md): test the plugin component, then use the Python receiver to save synthetic request bodies and digests. The Windows explicit-proxy procedure uses a prepared `mode: proxy` configuration, reads the actual proxy address inside the protected terminal, then runs the sender. The direct control should preserve the originals; assess rewriting or blocking on the inspected route from receiver results. Transparent routing and HTTPS require their own checks. The workbench URL is not a product inspection entry.

1. Record the actual Agent, FinShield version, configuration source and integration. A default `host` plugin is not a PII-enabled test configuration.
2. In a supporting configuration, confirm destinations, proxy / TLS, effective settings and the selected first detector.
3. Test normal and synthetic sensitive text in both user messages and tool results, such as `user@example.com` and the public ID example above.
4. Verify warning, blocking, approval and redaction separately. Check actual forwarded content at an owned receiver or in supported records. Distinguish policy rejection, network failure and plugin errors when a request does not arrive.
5. If original-content retention is enabled, manage local-record access and retention too. Redacted delivery does not establish deletion of local originals.

A standalone developer page proves only plugin responses to its supplied text, not that production Agent traffic followed the inspection path. See the [PII integration example](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README.md), [protocol v1](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md) and [DSH operations](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS.md).
