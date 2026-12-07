# Enterprise solutions

[中文](../../zh-CN/enterprise/README.md) · [Documentation](../README.md)

Define the pilot's tasks, resource boundaries, owners and acceptance evidence before agreeing to a rollout. Use the plan below, the [fillable acceptance worksheet](acceptance.md) and the [authorization and policy governance record](governance.md) to produce a reviewable project scope.

These are planning documents. This update adds no product, Agent, sandbox, performance, UI or native-confirmation test. A pilot plan is not a completed acceptance result.

## Read capability status correctly {#capability-status}

Use one of these labels for each management capability in a project record. A project agreement alone does not establish a delivered or verified feature.

| Label | Meaning and required basis |
| --- | --- |
| **Delivered with scope** | A released interface or documented local workflow is identified with its platform, entry, version and conditions. Keep observed results separate; this label is not a fleet-wide acceptance claim |
| **Project-specific** | Parties must name the owner, supported delivery method, scope and acceptance basis in the project agreement. Availability remains open until confirmed |
| **General guidance** | A recommended organizational practice, not a FinShield feature |
| **Unverified** | The required delivered interface, applicable version or outcome is not established by the cited public evidence. This does not mean unsupported |

## Needs to discuss

| Your situation | What the assessment needs to confirm |
| --- | --- |
| Multiple teams use different Agents | Agent form, platform versions, existing integration routes and compatibility requirements |
| You need consistent security management | Policy scope, permission ownership, change processes and available delivery capabilities |
| Work involves sensitive information | Data paths, network conditions, detection or redaction needs and retention requirements |
| You want protection in your own product | Host responsibilities, available interfaces, version constraints, licensing and validation scope |
| You want evidence before adoption | Pilot environment, representative tasks, acceptance criteria and evidence requirements |

These are questions for a solution discussion. Supported platforms, features, deployment options, licensing and services need confirmation for the customer environment and delivered release. Personal-edition capabilities or one plugin's test results do not establish the full enterprise delivery commitment.

## Enterprise AI governance reference

The [enterprise information security governance whitepaper](../resources/agent-security-governance.md) covers risk identification, layered architecture, implementation planning and FinShield practice. Read online or download the November 2026 PDF. Product and test descriptions retain their stated version and environment scope; delivery follows the agreed solution.

## Define a pilot {#pilot-plan}

**General guidance:** start with a bounded task and synthetic data, then expand only after the agreed acceptance review. Record Windows, macOS and Linux separately, even when the business task is the same. Do not infer a desktop/plugin or managed/SaaS result from a personal CLI result.

Copy and fill this plan. Every row is **Project-specific**; blanks mean undecided, not accepted. Use roles below as placeholders and assign named people and backups before the pilot starts.

| Input | Fill in before approval | Accountable role |
| --- | --- | --- |
| Objective and schedule | Project ID: ___; business outcome: ___; start/end and review dates: ___; excluded tasks/data/systems: ___ | Business owner |
| Environment | Separate Windows / macOS / Linux rows with OS/build/architecture, device count, hardware/VM/container, network/proxy/TLS conditions and required privileges: ___ | IT owner |
| Product and execution entry | Package and actual executable versions, Agent/model/plugin versions, CLI/Desktop/IDE/managed entry, execution Host, tools, descendants, local/external MCP and browser paths: ___ | Integration owner |
| Representative tasks | Task IDs, inputs, acceptable outputs, allowed work, prohibited effects, baseline and failure/recovery cases: ___ | Business and security owners |
| Participants | User roles, cohort sizes, representative devices, training, accessibility needs, feedback route and replacement contacts: ___ | Pilot lead |
| Resources and authorization | Read/write/deny paths, resolved shared Git metadata, domains/services/methods required, test accounts, credential custodian, CPU/RAM/storage, model access and budget payer: ___ | Data, identity and IT owners |
| Effective settings | Selected policy ID/revision, relevant defaults/overrides, required preparation, restart/activation conditions, evidence source and degraded/unavailable controls: ___ | Policy owner |
| Evidence and acceptance | Worksheet owner, fixed task set, thresholds, repetitions, capture locations/access/retention, review date and signatories: ___ | Acceptance lead |
| Delivery and support | Deliverable inventory, platform/entry/version scope, installation/configuration/training/support responsibilities, service hours, escalation contacts and exclusions: ___ | Project leads on both sides |
| Exit and recovery | Stop/hold triggers, last accepted package/policy, backup and restore owners, credential revocation, evidence retention and cleanup responsibilities: ___ | Operations and security owners |

For the resource row, record required remote service permissions separately from local file/network rules. A domain allowlist does not by itself restrict database rows or authorize a business transaction. Review the [execution and data-flow boundaries](../architecture/README.md) before assigning owners.

### Choose representative work

**General guidance:** the following are planning examples, not verified recipes. Select the actual tasks and supported entry from [task permissions](../protection/file-access.md#task-permissions), [Agent integration](../agents/README.md) and [compatibility](../agents/compatibility.md).

| Candidate task | Useful output to agree | Boundary and failure case to include in the plan |
| --- | --- | --- |
| Code review | Review of a fixed disposable repository; no source edits | Read-only sources; shared Git metadata and external tools; unavailable dependency |
| Project edit | A specified change in a disposable branch with an agreed check | Writable workspace, protected original fixture, dependency access and partial output after interruption |
| Office analysis | A report from synthetic input files in a named output directory | Read-only inputs, excluded directories, outbound text policy and an incorrectly blocked legitimate operation |

The pilot lead proposes a small technical cohort, then representative users. Expansion is **Project-specific**: require the signed worksheet, no unresolved critical boundary violation, support capacity and a documented recovery path. Cohort sizes, deadlines and acceptance thresholds are not product defaults. A required unverified control must be resolved or explicitly excluded before approval; do not silently count it as a pass.

### Confirm delivery boundaries

**Project-specific:** attach a delivery inventory with an owner and evidence link for each promised item. For a managed deployment, name the actual administration, distribution, execution and audit interfaces before writing operating steps. If these are unavailable, retain **Unverified** in the [governance record](governance.md); use only the documented local workflow for an agreed local pilot.

**Delivered with scope:** public [configuration and activation](../protection/configuration.md), [session lifecycle](../protection/lifecycle.md) and [records](../protection/records.md) guides describe their named local entries and versions. They do not establish centralized administration, immediate revocation, automatic backup, an SLA or a universal rollback operation. A successful save, a CLI check or a whitepaper diagram alone cannot establish enterprise acceptance.

## Reuse existing guides and evidence

This inventory was reviewed for [#128](https://github.com/finogeeks/finsafe/issues/128) on December 7, 2026 (Asia/Shanghai). Keep detailed procedures and historical measurements with their existing owners.

| Foundation | Reuse here; incremental gap filled by this package |
| --- | --- |
| Governance whitepaper, chapters 4 and 6 | Planning and governance context; the plan and worksheets make project responsibilities fillable without upgrading publication claims to delivery promises |
| [#102](https://github.com/finogeeks/finsafe/issues/102) and [#105](https://github.com/finogeeks/finsafe/issues/105) | [Activation and approval boundaries](../protection/configuration.md), [stop/retention/revocation distinctions](../protection/lifecycle.md); governance links these procedures instead of adding new commands |
| [#123](https://github.com/finogeeks/finsafe/issues/123) and [#124](https://github.com/finogeeks/finsafe/issues/124) | [Product selection](../overview/README.md), [architecture](../architecture/README.md), [setup](../getting-started/install.md) and [task checks](../protection/verify.md); pilot inputs select the applicable route |
| [#125](https://github.com/finogeeks/finsafe/issues/125) | [Evaluation rules](../protection/verify.md#evaluation-plan) and [evidence index](../reference/verification.md); the acceptance worksheet adds project decisions, not a replacement evidence protocol |
| [#126](https://github.com/finogeeks/finsafe/issues/126) and [#127](https://github.com/finogeeks/finsafe/issues/127) | [PII/approval evidence](../reference/pii-delivery-2026-12-07.md) and [tool/activation/performance review](../reference/execution-boundaries-2026-12-07.md); preserve indeterminate delivery, missing real-Agent/TLS observations, worktree and metric limits |

### Method references

**General guidance:** Microsoft's [enterprise deployment article](https://blogs.windows.com/windowsdeveloper/2026/11/17/enterprise-deployment-of-governed-agents-on-windows/) informs the inventory, limited cohorts, minimum policy and recovery planning. Cloudflare's [sandbox authorization article](https://blog.cloudflare.com/sandbox-auth/) informs separating workload identity, credential custody and outbound decisions. These are methods from other products. They do not establish FinShield integration with Intune/Entra, credential injection, dynamic policy replacement or an observation-only mode.

## Understand the product and evidence

- [Product introduction](../overview/README.md): positioning, integration routes and platform scope.
- [Protection guide](../protection/README.md): protected objects, effective defaults and limits.
- [mechanisms and evaluation archive](../reference/whitepaper.md): technical context and scoped evaluation results.
- [Agent Safety Arena](https://safety.finaios.ai/): public recordings, conditions and results. A test record describes its own environment and does not replace acceptance in your environment.

## Engagement process

Start with the Agents and operating systems your team uses, the data to protect and the questions to validate. Both sides can then agree on a pilot environment and acceptance criteria. Representative tasks should check that allowed operations succeed and prohibited operations are blocked. Record incompatibilities or missing features in the pilot findings before agreeing on delivery, licensing and support.

```mermaid
flowchart LR
    A[Discuss requirements] --> B[Assess environment]
    B --> C[Validate a pilot]
    C --> D[Confirm the solution]
    D --> E[Delivery and support]
```

## Contact us

To request a demonstration, discuss an enterprise solution or explore an integration, contact **[contact@finogeeks.com](mailto:contact@finogeeks.com)**.

Include your company or team, use case, operating system, Agent name and version, expected scale and the questions you want to validate first. An initial enquiry does not need customer records, secrets or real sensitive conversations.

**Project-specific:** confirm deployment guides, supported management interfaces, authorization procedures and operations material in the delivery inventory. Start with [development and integration](../development/README.md) for public interfaces, or [installation](../getting-started/install.md) for personal use.
