# What do you approve when you approve a script?

[中文](../../zh-CN/blog/script-approval.md) · [Technical blog](README.md)

**Approve a defined operation: the program and input it will execute, its parameters and targets, the identity that will act, and the permitted side effects. A prompt authorizes only the decision described by that prompt; it does not establish all of those bindings.** A script name such as “build report” leaves too much unspecified to authorize an upload or a production change.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

## Four decisions can surround one script

Business authorization answers whether the organization permits the work. The other decisions below concern preparation, tool use or sending content. They can all occur in one task without replacing one another. The [governance record](../enterprise/governance.md#authorization-record) assigns their owners; the [configuration guide](../protection/configuration.md#which-approval-am-i-giving) owns the supported product workflows.

| Decision | What the approver decides | What that decision alone cannot establish |
| --- | --- | --- |
| Business authorization | A named task, data, service actions, responsible person and duration | OS permissions, executable identity or a service token's actual scope |
| OS / FinShield preparation authorization | Resource permissions for the selected installation/security domain; Windows setup may request administrator consent | Approval of every future script, upload or business transaction |
| Agent tool confirmation | The proposed tool operation under that Agent/version's confirmation rules | That the tool runs inside the intended Host, or that every script dependency and later operation is shown |
| Request/content approval | Sending a held, inspected request on a supporting path using `approval_required` | File access, standing destination permission, authorization of all later requests, or remote-service business permission |

Windows DSH/OpenCode public **0.11.87** plugin contracts concern preparation and protected Host activation. Their bundled `network.mode: host` does **not** enable content approval. A configured Inspector path is separate. macOS personal CLI and Linux personal CLI have their own launch-selected policies, not the Windows preparation workflow. Managed/SaaS approval interfaces remain deployment-specific and unverified here. See [defaults](../protection/defaults.md), [platform activation](../protection/configuration.md) and [execution coverage](plugin-operation-coverage.md).

## Connect the visible request to the operation

**Hypothetical example, not an executed recipe:** an Agent proposes “run `make-report`.” The intended operation reads `input-synthetic.csv`, writes `out/report.txt` and exits. A different implementation could also upload the input to `reports.example.invalid`, overwrite an existing report, or ask an external MCP service to publish it. The same visible label would then describe materially different work.

For this example, a reviewable decision would identify the script revision/content and interpreter, working directory, input paths, output/overwrite scope, relevant environment inputs, upload method/destination/body if any, and the execution Host and service account. These are **recommended review fields**, not a claim that FinShield presents or binds all of them. A script that reads mutable files, resolves commands from `PATH`, downloads code or starts children can change its effect without changing its short name. Approval should be reconsidered when the defined operation changes; automatic invalidation is unverified.

```mermaid
flowchart TD
    B[Business owner permits defined work] --> R[Visible tool request]
    R --> A[Agent confirmation under its own rules]
    A --> H[Actual execution Host and selected policy]
    H --> L[Local reads writes and child processes]
    H --> E[External MCP or service with its own identity]
    H -. covered request only .-> I[Inspector content decision]
    I --> S[Receiving service authorization and effects]
    E --> S
```

This is a conceptual relationship map, not a required prompt order or captured execution. An already running service acts with its own permissions. A new chat can reuse an old Host; a child from that Host is not necessarily a fresh policy launch. The [execution/data-flow map](../architecture/README.md#execution-boundaries) and [lifecycle guide](../protection/lifecycle.md) explain why the actual executor matters. Local approval cannot by itself undo files already written or a job already accepted remotely.

## What Allow once actually showed

The [December 7 approval record](../reference/pii-delivery-2026-12-07.md#trials), produced for [#126](https://github.com/finogeeks/finsafe/issues/126), used Windows 11 Pro x64, installed **0.11.87**, `finsafe demo inspector`, built-in PII detection and a loopback mock model. There was **no Agent or external model** and no installed-policy change. The EXE was not byte-compared with an extracted release installer.

In D08, the captured native prompt showed application `智安演示`, destination `127.0.0.1:55405`, an ID category, one-send scope and a countdown. Pending events had no received event; after **Allow once**, the demo reported receipt of the original synthetic text and `allowed`. The captured view did not expose the exact message/body/model. The ledger supplies those parameters, but does not prove that the decision was bound to arbitrary modified parameters. A later D09 prompt is consistent with a one-request choice; it is not a replay-protection test.

| Record or question | Supported conclusion |
| --- | --- |
| D08 Allow once | This held synthetic request was reported received after approval; no redaction was observed |
| D03 Block and D09 Cancel | Demo statuses remain `block` and `rejected`; delivery is **`indeterminate`**, conformance **`unresolved`**, because independent receiver records and an after-trial ordinary control are missing |
| Changed script/body/arguments/target or reused decision | **Unverified**; no parameter-substitution, cryptographic-binding or replay trial |
| Full timeout, window close, explicit separate Deny, pending revocation or revocation after sending | **Unverified**; a displayed countdown does not prove expiry enforcement, and Cancel is not a separately observed Deny |

The public [PII integration contract](https://github.com/finogeeks/finsafe/blob/75667ff/pii-plugins/docs/integration.md) further limits the mechanism: a detector returns findings/edits, not approval decisions, and cannot change destinations or headers. This public contract is not the private implementation of approval binding. [PII hits and delivery](pii-detection-and-delivery.md) explains why an approval event and independent delivery evidence remain different observations.

## Keep authorization and its evidence together

The [#102](https://github.com/finogeeks/finsafe/issues/102) configuration work and [#105](https://github.com/finogeeks/finsafe/issues/105) lifecycle work were closed on maintainer confirmation of documentation delivery, not fresh installed-version acceptance. The [#127 review](../reference/execution-boundaries-2026-12-07.md#activation-evidence) adds no process/connection revocation trial. [#128 governance guidance](../enterprise/governance.md) records scope, duration, identity and revocation owners without supplying a new management API.

Microsoft's [November 17 enterprise deployment article](https://blogs.windows.com/windowsdeveloper/2026/11/17/enterprise-deployment-of-governed-agents-on-windows/) recommends inventorying identities, credentials, tools and destinations and reviewing effective behavior as part of rollout. That is external deployment guidance, not evidence of FinShield integration with Microsoft's management services.

For an approval decision, keep the visible request, defined operation and applicable policy tied to the same execution record. If parameters, executor or final effects are unavailable, state that limit beside the decision. Use the canonical [approval guide](../protection/configuration.md#which-approval-am-i-giving) for the actual entry, and [credential custody](agent-credential-custody.md) and [task-stage permissions](task-stage-network-permissions.md) for the other grants the script may use.
