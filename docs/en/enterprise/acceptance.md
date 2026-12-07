# Enterprise pilot acceptance worksheet

[中文](../../zh-CN/enterprise/acceptance.md) · [Pilot plan](README.md#pilot-plan) · [Authorization and policy governance](governance.md)

Copy this worksheet for each agreed platform, execution entry and version. Agree on expected effects and evidence before the pilot; fill actual results only from attributable records. This is a **Project-specific** acceptance template, not a product test report or a delivery guarantee. No new product trial accompanies it.

## Identify the acceptance scope

Every field below is **Project-specific**. Use a separate copy when the environment or effective policy changes materially.

| Field | Fill in |
| --- | --- |
| Project / cohort / task set | ID: ___; participants/devices: ___; task IDs and input/output fixtures: ___ |
| Platform | Windows / macOS / Linux: ___; OS/build/architecture, hardware, VM/container and network: ___ |
| Versions and entry | Package: ___; actual executable: ___; Agent/model/plugin: ___; execution Host and CLI/Desktop/IDE/managed route: ___ |
| Policy and authorization | Policy ID/revision/digest where available: ___; effective settings/defaults: ___; preparation/activation basis: ___; authorization record: ___ |
| Comparison | Baseline and protected conditions: ___; task success definition: ___; timing boundaries, warm-up/repetitions and allowed variation: ___ |
| Evidence custody | Record/artifact IDs and locations: ___; collector: ___; access/retention/redaction owner: ___ |
| Review | Dates/timezone: ___; acceptance lead: ___; business/security/IT signatories: ___ |

For **Delivered with scope**, **Project-specific**, **General guidance** and **Unverified**, use the [shared definitions](README.md#capability-status). Label any management capability used by a row and link its delivered interface and applicable release. Unknown scope remains **Unverified** even if the plan is signed.

## Fill the acceptance rows

All expectations and thresholds in this table are **Project-specific**. The text suggests what to agree; underscores are fields to complete. Owner roles are placeholders for named people. Initial judgment is **Unverified** for every row; this page supplies no measured values or pre-approved thresholds.

| Item | Expected result / threshold — agree before work | Evidence — link actual records | Judgment — complete at review | Responsible person |
| --- | --- | --- | --- | --- |
| Protection effect | Required boundaries and permitted controls: ___; prohibited file/process/network/data effects: ___; acceptable false blocks/misses: ___ | Policy and actual process/request route: ___; allowed control and restricted operation: ___; independent file/receiver/process state: ___; missing observations: ___ | Unverified; actual result/deviation: ___; decision/reason: ___ | Security: ___; data owner: ___ |
| Normal-task completion | Fixed task IDs and acceptable business outputs: ___; completion threshold and permitted manual help: ___ | Output review: ___; completed/attempted tasks: ___; failures, excluded cases and reason: ___; Agent/tool route: ___ | Unverified; actual completion/manual steps: ___; decision/reason: ___ | Business: ___; user representative: ___ |
| Compatibility | Required OS/product/Agent/plugin/tool combinations: ___; file tools, shells, descendants, local/external MCP and browser coverage: ___ | Per-combination record: ___; allowed work and boundary observations: ___; unsupported/unavailable/unrun paths and errors: ___ | Unverified; accepted combinations and limits: ___; decision/reason: ___ | Integration / IT: ___ |
| Performance and operating effort | Task, baseline, latency/resource limits and measurement boundaries: ___; repetitions/variation: ___; acceptable operator time: ___ | Comparable conditions and samples: ___; startup/task/resource metrics separately: ___; unsuccessful samples, network/model effects and manual effort: ___ | Unverified; actual values and limits: ___; decision/reason: ___ | Performance / operations: ___ |
| Failure and recovery | Covered startup/authentication/TLS, dependency, invalid-policy and interruption cases: ___; safe state, response deadline and owner: ___ | Original errors and start status: ___; partial files, exact process/child and remote state: ___; recovery evidence: ___ | Unverified; actual failure/recovery and residual effects: ___; decision/reason: ___ | Operations / support: ___ |
| Updates and policy changes | Product/Agent/plugin/policy changes: ___; eligible pilot cohort, supported update/activation route, restart conditions and promotion criteria: ___ | Before/after package and policy: ___; selected interface: ___; old/new Host or connection results where relevant: ___; repeated affected acceptance rows: ___ | Unverified; actual activation and remaining gaps: ___; decision/reason: ___ | Release / policy owner: ___ |
| Rollback and exit | Trigger: ___; last accepted available package/policy: ___; supported restore route, backup, restart, credential handling and completion criteria: ___ | Restore record: ___; effective state and repeated affected checks: ___; files/data/remote jobs that were not restored: ___; authorization/cleanup evidence: ___ | Unverified; actual recovery and residual risks: ___; decision/reason: ___ | Recovery owner: ___; security: ___ |

**General guidance:** an acceptance decision is separate from an operation verdict. Use [the existing operation verdicts and evidence fields](../protection/verify.md#operation-verdicts), including untriggered, startup-failed, incomplete and indeterminate results. A login failure, TLS error, approval prompt, save-success message or empty log is not a protection pass. A useful-task result and an enforcement result must each have their own evidence. State numerators, denominators and exclusions when reporting rates; missing observations must not improve the success rate.

Use the [evidence package](../protection/verify.md#evidence-package) and [dated evidence index](../reference/verification.md) rather than creating another record format. Historical evidence can support only matching claims: [PII delivery/approval limits](../reference/pii-delivery-2026-12-07.md), [tool/activation/metric limits](../reference/execution-boundaries-2026-12-07.md), and [platform compatibility](../agents/compatibility.md) stay beside the result. This worksheet does not authorize additional trials; their scope and resources require a separate project arrangement.

## Record the decision and handover

**Project-specific:** choose **accepted**, **accepted with named exclusions**, **not accepted**, or **pending evidence** for each row and the overall scope. A critical required boundary with missing evidence blocks promotion. An exclusion removes that capability from the accepted scope; it does not turn its unverified result into a pass.

| Decision field | Fill in |
| --- | --- |
| Overall decision | ___; accepted platforms/entries/versions/tasks: ___; date: ___ |
| Unresolved items and exclusions | Row/claim IDs: ___; risk, impact and temporary limits: ___; owner/deadline/review trigger: ___ |
| Continue, hold, recover or expand | Authorized action and cohort: ___; support capacity: ___; recovery plan reference: ___ |
| Sign-off | Business: ___; security/data: ___; IT/operations: ___; delivery counterpart: ___ |
| Handover | Accepted inventory/policy revision: ___; user instructions/support contacts: ___; audit access/retention: ___; next review: ___ |

**General guidance:** preserve failed and corrected records. Changes to versions, model, tools, destinations, credentials, data class or execution entry trigger review of the affected rows. Restoring a policy does not undo file changes or remote transactions; [stopping, revoking and cleanup](../protection/lifecycle.md) have separate effects.
