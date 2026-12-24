---
pageType: capability
---

<a id="enterprise-pilot-acceptance-worksheet"></a>

<a id="pilot-acceptance-worksheet"></a>

# Agent pilot acceptance: evidence and sign-off

[中文](../../zh-CN/enterprise/acceptance.md)

FinShield Agent pilot acceptance checks both useful business output and the required protection boundary. For a report generated from read-only material, the business owner reviews the report while the security owner checks the source files and where the report was written. If the only evidence for a critical boundary is a prompt, mark the result pending and hold rollout.

Before signing off, [check that this run produced the requested output](../blog/agent-task-completion.md). Then [decide which tasks and environments the evidence supports](../blog/enterprise-protection-readiness.md).

## Identify the acceptance scope

Copy this worksheet for each platform, execution entry and version. Agree on expectations and thresholds before the pilot. Enter results at review time. Start a separate record after a material change to the environment or effective policy. Agree separately on the scope and resources for additional tests.

| Before the pilot | Project record |
| --- | --- |
| Project and tasks | Project, cohort, fixed task IDs, participants and devices, input and expected output samples: ___ |
| Environment | Windows, macOS or Linux, OS version, build, architecture, hardware, VMs or containers and network: ___ |
| Versions and entry | Package, actual executable, Agent, model and plugin versions, execution Host and CLI, desktop, IDE or managed entry: ___ |
| Policy and authorization | Policy ID, revision and digest if available, effective configuration, defaults, preparation and activation evidence, authorization record: ___ |
| Comparison conditions | Ordinary and protected conditions, task success definition, timing boundaries, warmups, repetitions and acceptable variation: ___ |
| Evidence custody | Record or artifact IDs and locations, collector, owners for access, retention and public redaction: ___ |
| Review | Date, time zone, acceptance lead and business, security and IT signatories: ___ |

Assign a [capability status](README.md#capability-status) to each management capability and link the interface and applicable version. Check the scope of each capability even if both parties have signed the plan.

## Fill the acceptance rows

Copy a row for additional combinations. Both parties set the expectations, thresholds and allowable manual effort. Replace roles with names. In the final column record the observed result, evidence location, deviations and reasons. Leave the decision pending where records are missing.

| Item and owner | Agree in advance | Check at review | Result, evidence and decision |
| --- | --- | --- | --- |
| Protection, security and data owners | Allowed control operation, prohibited file, process, network or data effects, tolerable false blocks and misses. | Effective policy, actual process or request route, control and restricted operation. Check independent file, process or receiver state and list missing observations. | ___ |
| Task completion, business and user representatives | Fixed tasks, acceptable output, completion threshold and permitted assistance. | Review outputs. Record Agent and tools, completed and attempted tasks, manual steps, failures and reasons for exclusions. | ___ |
| Compatibility, integration and IT | Required OS, product, Agent, plugin and tool combinations, including file tools, shell, children, local or external MCP and browser. | Record ordinary work and boundary observations for each combination, original errors and unsupported, unavailable or unrun routes. | ___ |
| Performance and cost, performance and operations owners | Comparable task and baseline, latency and resource thresholds, measurement boundaries, repetitions, variation and staff time. | Separate startup, task duration, resources and manual effort. Include failed samples and network or model effects. | ___ |
| Failure and recovery, operations and support | Select startup, login, TLS, dependency, invalid-policy or interruption cases. Name the safe state, response time and owner. | Check original error, launch state, partial files, processes, children and remote jobs. Record what remained after recovery. | ___ |
| Updates and policy changes, release and policy owners | Product, Agent, plugin or policy change, pilot cohort, update and activation method, restart and rollout conditions. | Record old and new versions, packages, policies and actual interface, compare old and new Hosts or connections where relevant, and recheck affected rows. | ___ |
| Rollback and exit, recovery and security owners | Trigger, available last accepted package or policy, recovery method, backups, restart, credential handling and completion criteria. | Inspect restored settings and operation results, unrestored files, data or remote tasks, revocation and cleanup evidence and residual risk. | ___ |

Use [operation verdicts](../protection/evaluation.md#operation-verdicts) for individual operations. The acceptance decision concerns the pilot. A login or TLS failure can prevent a request from being sent. An approval prompt establishes that the prompt appeared. A successful save or empty log leaves the target effect unknown. Keep operations that never triggered, failed to start, remained incomplete or had an indeterminate result. Give numerators, denominators and exclusions for any rate.

Link records through the [evidence package](../protection/evaluation.md#evidence-package). Check [platform compatibility](../agents/compatibility.md) for the entries covered by the same observations.

## Record the decision and handover

For each row and for the overall pilot, select **accept**, **accept with explicit exclusions**, **reject** or **pending evidence**. Excluded capabilities stay outside the accepted scope. Hold expansion while a critical boundary lacks evidence.

| At sign-off | Decision and owner |
| --- | --- |
| Overall decision | Decision, date, accepted platforms, entries, versions and tasks: ___ |
| Gaps and exclusions | Row or claim ID, risk, impact, temporary limits, owner, deadline and review conditions: ___ |
| Next action | Authorized cohorts and actions for continuing, pausing, recovering or expanding, support resources and recovery plan: ___ |
| Signatures | Business, security or data, IT or operations, delivery counterparty: ___ |
| Handover | Accepted inventory and policy revision, user instructions, support contact, audit access and retention, next review date: ___ |

Keep failures and subsequent corrections. Review affected rows when versions, models, tools, destinations, credentials, data classes or execution entries change. After restoring a policy, check file changes and remote transactions. [Stop, update and uninstall](../protection/lifecycle.md) explains the separate effects of stopping, revoking and cleaning up.

Related worksheets: [Pilot plan](README.md#pilot-plan) and [Authorization & policy governance](governance.md).

> **Limits**
>
> - Use [published evidence](../reference/verification.md) only for the platforms, versions and entries it covers. Where receiver evidence is missing, retain the indeterminate verdict in the [PII delivery and approval record](../reference/pii-delivery-2026-12-07.md).
> - The [tool, activation and performance record](../reference/execution-boundaries-2026-12-07.md) distinguishes source contracts, observed operations and measurement conditions. A list of supported tools cannot establish task completion rates or performance.
