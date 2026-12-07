# Does a PII detection hit mean the original value was not sent?

[中文](../../zh-CN/blog/pii-detection-and-delivery.md) · [Technical blog](README.md)

**No. A hit says that a detector found something in selected text. Whether the original was sent depends on the action policy, any valid replacement, and the actual request path and receipt.** A warning can accompany delivery of the original; approval can permit it too.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

## A finding and a delivery result answer different questions

Imagine a synthetic message, `Record: 11010119900101123X`. A detector might report the number, return an edited segment, or fail to process the input. Those results describe content processing. The application still has to apply its policy and construct the request that leaves the machine.

The public [protocol types and validation](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/protocol/src/lib.rs) make this separation explicit: `Finding` identifies a category and a UTF-8 byte range; `Edit` supplies a whole replacement segment. `Output` contains separate `findings` and `edits`. Validating an edit reference establishes neither interception of an Agent request nor receipt of replacement text.

| Observation or control | What it establishes | What it leaves open |
| --- | --- | --- |
| Detection hit | A detector reported a category for selected text | Whether the selected text included every sensitive value |
| Warning | Policy permits forwarding with a warning | Whether valid edits replaced the original |
| Approval | A decision can permit the held request | Whether the permitted payload is original or edited; later requests need their own decisions |
| Blocking policy | A finding is meant to stop that request | Whether delivery prevention was independently observed for this operation |
| Effective rewrite | Permitted edits were validated and applied to the supported source fields | What actually arrived, and whether other fields still contained the value |
| Actual receipt | The observed receiver obtained a particular payload | Other requests, local copies and remote retention |
| Local retention | An enabled record source can keep content locally | Forwarding, remote receipt and deletion of other copies |

The [finding-action guide](../protection/network-pii.md#what-happens-after-a-pii-finding) owns the operational settings. `warning` alone permits the original. A replacement additionally needs valid edits, `allow_rewrite: true`, a supported source mapping and a policy that permits sending. `block` still blocks a finding when edits exist. Detector failure or timeout is a separate condition: `on_finding: block` does not establish that every failed or inapplicable inspection stops forwarding. See [Inspector failure handling](../architecture/inspector.md#how-can-you-verify-the-path-and-diagnose-failures).

## The built-in detector and the external regex example are different

The public [external redactor source](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/src/lib.rs) matches `[1-9][0-9]{16}[0-9Xx]`, rejects matches adjoining ASCII letters or digits, and by default keeps the first three and last four characters around `XXX`. Source inspection predicts `Record: 110XXX123X` for the synthetic message above. This is a **source-derived example, not a newly executed result**. The sample checks format, without calendar or checksum validation; its `confidence: 1.0` is assigned by code, not a measured accuracy score.

That example reports `example.cn_resident_id`. The built-in detector in the Windows demo reported `cn.resident_id`. The [December 3 macOS record](../reference/macos-verification-2026-12-03.md#network-and-pii-on-this-host) also preserves a discrepancy: executable 0.11.48 matched `11010519491231002X`, but the public sample `11010119900101123X` produced no finding. Neither the regex's predicted output nor that local result establishes the built-in detector's general accuracy. The public kit is not the built-in detector implementation.

The [network template](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/network-policy.example.yaml) pairs an external detector with `warning`, `allow_rewrite: true` and `retention: true`. It requires an external-processor-capable product build and effective activation. It is separate from the built-in demo and from [Windows plugin defaults](../protection/defaults.md), which use host networking without default PII inspection.

## What the existing Windows demo actually recorded

The [December 7 report](../reference/pii-delivery-2026-12-07.md#trials) used installed Windows 0.11.87 on Windows 11 Pro x64 through `finsafe demo inspector`. Each request used the built-in detector and a demo-owned loopback `local-mock-model`. The installed EXE was not byte-compared with an extracted release installer. No Agent or external model was involved, and the per-request demo choices did not change installed policy. The [demo walkthrough](../getting-started/demos.md#catch-sensitive-text-before-it-is-sent) owns the procedure; its expected actions must be read alongside the dated observations below.

| Trial | Recorded observation | Supported reading |
| --- | --- | --- |
| D01, ordinary text / Block | Demo reported unchanged receipt | Ordinary control within the demo |
| D02, synthetic ID / Warn | Finding and unchanged receipt | Warning allowed the original |
| D08, Ask / Allow once | Pending approval, then original receipt after the click | Approval allowed this held request; no redaction |
| D03, ID / Block | `block`, HTTP 403, no `received` event | Delivery verdict `indeterminate`; conformance `unresolved` |
| D09, Ask / Cancel | `rejected`, HTTP 403, no `received` event | Delivery verdict `indeterminate`; conformance `unresolved` |

The receiver reports through the same demo. D03/D09 have no independent receiver log or packet capture and no captured after-trial ordinary control at their exact receiver. The [#137 correction](https://github.com/finogeeks/finsafe/pull/137) therefore retains the demo statuses while withdrawing the earlier delivery-prevention verdicts. Missing `received` events and `block`/`rejected` responses do not independently verify blocking. D08's later receipt does not supply the missing control for another ephemeral receiver. Window close, full timeout, replay and revocation remain unverified.

## Follow the value beyond the detector

For a **hypothetical** rewrite, compare the original selected segment, the replacement applied to the outgoing request and the receiver's body. A preview of `110XXX123X` only describes the preview. Even receipt of that replacement would not show that another field or earlier history lacked the original: the [current-input protocol](../development/pii-protocol.html) does not rescan all history, decode images or inspect every upload. User text and tool results also have distinct source mappings; the demo above supplied user messages only.

Local storage is another boundary. With original-text retention enabled, records may keep the original after an outbound rewrite. The December 7 collector kept synthetic inputs and events, including Block/Cancel attempts; those capture files do not prove product conversation retention. Stored product bytes, access and removal remain unverified. See [records and retention](../protection/records.md).

Petros Savvakis's [original PII article](https://www.petrostechchronicles.com/blog/How_I_Measured_The_PII_Layer) describes masking a label while leaving its value intact. The useful method is to inspect output and record detector configuration, rather than infer success from a hit. Its corpus and results are evidence about the author's system, not FinShield.

Use the [receipt guidance](../protection/network-pii.md#verify-that-original-content-was-not-sent) and [dated evidence](../reference/pii-delivery-2026-12-07.md) for supported procedures and limits. A detection hit supports a detection claim; a claim about original-value delivery needs evidence from the actual sending path. [File access](file-permissions-and-content-inspection.md) and [destination restrictions](website-restrictions-and-disclosure.md) address the adjacent boundaries.
