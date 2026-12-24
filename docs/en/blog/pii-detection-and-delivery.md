---
pageType: article
---

<a id="pii-detection-and-delivery"></a>

# AI agent PII redaction: did the original text leave?

[中文](../../zh-CN/blog/pii-detection-and-delivery.md)

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

<a id="does-a-pii-detection-hit-mean-the-original-value-was-not-sent"></a>

To check AI agent PII redaction, compare the original with the actual outgoing field and the receiver's copy. A detector hit reports a match; the Windows demo's own `received` events reported the synthetic original after a warning and, in a separate trial, after Allow once. That local demo used no real Agent or external model, while the external redactor's replacement is predicted from its source.

<a id="a-finding-and-a-delivery-result-answer-different-questions"></a>

## What happens between a finding and receipt?

**Hypothetical example**. An application prepares to send `Record: 11010119900101123X`. In the [public protocol](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/protocol/src/lib.rs), `Finding` gives the category and UTF-8 byte range, `Edit` supplies a replacement for a whole segment, and `Output` stores `findings` and `edits` separately. A detector may return a finding alone, supply an edit or fail to process the input

| What you see | What to check next |
| --- | --- |
| A detector reports a finding | It checked selected text. Identify the field that held the value |
| The policy issues a warning | `warning` permits forwarding. Without an effective rewrite, the request can carry the original |
| The request waits for approval | Allow once releases the held request only. Check its body to see which value it carries |
| The policy selects Block | `block` calls for stopping the request on a finding, even if the detector supplied an edit. Check the receiver to establish the outcome |
| An edit passes validation | The application also needs `allow_rewrite: true`, a supported source field and a policy that permits sending. Compare the outgoing body after the edit is applied |
| A receiver gets a particular payload | This observation applies to this request and receiver. Other fields, local copies and remote retention need separate checks |

If detection fails, times out or cannot process the format, the request may still be forwarded and the original may reach the receiver. `on_finding: block` specifies the action **after a finding**. See [actions on a finding](../protection/pii.md#what-happens-after-a-pii-finding) and [Inspector failure handling](../architecture/inspector.md#how-can-you-verify-the-path-and-diagnose-failures)

<a id="the-built-in-detector-and-the-external-regex-example-are-different"></a>

## What would the external redactor do with this ID?

The [external regex sample](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/src/lib.rs) matches `[1-9][0-9]{16}[0-9Xx]` and excludes matches next to ASCII letters or digits. By default it keeps the first three and last four characters and replaces the middle with `XXX`. Its code predicts `Record: 110XXX123X` for the example. It checks format without validating dates or checksums. The code assigns the constant `confidence: 1.0`

The sample reports `example.cn_resident_id`. The built-in detector in the Windows demo reports `cn.resident_id`. The public kit does not contain the built-in implementation. In the [macOS record](../reference/macos-verification-2026-12-03.md#network-and-pii-on-this-host), executable 0.11.48 matched `11010519491231002X` and returned no finding for the public example `11010119900101123X`. These two inputs and the predicted regex output are insufficient to measure the built-in detector’s accuracy

The [network template](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/network-policy.example.yaml) configures an external detector with `warning`, `allow_rewrite: true` and `retention: true`. It requires a build that supports external processors and an active configuration. The [Windows plugins](../protection/defaults.md) default to host networking with PII inspection off. The built-in local demo uses its own detector and entry point

<a id="what-the-existing-windows-demo-actually-recorded"></a>

## What did the Windows demo receive?

On Windows 11 Pro x64, installed version 0.11.87 used `finsafe demo inspector` to send program-supplied user messages to its own loopback receiver, `local-mock-model`. No Agent or external model took part. Request choices applied only within the demo. The installed EXE was not compared byte for byte with the executable extracted from the release installer. See the [trial record](../reference/pii-delivery-2026-12-07.md#trials) and [demo procedure](../protection/pii.md)

| Trial | Response and receipt |
| --- | --- |
| D01 ordinary text, Block | The demo reported unchanged receipt. This was the ordinary-input control |
| D02 synthetic ID, Warn | The detector found the ID. The demo reported receiving the original |
| D08 Ask, Allow once | The native prompt showed application `智安演示` and target `127.0.0.1:55405`. After the click, the demo’s own `received` event reported that the local mock receiver obtained the original in this held request |
| D03 synthetic ID, Block | HTTP 403, `block`, no `received` event |
| D09 Ask, Cancel | HTTP 403, `rejected`, no `received` event |

Neither D03 nor D09 had an independent receiver log or packet capture, or an ordinary control on its exact receiver after the trial. For both, delivery remains `indeterminate` and policy conformance `unresolved`. The [correction](https://github.com/finogeeks/finsafe/pull/137) retained the rejection responses and withdrew the earlier prevention verdicts. D08 used a different temporary receiver and supports only that one approval. Window closure, full timeout, replay and revocation need separate checks

<a id="follow-the-value-beyond-the-detector"></a>

## How can you trace the original?

Suppose the preview shows `110XXX123X` for the synthetic ID above. Find the corresponding field in the outgoing request and in the body the receiver obtained. Compare those values, then check whether another field in the body still contains the full ID. User text and tool results also have different field mappings. The [current-input protocol](../development/pii-protocol.html) does not rescan all history, decode images or inspect every upload

Petros Savvakis describes a case where a label was masked and the actual value remained visible. He checked the output and detector configuration. The corpus and measurements belong to his own system. [Original article](https://www.petrostechchronicles.com/blog/How_I_Measured_The_PII_Layer)

> **Limits**
>
> - With original-text retention enabled, local records may keep an original after a rewrite. The December 7 collector saved synthetic inputs and events, including Block and Cancel attempts. Product conversation retention, the stored bytes and who can access or delete them require separate evidence. [Records and retention](../protection/records-retention.md)
> - For your own request, use the [receipt guide](../protection/pii.md#verify-that-original-content-was-not-sent) to check the same sending path. Receipt in the [demo record](../reference/pii-delivery-2026-12-07.md) covers only the local mock model. File reads and destinations have separate controls. See [file permissions and content inspection](file-permissions-and-content-inspection.md) and [website restrictions](website-restrictions-and-disclosure.md)
