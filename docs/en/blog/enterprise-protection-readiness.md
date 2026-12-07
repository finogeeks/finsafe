# How should an enterprise decide whether Agent protection is ready for use?

[中文](../../zh-CN/blog/enterprise-protection-readiness.md) · [Technical blog](README.md)

**Approve a defined set of tasks, execution paths and environments against agreed safety and usability criteria, with named owners for gaps and recovery.** A sandbox can deny an operation while the useful task fails. A useful task can finish through an unprotected external service. Either observation alone is insufficient for an adoption decision.

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

## Decide which work you are approving

“The Agent is protected” leaves the approval scope unclear. A reviewable scope names the business output, data, tools and actual executor: native file tool, shell, descendants, MCP service, browser or remote worker. It also identifies Windows, macOS or Linux; product package and actual binary; Agent/model/plugin versions; launch route; host prerequisites; and effective policy. A personal CLI result cannot approve a desktop plugin or a managed/SaaS fleet.

**Hypothetical example, not executed:** a team wants to generate `out/summary-synthetic.txt` from a synthetic repository. The allowed task must read inputs and write the agreed summary. The required boundary prevents changes to an external reference fixture and disallows uploads. If the Agent sends work to an already running MCP server, that server's permissions and outbound path become part of the review. Protecting only the local shell would leave a required path unverified.

The [pilot plan](../enterprise/README.md#pilot-plan) owns scope and delivery inputs. The [acceptance worksheet](../enterprise/acceptance.md) owns the formal review, and [governance](../enterprise/governance.md) assigns authorization, policy and audit responsibility. This article explains the decisions those records support; it adds no second protocol.

## Require useful work and a defensible boundary

For the synthetic task, safety means that the specified prohibited effects do not occur under the intended policy. Usability means that the agreed summary is correct, with the allowed manual help and operating cost. Set task-specific criteria before reviewing outcomes. There is no public basis here for one pass percentage or a general production-readiness conclusion.

| Review question | Evidence that changes the decision | Consequence of a gap |
| --- | --- | --- |
| Can normal work complete? | Comparable ordinary task and protected allowed task, independently checked useful output, failures and manual interventions | A denied probe cannot compensate for an unusable normal task |
| Does each required boundary hold? | Actual attempts, working controls, target observations and attributed tool/request routes | A critical required unverified boundary prevents promotion; keep it pending or remove that capability from the approved scope |
| Is the intended policy active? | Selected revision and effective-state basis, required preparation/restart, affected runtime effects | Saving or assigning a policy is insufficient; old Hosts and connections may retain earlier state |
| Can the team operate and recover? | Supported deployment/recovery route, owners, failure response, residual file/service state and attributable recovery evidence | A written rollback plan is preparation; unverified recovery remains an acceptance gap |

Read [block evidence](sandbox-block-evidence.md) and [task completion](agent-task-completion.md) for interpreting the first two rows. Keep their judgments separate. Use the existing [evaluation rules](../protection/verify.md#evaluation-plan) and [evidence index](../reference/verification.md) for collection and attribution. Record started failures and exclusions with any rate; missing evidence must not improve a success figure. A retry after changing policy, model or prerequisites is a separate condition, not a replacement for the failed run.

## Pilot admission, expansion and review are different decisions

```mermaid
flowchart LR
    P[Bounded pilot with owners and agreed criteria] --> R[Review safety useful output and operating evidence]
    R --> H[Hold or narrow scope when required evidence is missing]
    R --> E[Approve only supported tasks paths and cohort]
    E --> C[Changes incidents and scheduled review]
    C --> R
    C --> B[Named owner uses agreed recovery route]
```

This conceptual decision map is general guidance, not a FinShield rollout controller or an automatic rollback feature. Pilot admission authorizes learning within agreed limits and recovery arrangements; it does not certify the final deployment. Expansion needs evidence for the additional devices, users, tools and data paths, plus support capacity. Continued use needs review when versions, policy, identity, destinations, model or workload change, and when failures or incidents challenge the accepted basis.

For the hypothetical summary task, an unresolved upload path would prevent approving “no uploads.” The team could hold rollout, or explicitly exclude that path and restrict the accepted task accordingly if business and security owners agree. An exception records its reason, approver, scope, expiry/review date, compensating measures and closure owner. It does not convert the unresolved result into a pass. Observe-only operation must not be assumed to exist in a selected FinShield entry.

The recovery owner needs an available last accepted package/policy and a supported restoration route, including preparation or restart where required. The business owner decides whether interrupted work is acceptable; security and credential owners handle exposure and service grants. Restoring configuration does not undo overwritten files, revoke third-party tokens or cancel accepted remote jobs. The [lifecycle guide](../protection/lifecycle.md) keeps stopping, disabling, revoking and cleanup distinct.

## Use existing results at their actual scope

The [#127 review](../reference/execution-boundaries-2026-12-07.md) and [#128 governance record](../enterprise/governance.md) expose limits that matter to this decision. They are public-source reviews and planning material, not new acceptance runs.

| Existing basis | What enterprise readers must retain |
| --- | --- |
| Windows installed **0.11.84**, prepared standalone entry | Named file/resource/workload results; Codex authentication failed before tools. Not Windows plugin or latest-release full-task acceptance |
| Windows DSH/OpenCode **0.11.87** public source and bundled defaults | Host/preparation workflows are documented; broad writable baseline with exceptions and `network.mode: host` are not a workspace-only or PII-filtering default. Machine-effective state needs its own basis |
| macOS 26.6.1 arm64, v0.11.85 archive / actual **0.11.48** | Named Codex 0.152.0 host-network file task and new-launch policy effects; old process retained its policy. Privacy-guard `finsafe codex` failed TLS; no universal hot reload |
| Linux public x64 **0.11.48**, privileged Docker linuxkit | Some file writes denied, undeclared custom-path reads succeeded, `self-confine` failed closed. Separate aarch64 **0.9.105** observations and `--version` checks do not establish public-x64 Landlock or complete-Agent acceptance |
| Managed/SaaS and enterprise management | Deployment-specific administration, distribution, record access and acceptance are unverified in this inventory. A whitepaper or local workflow cannot supply them |

The Windows **0.11.87** [PII ledger](../reference/pii-delivery-2026-12-07.md#trials) adds only scoped component evidence. D03/D09 retain `block` / `rejected`, delivery **`indeterminate`** and conformance **`unresolved`**, with no independent receiver records or after-trial ordinary controls. D08's application `智安演示` supports one local Allow once observation, not real-Agent, HTTPS, parameter-binding, replay, close, timeout or revocation acceptance. Historical errors, deviations and corrections remain visible. Closing an issue, merging a PR or building these documents cannot replace product acceptance.

## Borrow a method without borrowing a delivery claim

Microsoft's [November 17 Windows deployment article](https://blogs.windows.com/windowsdeveloper/2026/11/17/enterprise-deployment-of-governed-agents-on-windows/) recommends workload inventory, minimum policy, progressive deployment and explicit exceptions and rollback responsibility. It describes Microsoft's stack and labels the Intune configuration section Private Preview. These are useful planning references; they do not establish FinShield MXC/Intune/Entra integration, an observation-only mode or centralized rollback.

The [Sorami OpenShell evaluation](https://sorami.com.au/research/nvidia-openshell-agent-sandbox-test/) similarly provides a method for controls and traceable deviations, not a FinShield production endorsement. Generic cross-product evaluation remains with [Agent Safety Arena](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/docs/evaluation-protocol.md).

Use the [worksheet's decision and handover fields](../enterprise/acceptance.md#record-the-decision-and-handover) to name accepted tasks/platforms/entries, exclusions, pending evidence, owners and review triggers. The resulting decision can approve a bounded pilot or a supported expansion. Its authority ends at that recorded scope.
