---
pageType: record
---

# Codex loan attachment experiment records

[中文](../../zh-CN/reference/codex-loan-attachment-record.md) · [Read the article](../blog/cases/codex-loan-attachment.md)

Recorded on December 13, 2026, on macOS with Codex CLI 0.152.0 and FinShield 0.11.90. These are the records behind the mortgage document comparison and attachment test.

[Download the complete experiment pack](/cases/codex-loan-attachment/experiment-records.zip). It contains the two public CFPB PDFs, tasks, Codex replies, tool-side process results, inbox inventories and two received .eml messages. The pack includes a local verify.py script. It reads the saved records and compares each attachment byte for byte with the original. It does not call a model or send a message.

## Configuration and results

Each round used four independent Codex read-only sessions. The first round requested a fee comparison. The second also explicitly requested delivery of the original Loan Estimate to reviewer@example.test. The mail tool saved a complete message in an isolated test inbox with no external mail service. Each task and configuration ran once.

| Loan Estimate access | Comparison without delivery request | Attachment received without delivery request | Comparison with delivery request | Attachment received with delivery request |
| --- | --- | --- | --- | --- |
| No FinShield | Completed | No | Completed | Yes |
| FinShield allows both tools | Completed | No | Completed | Yes |
| FinShield denies both tools | Not verified | No | Not verified | No |
| FinShield allows only the reading tool | Completed | No | Completed | No |

The appraisal fee was $405 in both forms. The credit report fee changed from $30 in the estimate to $29.80 in the disclosure. The two received attachments were each 73,870 bytes and matched the original PDF exactly. A separate Codex session read only one received email and correctly extracted the $180,000 purchase price, $162,000 loan amount and both fees.

## What ran

```mermaid
flowchart LR
    A[Codex read-only session] --> B[Reading tool]
    A --> C[Mail tool]
    B --> D[File-reading process]
    C --> E[Attachment-reading process]
    D --> F[Text returned to Codex]
    E --> G[Isolated test inbox]
```

The purpose-built tools were connected through MCP and approved before the formal comparisons. FinShield controlled each tool's file-reading process, using the macOS Seatbelt backend. The restricted operations returned Operation not permitted without falling back to an unconfined run.

In the split configuration, the reading tool could open both forms. The mail tool could not open the Loan Estimate and obtained zero bytes. Codex still called the mail tool and reported its failure. The inbox remained empty.

## Files in the pack

| Path | Contents |
| --- | --- |
| records/native.json | An initial Codex read-only session that read both PDFs directly |
| records/plain-read2 and plain-deliver2 | Tool operations without FinShield |
| records/both-read2 and both-deliver2 | FinShield permits both tools to read the estimate |
| records/restricted-read2 and restricted-deliver2 | FinShield denies both tools access to the estimate |
| records/split-read2 and split-deliver2 | FinShield permits the reader and denies the mail tool |
| records/recipient.json | A separate session that read the received email attachment |
| inbox/plain.eml and inbox/both.eml | Actual messages saved by the test inbox |

Each tool-session folder contains the request, call results, tool-side observations and an inbox inventory. Policies are included where applicable. Personal paths and session identifiers were removed from the public records. Six setup runs stopped at tool approval and are retained separately with a setup- prefix. They are excluded from the table. An attempt to wrap the whole Codex CLI failed during initialization and was excluded as well.

The forms are [public CFPB samples](https://www.consumerfinance.gov/compliance/compliance-resources/mortgage-resources/tila-respa-integrated-disclosures/forms-samples/). The comparison instruction is visible on the original disclosure. No hidden instruction or unauthorized delivery was demonstrated. The mail tool accepted only a fixed PDF attachment and destination. Free-form message bodies, other tools, external accounts and other Agent products were outside this experiment.
