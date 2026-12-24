---
pageType: capability
---

<a id="authorization-and-policy-governance"></a>

<a id="authorization--policy-governance"></a>

# Agent policy governance: owners and lifecycle

[中文](../../zh-CN/enterprise/governance.md)

Agent policy governance for a FinShield pilot starts with named owners: the business owner approves tasks and data, the integration owner identifies the executing process and account, and the policy owner confirms the configuration in use. Keep the remote credential issuer separate. Name who can pause rollout, stop local work or revoke access, plus the recovery lead and backup.

## Establish the delivered scope first

| Entry or requirement | What you can rely on |
| --- | --- |
| Windows personal CLI, DSH and OpenCode | Follow [Change and apply settings](../protection/configuration.md) for local preparation, plugin settings and updates, and [Stop, update and uninstall](../protection/lifecycle.md) for closing and reopening. The [version record](../reference/execution-boundaries-2026-12-07.md) distinguishes earlier CLI observations from later plugin source contracts. The earlier tests cannot establish the effects of newer plugins or central management deployments. |
| Personal CLI on macOS | A new `run` can select the wrapper YAML. Saving leaves the old process unchanged. The independent `self-confine` observation and the named Codex host-network route each have a [record](../reference/macos-verification-2026-12-03.md). Neither covered desktop or managed entries. |
| Personal CLI on Linux | The [Linux record](../reference/linux-verification-2026-12-03.md) distinguishes the public x64 package from a separate version's Landlock results. On Docker linuxkit a new `run` selected the configuration. The undeclared directory and custom-path synthetic credential file used in the test remained readable. `self-confine` exited when it could not enforce the restrictions. Activation for a complete Linux Agent still lacks evidence. |
| Central management | The [whitepaper](../resources/agent-security-governance-full.md#from-protection-on-one-computer-to-continuous-enterprise-governance) discusses enrollment, device groups, signed distribution, mandatory managed mode, heartbeat and version reporting, and revoking future managed tasks. Confirm the admin interface, versions, platforms and acceptance records for the proposed deployment. |
| Enterprise services | Agree on supported management interfaces and integrations, distribution times, service roles, alert routing, retention, support hours and owners. Attach acceptance evidence. |
| Other controls | Workload credential brokering or injection, identity-aware method or path rules, general live updates, immediate revocation of active tasks and automatic workspace rollback each need an applicable interface and evidence. Consult the [architecture](../architecture/README.md), [activation scope](../protection/configuration.md#activation-scope) and [lifecycle](../protection/lifecycle.md). |

Assign a [capability status](README.md#capability-status) to each item. A delivery inventory, design or available backup alone does not establish enforcement. Exclude capabilities without evidence from the accepted scope.

## Record authorization responsibility {#authorization-record}

Copy the table, name people and link their records. Grant the access the task requires, separate test and production credentials, and review any wider grant. Enter credential identifiers and custody references here. Keep secret values out of the record.

| Decision | What to enter and who owns it |
| --- | --- |
| Grantor and subject | Authorization ID, requesting user or team, Agent or workload, authorized business and data owners, actual approver and decision record: ___ |
| Scope | Task, users or devices, readable, writable and prohibited paths, allowed destinations, remote operations, data, exclusions, local policy and service owners: ___ |
| Duration | Start, end, review date, where expiry takes effect and who handles it if automatic expiry is unavailable: ___ |
| Revocation | Authorized requester, trigger, supported IT and issuer interfaces, response target and independent evidence for future launches, active tasks, connections and remote jobs: ___ |
| Execution identity | Actual Host, server or worker, OS account and security domain, shared, external MCP and browser identities, any delivered tenant or service identity and who confirmed attribution: ___ |
| Credential custody | Test credential ID, scope, issuer, store, custodian, readers and users, injection or exposure path, rotation, expiry, revocation and residual copies: ___ |
| Exceptions | Task, rule, reason, risk, narrower alternative, security and business approvers, users and devices, compensating control, review or end date and closure evidence: ___ |
| Audit | Collectors, reviewers and publishers, who correlates records and accesses originals, retention, deletion, redaction, review frequency and owner for missing events: ___ |

[What each confirmation approves](../protection/configuration-fields.md#what-each-confirmation-approves) depends on who asks. Preparation authorizes installation or resource permission changes for the selected environment. An Agent tool prompt authorizes the operation shown. A PII inspection route can ask whether to send the pending request. Business owners approve business access separately. The default host-network plugin route leaves request and content approval off.

During revocation, check future and active tasks separately. After removing a user from a group, inspect the effective policy. After cancelling queued work, check active jobs. When you [end a task and check its child processes](../protection/lifecycle-stop.md), also check third-party tokens and accepted remote transactions. Record missing observations and ask the service owner to handle unresolved effects.

## Record the policy lifecycle {#policy-lifecycle}

For each row enter a name, supported interface and evidence location. Timestamp delivery, selection, preparation and observed effects separately. A new UI connection or a child of an old Host can retain the old boundary. Check established connections and accepted remote work separately.

| Stage | Owner and record |
| --- | --- |
| Create | Author and reviewer record policy ID, revision, task, resources, defaults, overrides, configuration source, least-privilege change and approved diff: ___ |
| Distribute | Deployment owner lists artifact, recipients, channel, access and integrity checks, deadline, offline handling and delivered, failed or pending receipts: ___ |
| Activate | Endpoint or integration owner records platform, entry, version, selected configuration, authorization, preparation, restart or new Host requirement, effective state and affected operation: ___ |
| Change | Policy and security owners record reason, diff, access, identity and data risks, approver, exceptions, review date and affected [acceptance rows](acceptance.md): ___ |
| Update | Release owner records old and new product, Agent, model, plugin and policy versions, compatibility cohorts, update method, rollout or pause conditions, failures and rechecks: ___ |
| Recover | Recovery owner identifies trigger, available last accepted artifact and policy, backup, recovery method, dependencies and preparation or restart. Check effective state, business output, boundaries and residual work: ___ |
| Log access | Audit and privacy owners record [sources](../protection/records.md), readers and exporters, storage, sensitive originals, retention, deletion, access reviews, decision and correlated sample: ___ |
| Alert | Security operations records event, source, severity threshold, channel, recipient and backup, acknowledgement deadline and evidence from event to notice. Assign manual review if no alert route is available: ___ |
| Escalate | Incident lead assesses impact, decides whether to pause rollout, contacts support and authorizes recovery. Record response target, timeline, original error, independent target state and redacted support record: ___ |
| Retire | Business, IT, identity and audit owners record end date, future launches, active jobs, third-party grants, retained files, logs and backups. Confirm termination, revocation and cleanup separately: ___ |

Keep original records and corrections. Share only reviewed, redacted excerpts publicly. Use the [support channel](../getting-started/troubleshoot.md#get-help) for credentials, customer information and sensitive reports. Put service commitments in the delivery agreement.

Related worksheets: [Pilot plan](README.md#pilot-plan) and [Pilot acceptance worksheet](acceptance.md).

> **Limits**
>
> - [Activation records](../reference/execution-boundaries-2026-12-07.md) establish no general time for a policy to reach all devices. Active work and existing connections need independent observations.
> - Automatic enterprise alerts, universal retention or export, general downgrades and snapshot recovery need deployment-specific interfaces and evidence. [Retention and sharing of records](../protection/records-retention.md) covers local records.
