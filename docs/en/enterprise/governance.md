# Authorization and policy governance

[中文](../../zh-CN/enterprise/governance.md) · [Enterprise pilot plan](README.md#pilot-plan) · [Acceptance worksheet](acceptance.md)

Assign owners for authorization, effective policy and audit evidence before granting a task access. Business permission, local execution identity, FinShield preparation and a service credential are separate controls; record who can approve, apply and revoke each one.

The tables use the four [capability-status labels](README.md#capability-status). They are a fillable project record, not an administrator API manual. No new authorization, revocation, activation or UI test was run for this documentation.

## Establish the delivered scope first

| Capability / entry | Status | Public basis and limit |
| --- | --- | --- |
| Windows local preparation, plugin setup/update and exit/reopen workflows | **Delivered with scope** | [Configuration guide](../protection/configuration.md#choose-the-activation-workflow) and [lifecycle guide](../protection/lifecycle.md) identify personal, DSH and OpenCode entries separately. The [December 7 review](../reference/execution-boundaries-2026-12-07.md) identifies public DSH/OpenCode 0.11.87 source/contracts; older Windows CLI observations used 0.11.84. No fleet administration or fresh 0.11.87 acceptance follows |
| macOS personal wrapper-YAML selection on a new launch | **Delivered with scope** | [Recorded activation](../protection/configuration.md#personal-cli-on-macos-and-linux): executable 0.11.48 in the v0.11.85 archive; new `run` and separate `self-confine` observations, plus the named Codex host-network route. Saving did not change the old process; no desktop or managed result |
| Linux personal wrapper-YAML selection on a new launch | **Delivered with scope** | Same guide, public x64 executable 0.11.48 on Docker linuxkit: new `run` activation recorded, undeclared reads remained possible and `self-confine` failed closed. Separate 0.9.105 Landlock results do not upgrade this package; no Linux complete-Agent activation acceptance |
| Central enrollment/device groups, signed distribution, mandatory managed mode, heartbeat/version aggregation and revocation of new managed tasks | **Unverified** | The [November whitepaper](../resources/agent-security-governance-full.md#from-protection-on-one-computer-to-continuous-enterprise-governance) describes these enterprise capabilities. The public evidence reviewed here establishes no deployment-specific administrator interface, release/platform matrix or acceptance record. Confirm each item separately; personal/plugin workflows are not substitutes |
| Delivered management interfaces, fleet integration, distribution deadlines, service roles, alert routing, retention and support commitments | **Project-specific** | Fill the delivery inventory with platform/entry/version, supported interface, owner, conditions and acceptance evidence. Until delivery/outcomes are established, retain **Unverified** for those claims |
| Workload credential broker/injection, identity-aware method/path controls, universal hot reload, immediate running-task revocation and automatic workspace rollback | **Unverified** | [Architecture](../architecture/README.md), [activation scope](../protection/configuration.md#activation-scope) and [lifecycle](../protection/lifecycle.md) preserve the missing evidence. Reference designs and restored files do not establish these features |

## Record authorization responsibility {#authorization-record}

**General guidance:** grant only the resources needed for the named task, separate production from test credentials, and require review when scope expands. The following records and role assignments are all **Project-specific**. Put credential identifiers and custody references here, never secret values.

| Authorization concern | Fill in the decision and evidence | Responsible role to name |
| --- | --- | --- |
| Authorizing party and subject | Grant ID: ___; requester/user/team: ___; Agent/workload: ___; business/data owner with authority to approve: ___; approver and record: ___ | Business and data owners: ___ |
| Scope | Task, device/user group, readable/writable/denied paths, permitted destinations, remote service actions/data and exclusions: ___; local and remote control owners: ___ | Policy and service owners: ___ |
| Duration | Start/end, review date and expiry enforcement location: ___; manual expiry owner if no delivered automatic expiry exists: ___ | Authorization owner: ___ |
| Revocation | Trigger, authorized requester, supported local/service interface and operator: ___; new launches versus running tasks/connections/remote jobs: ___; independent evidence and response target: ___ | IT and credential issuer: ___ |
| Execution identity | Actual Host/server/worker, OS account/security domain, tenant/service identity if delivered, shared identities and external MCP/browser identities: ___; attribution source: ___ | Integration / identity owner: ___ |
| Credential custody | Issuer, test-only credential ID, scopes, storage system/custodian, who can read/use it, injection or exposure path, rotation/expiry/revocation and residual copies: ___ | Identity / secret-store owner: ___ |
| Exceptions | Rule/task affected, reason, risk, narrower alternatives, approver, limited users/devices, end/review date, compensating controls and closure evidence: ___ | Security and business owners: ___ |
| Audit responsibility | Who collects, correlates, reviews and releases records; source access, retention/deletion, redaction, review cadence and missing-event handling: ___ | Audit and privacy owners: ___ |

**Delivered with scope:** the [approval guide](../protection/configuration.md#which-approval-am-i-giving) distinguishes OS/FinShield preparation, Agent tool confirmation and request/content approval on a supporting inspectable PII path. These approvals do not replace business authorization or grant each other's permissions. Host-network plugin defaults do not enable request/content approval.

**General guidance:** revocation must cover every grant recorded above. [Stopping a process](../protection/lifecycle.md#stop-disable-revoke-delete-and-uninstall) does not revoke a third-party token, undo a transaction or prove all descendants stopped. Removing a user from an agreed group is not proof of policy removal until the delivered mechanism and effective state are checked. Without evidence for running work, mark that effect **Unverified** and record the service owner's supported containment plan. Do not assume a pending-only cancellation stops an active task.

## Record the policy lifecycle {#policy-lifecycle}

Each row below is **Project-specific**: assign people, a supported interface and evidence before use. The table defines review and handover requirements; it introduces no commands, console menus, push protocol, alert engine or automatic recovery. Where no delivered route is established, mark the capability **Unverified** and keep it outside the accepted delivery scope.

| Stage | Decision and record to fill | Owner and acceptance evidence |
| --- | --- | --- |
| Create | Policy ID/revision: ___; task/resources/rationale: ___; relevant defaults and explicit overrides: ___; draft author/reviewer: ___ | Policy owner: ___; approved diff and supported schema/configuration source: ___ |
| Distribute | Exact artifact/revision and recipient cohort: ___; delivered channel and access/integrity controls: ___; delivery deadline and unavailable-device handling: ___ | Deployment owner: ___; delivered/failed/pending recipient record: ___. Central distribution/signature verification remains **Unverified** here |
| Activate | Platform/entry/version, prerequisites, selected configuration, authorization and restart/new-Host conditions: ___ | Endpoint/integration owner: ___; effective-state basis plus affected operation evidence: ___. A saved file or receipt alone is insufficient; follow [activation](../protection/configuration.md#activation-scope) |
| Change | Request/reason, affected permissions, identity/data risk review, approver, diff, exception and review date: ___ | Policy/security owners: ___; approval and affected [acceptance rows](acceptance.md): ___ |
| Update | Product/Agent/model/plugin/policy versions before/after: ___; compatibility cohort and promotion/hold criteria: ___; supported update method: ___ | Release owner: ___; version inventory, failures and repeated affected checks: ___ |
| Roll back | Trigger, last accepted available artifact/policy, backup, supported restore method, dependencies, required preparation/restart and residual work: ___ | Recovery owner: ___; effective state, business output and boundary evidence after restore: ___. No universal downgrade/snapshot interface is established |
| Access logs | Actual sources, reader/exporter roles, storage, retention/deletion, sensitive originals and access review: ___ | Audit/privacy owners: ___; access decision and sample correlation: ___. [Records](../protection/records.md) establish no universal retention/export UI |
| Alert | Observable events/source, severity thresholds, delivery channel, recipient/backup and acknowledgement deadline: ___; manual review if no delivered alert route: ___ | Security operations: ___; event-to-notification evidence: ___. Automatic fleet alerts remain **Unverified** here |
| Escalate and respond | Severity/impact, stop or hold authority, incident contact, response target, escalation path to support and approved recovery: ___ | Incident lead: ___; timeline, original errors, independent target state and redacted support record: ___ |
| Retire | End date, future launches, running tasks, third-party grants, retained files/logs/backups and supported deletion scope: ___ | Business/IT/identity/audit owners: ___; separate termination, revocation and cleanup evidence: ___ |

**General guidance:** review the smallest permission change that supports the task; keep author, approver and operator traceable. Record distribution, selection, preparation, runtime effects and observation time separately. An old Host's child or a new UI connection is not necessarily a new protected execution boundary. Existing connections and accepted remote work need their own evidence; no universal propagation deadline is established by this documentation.

**Project-specific:** after an incident, the named lead decides whether to hold rollout, use the agreed recovery path or request support. Preserve the original record and corrections; review only sanitized excerpts for public sharing. Credentials, customer data and sensitive security reports use the [support route](../getting-started/troubleshoot.md#get-help). Set service commitments in the delivery agreement rather than treating recommended response targets as an SLA.
