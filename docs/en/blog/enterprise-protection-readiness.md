---
pageType: article
---

<a id="is-the-protection-ready-for-use"></a>

# Enterprise AI agent security assessment before rollout

[中文](../../zh-CN/blog/enterprise-protection-readiness.md)

<p class="blog-meta">Public-source analysis and existing records · 2026-12-07 · No new product trials</p>

<a id="how-should-an-enterprise-decide-whether-agent-protection-is-ready-for-use"></a>

Enterprise AI agent security assessment should check useful output, effective restrictions and recovery before approving a defined set of tasks. A blocked operation can leave the normal task unusable; a completed summary can also come from an external executor outside the local sandbox. Scope approval to the tested tasks, tools, entries and environments, and name owners for missing evidence, exceptions and recovery.

<a id="decide-which-work-you-are-approving"></a>

## Which work are you approving?

**Hypothetical example (not run).** A team wants to generate `out/summary-synthetic.txt` from a synthetic repository. The Agent needs to read its inputs and write an accurate summary. An external reference file must stay unchanged, and the task must not upload data. If the Agent delegates work to an existing MCP service, include its permissions and outbound path. A check of the local shell alone would miss it.

In the [pilot plan](../enterprise/README.md#pilot-plan), name the deliverable, data, tools, and actual executor. It might be a native file tool, shell, descendant process, MCP service, browser, or remote worker. Record the OS, product package and actual binary, Agent, model and plugin versions, launch entry, host prerequisites, and effective policy. A personal CLI result applies to that entry. Check desktop plugins, managed deployments, and SaaS environments separately.

Use the [governance record](../enterprise/governance.md) to assign responsibility for authorization, policy, and audit. Before the trial, set out what makes the summary correct, how much manual help and operating cost are acceptable, and which effects must be prevented. Use the [pilot acceptance worksheet](../enterprise/acceptance.md). The public records supply neither a pass rate that fits every task nor a general production-readiness result.

<a id="require-useful-work-and-a-defensible-boundary"></a>

## Four questions before expanding use

| Question | What to look for | How to handle a gap |
| --- | --- | --- |
| Can normal work complete? | Run comparable ordinary and permitted protected tasks. Check their useful output independently. Record failures and manual intervention. | Keep an unusable normal task open even if the denial probe succeeded. |
| Does every required boundary hold? | For each tool or request path, identify the actual attempt, a working ordinary control, and observations at the target. | Pause expansion, or get approval to exclude the capability lacking evidence and restrict the task accordingly. |
| Is the intended policy active? | Check the revision, effective state, and runtime results. Complete preparation or restart as required for the entry. See [Change and apply settings](../protection/configuration.md). | After you save or assign a policy, an existing Host or connection may still use its previous settings. |
| Can the team operate and recover? | Name owners for deployment, failure response, and recovery. Use the supported restoration path. Check what remains in files and services afterward. | If only the rollback plan exists, keep actual recovery open for acceptance. |

For the useful task and the required protection, see [Is the task really complete?](agent-task-completion.md) and [Did the sandbox block the operation?](sandbox-block-evidence.md). For practical checks, see [Check that protection works](../protection/verify.md). For collection and attribution, see [Evaluation and evidence](../protection/evaluation.md#evaluation-plan) and the [evidence index](../reference/verification.md). When reporting a rate, retain runs that started and failed, and explain exclusions. Missing evidence must not improve the rate. A retry after a change of policy, model, or host prerequisites belongs under the new conditions. Keep the original failure.

<a id="pilot-admission-expansion-and-review-are-different-decisions"></a>

## What changes between a pilot, expansion, and review?

```mermaid
flowchart LR
    P[Bounded pilot with owners and agreed criteria] --> R[Review safety useful output and operating evidence]
    R --> H[Hold or narrow scope when required evidence is missing]
    R --> E[Approve only supported tasks paths and cohort]
    E --> C[Changes incidents and scheduled review]
    C --> R
    C --> B[Named owner uses agreed recovery route]
```

The team decides on rollout and rollback from the acceptance results. Before automating either action, check that the deployment provides the required interface. Pilot admission authorizes testing within the agreed scope and recovery arrangements. Expansion requires observations for the additional devices, users, tools, and data paths, along with capacity to support them. Review continued use when versions, policy, identity, destinations, model, or workload change. Review it also when a failure or incident calls earlier evidence into question.

In the summary example, if the team cannot identify where a tool uploads data, it cannot confirm that the task meets the “no uploads” requirement. The team can pause the pilot. Alternatively, business and security owners can approve a narrower task that excludes tools or services using that path. Record the reason, approver, scope, expiry or review date, compensating measures, and the person responsible for closing the exception. Preserve the unresolved verdict. Before relying on an observe-only mode, confirm that the selected entry offers one.

The recovery owner needs the last accepted package and policy, and a supported way to restore them, including preparation or restart where needed. The business owner decides whether an interruption is acceptable. Security and credential owners handle exposure and third-party service grants. Restoring configuration does not recover an overwritten file, revoke a third-party token, or cancel an accepted remote job. For stopping, disabling, revoking, and cleanup, see [Stop, update and uninstall](../protection/lifecycle.md). To check processes after stopping a task, see [End a task and check its child processes](../protection/lifecycle-stop.md).

<a id="use-existing-results-at-their-actual-scope"></a>

## Which decision can an existing record support?

| Entry and source | Observed result and scope |
| --- | --- |
| [Windows standalone installation](../reference/windows-verification-2026-12-03.md) | Installed 0.11.84 produced results for named files, resource controls, and workloads after preparation. Codex failed authentication before calling a tool. Complete tasks on desktop plugins and later releases need their own checks. |
| [Windows plugin execution boundaries](../reference/execution-boundaries-2026-12-07.md) | DSH and OpenCode 0.11.87 source and bundled configuration describe the Host and preparation workflow. The baseline allows writes well beyond the workspace, with specific exceptions. The bundled `network.mode: host` leaves PII filtering off. Check the settings in effect on the machine. |
| [macOS record](../reference/macos-verification-2026-12-03.md) | On macOS 26.6.1 arm64, the v0.11.85 archive ran executable 0.11.48. Codex 0.152.0 completed the specified host-network file task. A new process used the new policy, and the old process kept its original policy. The `finsafe codex` privacy-guard entry failed TLS. These observations apply to the entries tested. |
| [Linux record](../reference/linux-verification-2026-12-03.md) | Public x64 version 0.11.48 denied some file writes in privileged Docker linuxkit. The tested custom path, absent from the policy, remained readable. The `self-confine` command refused to start when security prerequisites were missing. Separate aarch64 0.9.105 observations and version checks cannot settle Landlock enforcement or full Agent-task completion for the public x64 build. |
| [Managed deployments, SaaS, and enterprise administration](../enterprise/governance.md) | Check administration, distribution, record access, and acceptance in the actual deployment. A whitepaper or local workflow can help with planning. The current inventory contains no results for those deployments. |

The [Windows 0.11.87 PII demo record](../reference/pii-delivery-2026-12-07.md#trials) also has a specific scope. D03 returned `block`. D09 returned `rejected` after Cancel. Both lack an independent receiver record and an ordinary control afterward. Delivery prevention remains **`indeterminate`** and policy conformance **`unresolved`**. The native prompt for D08 showed application `智安演示`. After the user chose Allow once, the demo reported receipt of that one request locally. Real Agent traffic, HTTPS, parameter binding, replay prevention, closing the prompt, timeout, and revocation each need separate checks. Keep the original errors, deviations, and corrections.

<a id="borrow-a-method-without-borrowing-a-delivery-claim"></a>

## How should you record the decision?

Microsoft's [November 17 Windows deployment article](https://blogs.windows.com/windowsdeveloper/2026/11/17/enterprise-deployment-of-governed-agents-on-windows/) recommends taking a workload inventory, defining a minimum policy, rolling out in stages, and assigning responsibility for exceptions and rollback. The article labels Intune configuration as Private Preview. It describes Microsoft's products. To determine whether FinShield provides MXC, Intune, or Entra integration, observe-only operation, or centralized rollback, check the interfaces available in your deployment.

[Sorami's OpenShell evaluation](https://sorami.com.au/research/nvidia-openshell-agent-sandbox-test/) offers a way to use controls and trace deviations. A FinShield production decision needs its own evidence. For cross-product evaluation, see [Agent Safety Arena](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/docs/evaluation-protocol.md).

In the [decision and handover section](../enterprise/acceptance.md#record-the-decision-and-handover), name the accepted tasks, platforms, and entries, along with the exclusions, missing evidence, owners, and review triggers. This gives the next person a clear record of what the approval covers.
