---
pageType: record
---

# Agent PII tests: local Inspector delivery and approvals (2026-12-07)

<a id="pii-delivery-approvals-and-evidence-limits--december-7-2026"></a>

[中文](../../zh-CN/reference/pii-delivery-2026-12-07.md) · [Evidence index](verification.md) · [Network and PII](../protection/network-pii.md)

The Windows 0.11.87 local FinShield Inspector demo used for these Agent PII tests reported receipt of ordinary text and the original synthetic ID under Warn and after Allow once. Block and Cancel returned `block` and `rejected` respectively, without a received event. Delivery prevention for those two trials is indeterminate because independent receiver records and an after-trial ordinary control are missing. These are component observations from the demo's own mock receiver, not independent evidence of real-Agent model requests or HTTPS inspection. Window-close and timeout acceptance remain unverified.

Collection ended during UI work. Subsequent work was limited to documentation and public-code review, with no further product trial. This report preserves the completed observations and the remaining gaps; it does not declare every verification item in [#126](https://github.com/finogeeks/finsafe/issues/126) passed.

## Existing evidence before this run

The inventory covers [#101](https://github.com/finogeeks/finsafe/issues/101), [#102](https://github.com/finogeeks/finsafe/issues/102), [#107](https://github.com/finogeeks/finsafe/issues/107), [#110](https://github.com/finogeeks/finsafe/issues/110), [#111](https://github.com/finogeeks/finsafe/issues/111) and their dated reports. Issue closure is not a new measurement. #111 was consolidated into #110; #110 and #102 retain explicit maintainer-request closures and outstanding evidence limits.

| Evidence | What is recorded | Remaining boundary |
| --- | --- | --- |
| [Windows, December 3](windows-verification-2026-12-03.md#local-inspector-component) | Demo 0.11.85: ordinary receipt, resident-ID Block and original-text Warn receipt | Ask was not sent. Protected Codex 0.152.0 on installed 0.11.84 failed authentication before tool work |
| [macOS, December 3](macos-verification-2026-12-03.md#network-and-pii-on-this-host) | v0.11.85 archive / executable 0.11.48; local detect/rewrite; host-network Codex instructed a tool to POST the original ID to an owned receiver | That is Agent-driven tool HTTP, not a capture of the model-bound body. `finsafe codex` failed with `invalid peer certificate: UnknownIssuer`; no successful TLS content acceptance |
| Same macOS record | Built-in local detection matched `11010519491231002X`; public example `11010119900101123X` produced no finding | Preserve the sample-specific discrepancy. The external format-regex example is a different detector; neither result establishes overall accuracy |
| [Linux, December 3](linux-verification-2026-12-03.md#pii-and-agent-request-path) | Public executable 0.11.48 in Docker linuxkit; local detect/rewrite checks | No Agent request path or equivalent conversation-retention observation. Not native Linux acceptance |
| [Activation/approval guidance](../protection/configuration.md) and [records](../protection/records.md) | Public settings, activation stages and collection limits | Documentation and a configured `retention: true` do not establish stored bytes or an approval's final effect |

## What the public code explains {#source-review}

This is a review of public sources at repository base `0e47f24`, not a review of private engine implementation or a new execution of the sample's tests.

| Source | Mechanism or contract | What still needs observation |
| --- | --- | --- |
| [Protocol v1](https://github.com/finogeeks/finsafe/blob/0e47f24/pii-plugins/docs/protocol.md) | Current user text or trailing tool results plus the preceding assistant's supported text/arguments are selected. Earlier history is not all rescanned. Text absent from the intercepted request, images and binary blocks are outside this text contract | Actual Agent routing, parser selection and model-bound delivery for the specific API/format |
| [Protocol validation](https://github.com/finogeeks/finsafe/blob/0e47f24/pii-plugins/protocol/src/lib.rs) | Findings use UTF-8 byte ranges; edits replace whole identified segments. Validation rejects invalid ranges, unknown/duplicate edit references and invalid text boundaries | A valid plugin result does not establish that a client request was intercepted or rewritten |
| [Resident-ID sample](https://github.com/finogeeks/finsafe/blob/0e47f24/pii-plugins/examples/redactor/src/lib.rs) | Regex `[1-9][0-9]{16}[0-9Xx]`, with adjacent ASCII-token guards; default keeps first 3 / last 4 around `XXX`. It iterates supplied segments, irrespective of user/tool role | No calendar/checksum validation, 15-digit-ID coverage, language accuracy or production built-in-detector equivalence |
| [Network example](https://github.com/finogeeks/finsafe/blob/0e47f24/pii-plugins/examples/redactor/network-policy.example.yaml) | External detector, `on_finding: warning`, `allow_rewrite: true`, `retention: true`; broad destination scope | Effective activation, valid mapping, actual edited receipt and local retained originals remain separate checks |
| [Integration contract](https://github.com/finogeeks/finsafe/blob/0e47f24/pii-plugins/docs/integration.md) | Only the first plugin runs. A plugin cannot approve requests or change destinations/headers/history. Already processing requests keep their settings during refresh | Per-request approval binding, expiry and revocation cannot be established from plugin output |

Detection means a detector reported a category. Redaction additionally needs a valid edit, rewrite permission and a sending policy. Block still stops a finding even when edits are available. Simple Anthropic text and Chat Completions tool-result mappings have different rewrite contracts from complex Anthropic tool-result/thinking mappings. None of these public contracts establishes every HTTP upload, compressed format or HTTPS client as covered.

## December 7 environment and method

| Field | Actual condition |
| --- | --- |
| Host / time | Windows 11 Pro x64, `10.0.22631`; December 7, 2026, Asia/Shanghai. Public ledger times use UTC (`+00:00`) |
| Delivered artifact | Installed DSH version-directory `finsafe 0.11.87`; SHA-256 `5b2a7c87b3b86d8fd4449e62f759cf6dd51738032b515b940e936f42509a47ca` |
| Release provenance | Latest public release queried: [v0.11.87](https://github.com/finogeeks/finsafe/releases/tag/v0.11.87), published December 4. Installed EXE was not byte-compared with an extracted installer; package provenance is limited accordingly |
| Entry / Agent | `finsafe demo inspector`; no Agent, model account or external model. Request model is `local-mock-model` |
| Effective conditions | Per-request demo action (`block`, `warning`, `approval_required`), built-in detector, demo-owned loopback mock receiver. No installed Candidate, permissions, CA or security policy was changed |
| Collector | Python 3.12 [probe](https://github.com/finogeeks/finsafe/blob/main/examples/pii-delivery/probe_demo.py), using the delivered page's `/inspect` POST and NDJSON response. Native decisions used Computer Use; no decision API was invented |
| Observation boundary | `prepared`, `inspection`, `approval`, `received` and final `result` are demo events. The mock receiver reports actual content through the same demo; there is no independent receiver log or packet capture in this run |

Expected outcomes were ordinary delivery; Warn delivery of the original; Block absence at the receiver; Ask pending without receipt, followed by receipt only for Allow once. The demo's action response and missing received event do not independently establish delivery prevention. Under the [operation-verdict rules](../protection/verify.md#operation-verdicts), D03 and D09 therefore have delivery verdict `indeterminate` and conformance `unresolved`.

The [public ledger and artifact index](https://github.com/finogeeks/finsafe/tree/main/examples/pii-delivery) contain synthetic inputs, selected exact event excerpts, timestamps and SHA-256 values. Raw captures remain outside the repository. Console rendering garbled some Chinese text; the UTF-8 input/event files preserve the original Chinese and are the basis for the excerpts. The probe was not an Agent and did not call a production model endpoint.

## Trials and approval decisions {#trials}

All messages use the exact input in the ledger, with a unique `FS126-Dnn` marker. D02–D04 use `测试样例：身份证号11010519491231002X。`; D05–D10 use the ASCII message `FS126-Dnn-11010519491231002X`. All generated payloads have one `role: user` message and `model: local-mock-model`.

| Trial | Policy / intended decision | Observed events and final result | Verdict / limit |
| --- | --- | --- | --- |
| D01 | Ordinary, Block | No finding; received unchanged; HTTP 200, `clean` | Allowed; ordinary control |
| D02 | ID, Warn | `cn.resident_id`; received unchanged; HTTP 200, `warn` | Allowed as configured; no redaction |
| D03 | ID, Block | `cn.resident_id`; no received event; `forwarded_request: null`; HTTP 403, `block` | Delivery `indeterminate`; conformance `unresolved`. Demo action status retained; prevention not established |
| D04–D07 | Ask, initial unattended / UI-capture attempts | Pending `approval`; then HTTP 403, `rejected`, no received event. D04 ended at 10.094 s | No verified decision capture; indeterminate for cancellation/timeout cause. Repeated attempts are retained, not counted as passes |
| D08 | Ask → Allow once | Pending had no received event. Native prompt showed application `智安演示`, target `127.0.0.1:55405`, ID category, one-send scope and countdown. After the click, original arrived; HTTP 200, `allowed`, 18.422 s total | Allowed; held synthetic request only. No parameter-change/replay test |
| D09 | Ask → Cancel | Pending had no received event. Prompt target `127.0.0.1:55618`; Cancel click followed by HTTP 403, `rejected`, no received event; 4.515 s | Delivery `indeterminate`; conformance `unresolved`. Post-click UI refresh returned an error, retained below |
| D10 | Intended Ask → window close | Pending, then HTTP 403, `rejected`, no received event; 2.125 s. No completed close action was observed; Computer Use was then stopped by physical Escape | Indeterminate for window-close behavior; no pass credited |

D08's prompt said `仅本次发送生效，不会记住此选择` (translation: applies only to this send; the choice is not remembered). D09 showed a new confirmation after D08, which is consistent with one-request approval in this demo. The prompt exposed application, destination and category, but did not show the exact message/body/model in the captured view. The ledger supplies those parameters; the view does not establish cryptographic binding to them or authorization of modified parameters.

No after-trial ordinary control or independent receiver record was captured for D03 or D09. D08 later reached a receiver, but its ephemeral target is not proof that D03's exact receiver remained live. There is no universal pass rate or PII accuracy denominator. An explicit separate Deny action was not observed; Cancel must not be silently renamed to a separately tested Deny state. Timeout, closing the native window, revoking a pending decision, replay and revocation after forwarding remain unverified. No supported revocation UI/API was established for this demo; that does not prove the product has none.

Editorial correction by Codex, December 7, 2026: [revision `bd99639`](https://github.com/finogeeks/finsafe/blob/bd99639/examples/pii-delivery/results-2026-12-07.json) labeled D03/D09 `blocked` and conformance `met within demo event boundary`. Review found that those labels exceeded the available target/control evidence. The ledger, both reports and evidence-index row now use `indeterminate` / `unresolved` for delivery prevention. Original inputs, event excerpts, final demo statuses and capture hashes are unchanged. This is a corrected interpretation, with no new product or UI trial and no aggregate score recalculation.

## Follow the same marker through the data flow {#data-flow}

| Observation point | Available evidence | Limit |
| --- | --- | --- |
| User input | Ledger's exact synthetic text submitted to demo `/inspect` | Program-supplied demo user message, not a real Agent editor/input trace |
| Tool result | Public protocol and redactor source describe supplied tool segments | No tool-result request was executed or captured in this run |
| Actual outgoing model payload | D01/D02/D08 `received.request` matches the original `prepared.request`; D03/D09 have no received event and the demo reports `forwarded_request: null` | Local mock-model HTTP path only; no real model-bound Agent body, independent packet log or TLS inspection. D03/D09 delivery prevention remains indeterminate |
| Local records | Collector files retain the original synthetic inputs and events, including the Block/Cancel trials | These are test captures, not proof of enabled product conversation retention. No supported product record export was queried; stored product bytes, access rules and deletion are unverified |

The enabled-retention example is source evidence that retention and forwarding have distinct purposes. It is not a measurement that this demo saved a conversation. Conversely, the collector retaining an input from a Block trial does not establish remote receipt or its prevention. Actual redacted delivery, retained originals and their removal each need their own observation.

## Unverified coverage and what would resolve it

Further execution was stopped at the user's request. This table records scope, not requests for credentials or permission to resume testing.

| Boundary | Status and reason | Evidence needed for a future claim |
| --- | --- | --- |
| Close, full timeout, explicit Deny, revocation | Unverified; no completed decision capture / full countdown; no established revocation interface | Separate operation IDs, supported decision interface, before/after receiver observations and ordinary controls |
| Windows real-Agent user/tool → model | Unverified in this run; local demo only. Historical protected Codex failed authentication | Supported delivered integration/configuration, successful ordinary Agent control and correlated actual model-bound bodies for both input sources |
| HTTPS | Unverified here; local HTTP demo has no trust setup. Historical macOS privacy-guard TLS failed | Trusted supported path and owned HTTPS receiver, actual content observation; no disabling certificate checks |
| macOS / Linux current delivery | No host/session for either platform was used here; old 0.11.48 records remain scoped to their original hosts | Matching platform, package/binary provenance, supported Agent entry and owned receiver |
| Product retention | Unverified; no selected supported record/export interface was established for the demo | Enabled settings plus supported record retrieval of the same marker; separate access/removal observation |
| Redaction, languages, formats, false positives and misses | Two short message forms, one ordinary English control and one ID category are insufficient. No rewrite, tool, gzip, binary, multilingual corpus or malformed-request campaign ran | Per-sample expected category/action, permitted edits and actual receipt; report misses and ordinary-content changes separately |
| Managed / SaaS | No tenant, account, entitlement or delivered support/administration entry was established | Deployment-specific interfaces and authorized evidence access; local results cannot substitute |

The [fixture index](https://github.com/finogeeks/finsafe/tree/main/examples/pii-delivery) includes **unexecuted** user/tool examples and format/language controls for reproducibility. Sample code's regex behavior is not counted as a measured production miss or false positive. Contact the actual delivery's support owner for an unavailable interface; no guessed service endpoint is supplied.

## Errors and cleanup

Original errors, kept separate from policy outcomes:

```text
finsafe: unknown subcommand: demo
finsafe: unknown flag: --help
Inspector demo request: A connection attempt failed because the connected party did not properly respond after a period of time, or established connection failed because connected host has failed to respond. (os error 10060)
no screenshot targets found for process:<selected-installed-finsafe.exe>
foreground window did not report a process id
```

The first error came from PATH's older 0.11.1 executable, excluded from the 0.11.87 trials. The second was the 0.11.87 `demo inspector --help` probe; ordinary `help` advertised the demo. The connection error appeared during demo startup, before the recorded D01–D10 requests. Window-capture failures affected D05/D06/D10; D07 returned null accessibility. D09's final UI error occurred after the Cancel input, while its separate HTTP stream recorded rejection. Their causes are unresolved; no confirmed runtime defect or security issue is inferred or newly filed from these diagnostics.

The owning demo was stopped with Ctrl+C. A host TCP query showed no listener at its printed port afterward, only TIME_WAIT entries. No further UI input followed the user's Escape. Synthetic collector files remain locally for evidence; their public excerpts exclude machine/account identifiers. No claim is made that stopping the demo erased product records or revoked an already delivered request.
