---
pageType: capability
---

<a id="retention-and-sharing-of-records"></a>

# Agent log retention: removal and redacted sharing

[中文](../../zh-CN/protection/records-retention.md)

FinShield Agent log retention depends on the entry and enabled sources; there is no universal retention period or diagnostic exporter. Redacted delivery can leave an original locally, and plugin removal can leave records behind. Keep a redacted copy for support; see [Records and diagnostics](records.md) for each entry and how to read its records.

## Retention and removal

Execution metadata, security events and conversation content are three kinds of record. When you turn one of them on, the other two may not exist

In the public Windows PII template, `llm_content.retention: true` may keep the original text even after the outgoing text is rewritten. See [Inspector retention](../architecture/inspector.md#retention-and-forwarding-are-separate). After a request is redacted, the original text may still be on the machine

These entries have no general retention period, no step that clears operation history, and no diagnostic exporter. Use only the retention and removal operations named in the documentation of the installed product or service. After you remove a plugin, native components, configuration and logs may remain. When you delete your own capture directory, that deletion does not clear those stores, and it does not clear records on a remote receiver. Do not clean logs by manually deleting an authorization receipt or data of a running service

## Prepare the material that you share

When you prepare support material by hand, save a separate redacted copy that contains this content:

- The package version and the version of the program that actually ran, plus the operating system, the build and the architecture. When you use a test program, a runtime, an Agent or a plugin, write its version as well
- The entry and the configuration you selected, the prerequisites and the preparation state, the related redaction rules, and the capture date and time zone
- The exact synthetic steps, the allowed control, the expected result and the actual result, the original error, and the file check or receiver check that you did separately
- The related execution envelope, stderr and the event excerpts that match, including a source-read error and missing or unknown attribution
- The limits of the evidence, the cleanup you already did, and links to an earlier correction or retest

Remove keys, tokens, cookies, authorization headers, customer data, private conversations, and machine identifiers and user identifiers that you do not need. When you redact a path, use the same replacement labels so a reader can still match the target. Check stdout, stderr, URLs and the body of the record. A check of the file name only is not enough

When you still need the original material, keep it on this machine. Share only the smallest redacted excerpt, and do that through [Get help](../getting-started/troubleshoot.md#get-help). Send a sensitive security report through the existing Finogeeks support channel

## Clean up after the test

After you keep the evidence and finish the test, delete only the capture files and temporary material whose absolute paths you wrote down. This removes only your own diagnostic copies, it does not revoke credentials, and it does not restore files that the Agent changed
