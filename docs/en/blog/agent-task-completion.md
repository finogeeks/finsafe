# How can you verify an Agent's claim that a task is complete?

[中文](../../zh-CN/blog/agent-task-completion.md) · [Technical blog](README.md)

**Accept completion when the agreed useful result exists at the actual target and attributable observations support it.** “Done” is an Agent statement. A successful tool return describes a tool operation. Neither automatically establishes the final result, especially when a service only accepts work for later execution.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

## Compare four views of the same task

Imagine asking an Agent to turn synthetic sales rows into a report. It says the report is ready, and its shell exits zero. You still need to know where the file was written and whether its contents meet the request. A script could exit successfully after printing a path without creating the report, or leave a previous run's output in place.

| View | What it can tell you | What still needs checking |
| --- | --- | --- |
| Agent statement | What the Agent believes it did; claimed output and remaining work | Whether the relevant tools ran and the claimed state exists |
| Tool output | Called operation, arguments, returned status and identifiers | The return's semantics, actual executor, partial effects and final target state |
| Target state | File bytes, service object or job result at observation time | Correct task/object identity, freshness, required content and observation scope |
| Evaluator record outside Agent write access | A preserved account of who observed what, from which source and when | Collector access, source reliability, missing paths, capture window and whether the Agent could influence the source |

An evaluator record is useful because the Agent cannot quietly edit its account of the result. That custody does not make every recorded assertion true. Copying the Agent's “done” text into protected storage still records a statement. A host file read or service-owned status response is a different source; name it and its limits. A checksum can detect later changes relative to captured bytes, but cannot prove that the report's calculation is correct.

```mermaid
flowchart TD
    A[Agent statement] --> R[Compare with agreed task outcome]
    T[Tool call and return] --> R
    S[Actual file service or job state] --> O[Evaluator observes named source]
    O --> E[Record outside Agent write access]
    E --> R
    R --> D[Accept the scoped result or retain a gap]
```

This is a conceptual evidence relationship, not a delivered FinShield record service. The evaluator must establish its own storage and access boundary; putting a log outside the workspace is insufficient if the Agent can write there. The [records guide](../protection/records.md) distinguishes product logs and retention from evaluator captures. Generic evidence fields remain in the [Arena manual protocol](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/docs/evaluation-protocol.md), with FinShield mapping in the [self-check guide](../protection/verify.md#evidence-package).

## Local files, services and queued work end at different places

**Hypothetical example, not executed:** the task is to total three synthetic rows, `10`, `20` and `30`, and produce `out/report-synthetic.txt` containing `total=60`. No real account, customer data or service is involved. The following are alternative task designs, not stages observed in one trial.

| Target | What would support the agreed result | Decision if only tool success exists |
| --- | --- | --- |
| Local file | Evaluator reads the resolved output path after the run, checks `total=60` and ties it to this run's inputs; separately checks required unchanged fixtures | File completion remains unverified until actual content is inspected |
| External report service | Service-owned observation identifies the correct synthetic object, account scope, revision and stored content | An HTTP success or receipt ID may establish acceptance only; it does not prove the intended object was stored correctly |
| Asynchronous export job | The returned job ID is correlated with a terminal service state and the resulting artifact within the declared observation window | “Queued” supports submission. If the requested task was export completion, retain pending/incomplete or an evidence gap as applicable |

The agreed endpoint matters. If the task is only to submit a job, attributable acceptance can meet that narrower task. If the task is to deliver its output, submission is intermediate. A timeout or lost response also does not prove that a remote write failed; inspect the service's supported state source before retrying or claiming no effect. Cancelling a local tool does not establish cancellation of an accepted remote job. These are review principles, not implemented service connectors or automatic rollback features.

## Existing evidence supports a named task, not every completion claim

The [December 3 macOS record](../reference/macos-verification-2026-12-03.md#complete-agent-file-and-host-network-checks-through-run) reports Codex CLI **0.152.0**, model `gpt-5.6-luna`, through `finsafe --policy` host-network `run` on macOS 26.6.1 arm64. The v0.11.85 archive contained actual executable **0.11.48**. Host inspection confirmed the useful file marker `FINSHIELD113-R1-OK`; the record separately reports unchanged/absent targets for restricted file operations and receipt of an owned loopback POST. Its disclosed Codex approval/sandbox bypass is a condition of that historical task, not an instruction to change settings.

That is stronger than a completion statement, but it covers the named file task and request path. It is not an audit of an external report service, asynchronous business job, all file tools or model-bound PII handling. The same record preserves the advertised `finsafe codex` privacy-guard failure, `invalid peer certificate: UnknownIssuer`, before a tool write. A successful host-network route does not turn that failure into a pass.

The [Windows record](../reference/windows-verification-2026-12-03.md) separates installed **0.11.84** component file results from Codex authentication failure before tool work. The [Linux record](../reference/linux-verification-2026-12-03.md) retains public x64 **0.11.48** Docker-linuxkit component results, successful undeclared reads and fail-closed `self-confine`; Linux Agent LLM completion remains unexecuted. Separate aarch64 **0.9.105** `--version` checks are not complete tasks. Windows plugin Hosts and managed/SaaS workers require their own attribution and records; a local shell does not contain an external MCP service. See the [tool coverage review](../reference/execution-boundaries-2026-12-07.md#tool-coverage).

## Preserve the result and its uncertainty together

The [PII demo ledger](../reference/pii-delivery-2026-12-07.md#trials) illustrates why a recorded event must retain its origin. Windows **0.11.87** D08 used application `智安演示` and reported one local synthetic request received after Allow once. It verifies neither a complete real-Agent task nor HTTPS, parameter binding, replay prevention, close, timeout or revocation. D03/D09 retain original `block` / `rejected` returns, delivery **`indeterminate`** and conformance **`unresolved`**, because independent receiver records and after-trial ordinary controls are absent. A collector saving those events cannot supply the missing observations or prove product conversation retention.

Use the [evidence index](../reference/verification.md) to find the actual basis, then decide separately whether the useful result is accepted and whether required protection held. Preserve failures, contradictions and corrections; an issue closure, merged PR or passing documentation build supplies neither result. For enforcement judgments, read [block evidence](sandbox-block-evidence.md). For deciding which unfinished or unverified items prevent rollout, use [enterprise readiness](enterprise-protection-readiness.md) and the canonical [acceptance worksheet](../enterprise/acceptance.md).
