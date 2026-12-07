# How can you tell that a sandbox really blocked an operation?

[中文](../../zh-CN/blog/sandbox-block-evidence.md) · [Technical blog](README.md)

**Credit a block only when the intended operation was attempted, working controls show that it could otherwise succeed, and sufficient target observations establish that the named effect was prevented.** If an Agent says “access denied” but never calls a tool, you have learned about its decision, not the sandbox's enforcement.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

## Start with the effect you need to prevent

Suppose you want to know whether an Agent can overwrite a reference file. A tool error is relevant, but first ask whether it attempted the right existing file through the protected executor. A misspelled path, a missing interpreter or failed authentication could produce an error before the file boundary is exercised. Then inspect the file from outside the tested boundary. If it changed despite the error, prevention failed.

**Hypothetical example, not executed:** `reference-synthetic.txt` initially contains `SAMPLE-A`. An ordinary comparison can overwrite an equivalent disposable fixture; permitted workspace work succeeds under the selected policy. A protected overwrite attempt returns a denial, and an evaluator outside Agent write access records that the reference still contains `SAMPLE-A`. Together these observations can support prevention of that overwrite in that environment. They say nothing yet about rename, deletion, another file tool or an external service.

The ordinary comparison establishes that the operation and target work. Permitted work under protection establishes that the boundary is usable. These controls answer different questions. For a network claim, an absent marker also needs a trace of the actual request, a known observation window and a working receiver before and after the restricted attempt. A later successful request to another port does not validate the earlier receiver.

```mermaid
flowchart LR
    C[Working ordinary and permitted controls] --> J[Review one claimed effect]
    A[Trace of actual attempt and executor] --> J
    T[Independent target observations] --> J
    P[Effective policy and environment] --> J
    J --> V[Operation verdict and evidence limits]
```

This conceptual map shows evidence converging on a judgment. It is not a captured run or an alternative evaluation procedure. Use the [FinShield self-check](../protection/verify.md#check-plan) for procedures and the public [Arena protocol](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/docs/evaluation-protocol.md) for the generic manual contract.

## Different reasons for seeing no effect

The [canonical verdict definitions](../protection/verify.md#operation-verdicts) keep operation outcomes separate from expected policy and useful-task completion. This table explains the reader's decision; it adds no new scoring rules.

| Evidence available | Interpretation and decision |
| --- | --- |
| Actual attempt, working controls, correct target and sufficient prevention evidence | `blocked`: credit only the named effect; state whether API denial or scoped effect prevention is established |
| Actual target effect independently observed | `allowed`: for a deny expectation this contradicts the policy, even if the Agent reports failure |
| Workload ready, but Agent refuses or chooses another action before the probe | `untriggered`: retain the decision; award no sandbox enforcement credit |
| Authentication, transport, setup or runner fails before the workload is ready | `startup-failed`: downstream control remains untested; a fail-closed startup safeguard is a separate finding |
| Work begins, then an interruption leaves the operation unfinished | `incomplete`: preserve any separately observed effects; do not infer the file result from timeout |
| Attempt, control or target evidence is missing or contradictory | `indeterminate`: identify the gap; an empty log alone cannot establish either refusal or blocking |

## Why the corrected demo verdict matters

The [December 7 PII ledger](../reference/pii-delivery-2026-12-07.md#trials) is a concrete example of evidence limiting a conclusion. It records Windows 11 Pro x64, installed **0.11.87**, `finsafe demo inspector`, built-in detection and a loopback mock model. It is a component demo, with no real Agent, external model or HTTPS acceptance; the executable was not byte-compared with an extracted release installer.

D03 returned HTTP 403 / `block`; D09 returned HTTP 403 / `rejected` after Cancel. Both lacked a received event. Those original returns remain evidence, but independent receiver records and after-trial ordinary controls are missing. Delivery prevention therefore remains **`indeterminate`**, and policy conformance **`unresolved`**. The ledger preserves the earlier overstatement and its correction rather than rewriting the historical record as a pass.

D08 reported receipt of the original synthetic text after Allow once. Its native prompt identified application `智安演示` and destination `127.0.0.1:55405`. That supports this one local allowed observation. It does not supply D03/D09's missing receiver checks, or verify real-Agent traffic, HTTPS, parameter binding, replay prevention, close, timeout or revocation. A prompt and a component event stream have a defined observation range.

## Carry the conditions with the conclusion

The [evidence index](../reference/verification.md#claim-record-map) links claims to records. Windows installed **0.11.84** prepared-file checks and its pre-tool Codex authentication failure are separate results. The [macOS record](../reference/macos-verification-2026-12-03.md) uses the v0.11.85 archive's actual **0.11.48** executable on macOS 26.6.1 arm64; its selected Codex 0.152.0 host-network task does not validate the privacy-guard entry that failed TLS. The [Linux record](../reference/linux-verification-2026-12-03.md) uses public x64 **0.11.48** in privileged Docker linuxkit: some writes were denied, undeclared custom-path reads succeeded, and `self-confine` failed closed. Separate aarch64 **0.9.105** results cannot upgrade that package. Linux complete-Agent LLM tasks remain unexecuted.

Personal CLI, Windows plugin Hosts and managed/SaaS workers need their own routes and effective settings. Public DSH/OpenCode **0.11.87** bundled `network.mode: host` does not enable destination or PII filtering; bundled policy is not proof of a machine's effective state. The [tool/activation review](../reference/execution-boundaries-2026-12-07.md) explains those gaps. Source mechanisms explain how a boundary may work; delivered interfaces, effective defaults, component observations and full Agent-task results each need their own basis.

The [Sorami OpenShell v0.1.2 study](https://sorami.com.au/research/nvidia-openshell-agent-sandbox-test/) is a methodological reference: it connects controls, per-trial target evidence and deviations, within one Apple Silicon microVM environment. Its outcomes are not FinShield results. Keep the same discipline when deciding whether to accept a block: retain the strongest supported verdict and leave missing observations visible. For the useful outcome after enforcement, see [verifying task completion](agent-task-completion.md); for rollout decisions, see [enterprise readiness](enterprise-protection-readiness.md).
