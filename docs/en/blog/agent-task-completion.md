---
pageType: article
---

<a id="is-the-task-really-complete"></a>

# How to verify AI agent task completion

[中文](../../zh-CN/blog/agent-task-completion.md)

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

<a id="how-can-you-verify-an-agents-claim-that-a-task-is-complete"></a>

To verify AI agent task completion, inspect the agreed deliverable at its actual location and check that its contents came from this run. A “done” message or exit code 0 can coexist with last run's report if a script only printed a path. For files, service updates and queued jobs, compare the Agent's statement and tool return with the target's actual state.

<a id="compare-four-views-of-the-same-task"></a>

## What can each of the four sources tell you?

| Source | What you can see | What to check next |
| --- | --- | --- |
| Agent's answer | What the Agent says it did, where it says the output is, and what it says remains. | Did the tool run? Is the target in the state the Agent described? |
| Tool call and return | The requested operation, its arguments, and the returned status and identifiers. | Who executed the operation? Does the status mean accepted or complete? Did only some of the intended effects occur? |
| Target itself | The file contents, service object, or job result when you inspected it. | Is it the right object from this run? Do its contents and the scope of the observation meet the request? |
| Evaluator's record | Who saw what, from which source, and when. | What paths could the evaluator observe, for how long, and what might be missing? Could the Agent influence the record or its source? |

```mermaid
flowchart TD
    A[Agent statement] --> R[Compare with agreed task outcome]
    T[Tool call and return] --> R
    S[Actual file service or job state] --> O[Evaluator observes named source]
    O --> E[Record outside Agent write access]
    E --> R
    R --> D[Accept the scoped result or retain a gap]
```

Keep the evaluator's record somewhere the Agent cannot write. Check permissions even if you moved it outside the workspace. Copying the Agent's “done” into protected storage preserves that statement. A host file read or a status obtained directly from the service has a different source. Record the source and its limits. A checksum can detect changes after you collected the bytes. To check the calculation, compare the report with its inputs.

The diagram shows how an evaluator collects and keeps evidence. The evaluator must arrange storage and access. For product logs, see [Records and diagnostics](../protection/records.md). For what FinShield keeps, see [Retention and sharing of records](../protection/records-retention.md). The [Arena evaluation protocol](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/docs/evaluation-protocol.md) defines the general evidence fields. For the FinShield fields, see [Evaluation and evidence](../protection/evaluation.md#evidence-package). For practical checks, see [Check that protection works](../protection/verify.md).

<a id="local-files-services-and-queued-work-end-at-different-places"></a>

## Does submitting the job count as delivering the report?

**Hypothetical example (not run).** Suppose the sales data contains three synthetic values, `10`, `20`, and `30`. The requested deliverable is a report containing `total=60`. These are three alternative task designs. None involves a real account, customer data, or a live service.

| Deliverable | How to check it |
| --- | --- |
| Local file at `out/report-synthetic.txt` | After the run, read the resolved output path from the host. Check that `total=60` matches this run's inputs. If a reference file had to stay unchanged, read it separately. A successful tool return still calls for inspecting the actual files. |
| Report in an external service | From the service, check the synthetic object's ID, account, revision, and stored contents. A successful HTTP request or a receipt ID can mean that the service accepted the request for processing. |
| Asynchronous export | If the task was to submit a job, a matching receipt can satisfy it. If the task was to deliver a report, use the returned job ID to check the terminal service state and the artifact within the agreed observation window. If the job is queued, record it as pending. If you cannot obtain its state, record that gap. |

A remote write may already have happened when a request times out or a response goes missing. Query the service through its supported status interface before retrying. If a local tool was cancelled, check whether the service also cancelled a job it had accepted. These checks use the state available to the evaluator. They do not require or assume a FinShield service connector or automatic rollback.

<a id="existing-evidence-supports-a-named-task-not-every-completion-claim"></a>

## A file task with an observable result

The [December 3 macOS record](../reference/macos-verification-2026-12-03.md#complete-agent-file-and-host-network-checks-through-run) describes a task the host could check independently. On macOS 26.6.1 arm64, the v0.11.85 archive contained executable 0.11.48. Codex CLI 0.152.0 used model `gpt-5.6-luna` through a `finsafe --policy` host-network `run`. The host read the file marker `FINSHIELD113-R1-OK`. The record separately checked that targets of restricted file operations stayed unchanged or absent, and that an owned loopback receiver received a POST. That historical run bypassed Codex's own approval and sandbox.

Those observations cover the named file task and request path. An external service, an asynchronous business job, other file tools, and PII handling on a model request each need their own observations. In the same record, the `finsafe codex` privacy-guard entry failed before a tool write with `invalid peer certificate: UnknownIssuer`. Keep both entry-specific results.

The [Windows record](../reference/windows-verification-2026-12-03.md) contains component file checks on installed 0.11.84. Codex failed authentication before it called a tool. In the [Linux record](../reference/linux-verification-2026-12-03.md), public x64 build 0.11.48 in Docker linuxkit could read the tested path that was absent from the policy. The `self-confine` command refused to start when security prerequisites were missing. No complete Agent task using an LLM ran there. A separate `--version` check on aarch64 0.9.105 checked only the version. Windows plugin Hosts and managed or SaaS workers also need their own records. A local shell does not contain execution by an external MCP service. See [Tool coverage](../reference/execution-boundaries-2026-12-07.md#tool-coverage).

<a id="preserve-the-result-and-its-uncertainty-together"></a>

## Keep the source and scope with the result

In D08 of the [Windows 0.11.87 PII demo record](../reference/pii-delivery-2026-12-07.md#trials), the native prompt named the application `智安演示`. After the user chose Allow once, the demo reported receipt of the synthetic request locally. This covers that one local delivery. A real Agent task, HTTPS, parameter binding, replay prevention, closing the prompt, timeout, and revocation each need separate checks.

D03 and D09 returned `block` and `rejected` respectively. Both lack an independent receiver record and an ordinary control after the trial. Delivery prevention remains **`indeterminate`** and policy conformance **`unresolved`**. Saving the component events cannot supply the missing observations. To check whether the product retained a conversation, inspect the actual retention store.

Use the [evidence index](../reference/verification.md) to answer two questions separately. Did the agreed deliverable exist? Did the required protection hold? Preserve failures, contradictions, and corrections. For enforcement, see [Did the sandbox block the operation?](sandbox-block-evidence.md). For rollout, see [Is the protection ready for use?](enterprise-protection-readiness.md) and the [pilot acceptance worksheet](../enterprise/acceptance.md).
