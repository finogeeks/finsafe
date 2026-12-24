---
pageType: capability
---

<a id="enterprise-solutions"></a>

<a id="solutions--pilots"></a>

# Enterprise AI agent security: plan a FinShield pilot

[中文](../../zh-CN/enterprise/README.md)

Plan enterprise AI agent security around a task your team needs to complete, the resources it may use and the effects it must prevent. For a FinShield pilot, agree on the Agent, operating system, execution entry and acceptance evidence before confirming delivery, licensing and support.

For a code review, the deliverable might be review comments on a particular revision, with the source left intact. Name the person who will judge the result. Personal CLI, desktop plugins and managed services can execute the same task differently, so evaluate each platform and entry separately.

<a id="needs-to-discuss"></a>

## Define a pilot {#pilot-plan}

Start with synthetic data and a small technical group, then involve representative users. Copy the table, enter each project decision and name the person responsible and their backup. Leave open decisions for both parties to resolve.

| Item | What to agree | Owner and decision |
| --- | --- | --- |
| Objective and dates | Project ID, business outcome, start, end and review dates, excluded tasks, data and systems. | Business: ___ |
| Environment | Windows, macOS or Linux version, build and architecture, device count, hardware, VMs or containers, network, proxy, TLS and privileges. | IT: ___ |
| Product and entry | Package and actual executable versions, Agent, model and plugin versions, CLI, desktop, IDE or managed entry, execution Host, tools, children, local or external MCP and browser. | Integration: ___ |
| Task | Task ID, inputs, acceptable output, allowed operations and prohibited effects. Define an ordinary baseline and how to check failure and recovery. | Business and security: ___ |
| Participants | Roles, cohort sizes, representative devices, training, accessibility, feedback channel and backup contacts. | Pilot lead: ___ |
| Resources | Readable, writable and forbidden paths, resolved shared Git metadata, required domains, services and methods, test accounts and credential custodians, CPU, memory, storage, model access and who pays. | Data, identity and IT: ___ |
| Policy | Policy ID, revision, defaults and overrides, preparation or restart requirements, proof of activation and degraded or unavailable controls. | Policy: ___ |
| Acceptance | Fixed tasks, thresholds, repetitions, where to collect evidence, access and retention, review date and signatories. | Acceptance: ___ |
| Delivery and support | Platform, entry, version and evidence for each commitment. Who installs, configures, trains and supports, service hours, escalation contacts and exclusions. | Both project leads: ___ |
| Pause and exit | Conditions for pausing rollout, last accepted package and policy, who restores backups, revokes credentials, retains evidence and handles cleanup. | Operations and security: ___ |

### Choose representative work

| Example | Useful output | What else to check |
| --- | --- | --- |
| Code review | Review comments on a fixed, disposable repository. | Keep source read-only. Check shared Git metadata, external tools and what happens with a missing dependency. |
| Project edit | The requested change and agreed checks on a disposable branch. | Name the writable workspace, protect the original sample and record dependency access and partial output after interruption. |
| Office analysis | A report from read-only synthetic input in a separate output directory. | Exclude unrelated directories. Check outbound text handling and whether ordinary work is blocked. |

Choose an actual entry using [Task permissions and file access](../protection/file-access.md#task-permissions), [Agent integration](../agents/README.md) and [compatibility](../agents/compatibility.md). For a shared policy, check each team's Agent and version. For sensitive information, trace the services that receive data and agree on detection, masking and retention. Allowing a domain does not limit database rows or authorize a transaction. Record remote permissions with the service owner.

<a id="confirm-delivery-boundaries"></a>

## Read capability status correctly {#capability-status}

| Project label | What to record |
| --- | --- |
| **Delivered with scope** | Identify a released interface or documented local workflow, platform, entry, version and conditions. Attach any measured result for that scope separately. |
| **Project-specific** | Name the owner, delivery method, scope and acceptance evidence. A signed plan alone does not establish availability. |
| **General guidance** | An organizational practice the team can adopt, such as starting with a small cohort. |
| **Unverified** | Public evidence has yet to establish the required interface, version or outcome. Confirm support for the proposed deployment. |

For integration into your product, confirm [Host responsibilities and data flow](../architecture/README.md), interfaces, versions and licensing. For a managed deployment, identify who supplies the management, distribution, execution and audit interfaces. For a local pilot, follow the applicable entries in [Change and apply settings](../protection/configuration.md), [Stop, update and uninstall](../protection/lifecycle.md) and [Records and diagnostics](../protection/records.md).

<a id="enterprise-ai-governance-reference"></a><a id="reuse-existing-guides-and-evidence"></a><a id="method-references"></a><a id="understand-the-product-and-evidence"></a>

## When to expand the pilot

Assign owners in [authorization and policy governance](governance.md). Record useful work and prohibited effects in the [acceptance worksheet](acceptance.md). Before expanding, obtain signatures, resolve critical boundary violations, confirm support capacity and document how to recover. Resolve missing evidence for a required control or explicitly exclude it. Both parties set cohort sizes, dates and thresholds.

Use [product selection](../overview/README.md), [protection](../protection/README.md) and [Check that protection works](../protection/verify.md) to select an entry. Use [Evaluation and evidence](../protection/evaluation.md#evaluation-plan) to assess [published records](../reference/verification.md). [Historical evaluations](https://github.com/finogeeks/finsafe/blob/f7f9c4194cf0188d8b9e9990551a04f124a62ee1/docs/en/reference/whitepaper.md) and [Agent Safety Arena recordings](https://safety.finaios.ai/) provide comparisons.

Chapters 4 and 6 of the [governance whitepaper](../resources/agent-security-governance.md) cover pilot planning and deployment. The publication includes the full HTML edition and original PDF. [Microsoft's deployment article](https://blogs.windows.com/windowsdeveloper/2026/11/17/enterprise-deployment-of-governed-agents-on-windows/) covers inventories, small cohorts, minimal policies and recovery. [Cloudflare's sandbox authorization article](https://blog.cloudflare.com/sandbox-auth/) distinguishes workload identity, credential custody and outbound decisions. Confirm separately whether FinShield supplies any required Intune or Entra integration, credential injection, live policy replacement or observe-only mode.

## Engagement process

Agree on the pilot environment and acceptance criteria. Record incompatible entries or missing features before confirming deliverables, licensing and support.

```mermaid
flowchart LR
    A[Discuss requirements] --> B[Assess environment]
    B --> C[Validate a pilot]
    C --> D[Confirm the solution]
    D --> E[Delivery and support]
```

## Contact us

For a demo, pilot or integration enquiry, email [contact@finogeeks.com](mailto:contact@finogeeks.com). Include your team, use case, operating systems, Agent names and versions, expected scale and the first question you want to test. Keep customer information, secrets and sensitive conversations out of the initial enquiry.

Confirm deployment instructions, supported management interfaces, authorization procedures and operations materials in the delivery inventory. Developers can start with [development and integration](../development/README.md). For personal use, see [installation](../getting-started/install.md).

> **Limits**
>
> - The [PII delivery and approval record](../reference/pii-delivery-2026-12-07.md) identifies indeterminate delivery and missing real-Agent or TLS observations. Check the request route in your pilot.
> - The [tool, activation and performance record](../reference/execution-boundaries-2026-12-07.md) identifies the entries, worktree boundaries and measurement conditions it covers. Central management, immediate revocation, automatic backups, general rollback and service commitments each require their own delivery evidence.
