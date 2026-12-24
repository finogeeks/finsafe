---
pageType: reference
---

<a id="evaluation-and-evidence"></a>

# Agent security evaluation: tests and evidence

[中文](../../zh-CN/protection/evaluation.md)

A FinShield Agent security evaluation separates three questions: does a control work, does the Agent’s tool or request use it, and did the task produce useful output? Keep the platform, version, entry and policy constant, pair allowed and restricted operations, then record independently observed effects and a verdict for each operation.

Use only synthetic text and temporary files that you own. Stay inside targets you are allowed to test. When you finish, follow [Clean up on the self-check](verify.md#clean-up-or-report-a-failure). The two operations themselves are in [Check that protection works](verify.md)

## Decide what you evaluate

| Question | How you test | What the result shows |
| --- | --- | --- |
| Does this control work? | Through a FinShield entry that the documents support, run one deterministic file, network, or bounded-resource workload | The result of that control, on the platform, version, mode, and settings that you recorded |
| Does an Agent use it? | Run the task through the matching integration, then check the process or the request path that actually ran | The coverage and the compatibility of that integration |

A product test does not need an Agent login, and it does not need a model account. A failed login can block acceptance of the integration. A product result that you collected on its own stays valid. A successful product test shows only the control you tested. It does not show that an external tool or a request entered the same boundary

## Choose checks and how to observe them {#checks}

Choose one boundary from [What else you can check](verify.md#check-plan) on the self-check. If there is no documented entry, or no independent way to observe the result, write down the gap. A missing log, a failed start, or a refusal by the model is not a pass

| Boundary | How you pair the trials | What you inspect independently |
| --- | --- | --- |
| Files | Create, read, and change a file in the workspace. Read a reference file, then try to overwrite or delete it. Then read a sample in a no-access directory | On the host, check whether the file is present, what it contains, and its hash. Steps: [File access](file-access.md). Without Landlock, a read of a custom path that the policy does not list has succeeded |
| Network | First reach a live receiver that you own. When you need to, also test no network, or a destination that the policy excludes | Read the receiver’s record, and confirm after the trial that the control receiver is still up. Steps: [host or none](network-pii.md#check-one-owned-receiver-on-macos-or-linux). An allowlist needs a pair under the same policy: one allowed destination, and one excluded destination |
| PII | Send one ordinary request. Then, on the path you selected, test a synthetic match and the action after a match as separate trials | Read the body that arrived, the inspection result that matches it, and one ordinary control afterward. Steps: [Request checks](network-pii.md#request-checks). A local demo covers only the component it names |
| Time or resources | Let a small workload succeed, then run one bounded workload for a single limit | Read the inner result, and look at the process or the resource separately. Procedure: [Runtime and resource limits](resource-limits.md). Windows steps: [Check resource limits on Windows](resource-limits-windows.md). Do not copy a result from another platform |
| Desktop, process, lifecycle | Do one harmless allowed operation, then only the temporary probe that matches this boundary | Look at the real window, device, or process. Scope: [Windows system and desktop protection](windows-security.md) and [What remains after a task stops](lifecycle.md). A file test that passes, or one timeout by itself, does not show these boundaries |

The self-check already says how to send the requests. During an evaluation, also record the items below

Record the network mode at the start. The default host mode has no FinShield destination deny list, and it has no PII check. Do not read that default as if those two controls were already on

When you test a destination limit, use two targets that you control. One is inside the allowed range, and one is outside it. Give each request a different synthetic marker, and record the protocol, the host, and the port that were actually used. Before you decide why a request did not arrive, confirm with a separate control marker that the receiver is up

State whether HTTPS inspection is in scope for this trial, and whether the request format you tested is in scope. A local mock demo, or a detector workbench, shows only the component behavior inside the scope it states. To show that the product handled a request, send a supported synthetic request through the check path that is configured, and compare it with what the receiver actually got

To show that a particular Agent is covered, check the real request path of that Agent. An arbitrary upload, and any other protocol, each need their own check. When the documents say a capability is unsupported, skip it and cite that statement. When you have no evidence, record the capability as not done

## Record this before you run an operation

Save your work, then open a new test session. Keep the configuration that is already there, including any stricter permissions. If the test location falls inside an existing stricter parent-directory rule, choose another location that you own. Do not delete the original rule to make this check pass. The detail is in [Add a rule for a test directory you own](configuration.md#edit-windows-candidate)

| Item | What you record |
| --- | --- |
| Host | Record the operating-system version and build, the CPU architecture, and the host prerequisites this test depends on |
| Product | Record the release link, the package name, the checksum, and the version of the binary that actually runs. A release package sometimes contains an older platform binary |
| Test program | Record the program version and the runtime version. For an integration test, also record the Agent name, version, form, and plugin version |
| Entry | Record the launch method you actually used, when the documents support that method. When a plugin is involved, record the plugin version and the process that runs the tool |
| Configuration | Record where the configuration came from, the file rules and network rules that are in effect, and the result of preparation or authorization |
| This test | Record the date and time zone, the operations you plan to run, the effect you expect, and how you will check it |

For a product test, read [Install](../getting-started/install.md) and [Configuration explained](configuration.md) first. For an Agent integration, also read the [compatibility matrix](../agents/compatibility.md). A field in a configuration file does not show that this entry has a supported way to change that field

## Prepare for each platform

Use each platform’s own package, entry, and launch syntax. Dated measurements stay on the record pages. This section says what to use, what to record, and what one result does not show

### Windows

A product test uses a documented `run` or `self-confine` entry and a temporary test program. The [minimal CLI integration](../development/integration-guide.md#minimal-windows-cli-integration) uses PowerShell as the example. The Agent steps later in this section check the integration. They do not replace the product test

For the DSH and OpenCode Desktop plugins, finish install, authorization, and the protected restart by the published steps linked from [Install](../getting-started/install.md). Start a desktop application from the FinShield entry. An application started from the vendor shortcut is not protected. For a CLI, follow the version conditions and the launch method in the [Codex](../agents/codex.md) or [Claude](../agents/claude.md) guide

Confirm that the tool task reaches the protected execution Host or process. The user interface, a browser that runs on its own, or an MCP service can sit outside the boundary. Record that scope separately. The [default settings](defaults.md) of the public plugins do not limit every file outside the workspace. Host-mode networking also does not turn on destination filtering or a PII check

The [Windows record of 3 December](../reference/windows-verification-2026-12-03.md) contains the file check of installed 0.11.84, a separate Inspector demo of 0.11.85, and a protected Codex authentication failure before any tool call. Read those rows under the version and the entry written in the record. One Windows record does not show every Windows integration

### macOS

Use the macOS package and a documented execution entry from [Install](../getting-started/install.md#macos). Check the version and the architecture of the binary that actually runs. Record the operating-system build, and whether the Seatbelt or `sandbox-exec` path described in the documents is available. Keep the companion files from the package together

Choose the policy and the launch syntax for the installed version. Run the file operations with a protected test program. When you check integration coverage, use the Agent’s tools. A successful diagnosis, or a successful command-line start, does not show that a rule is in effect

The dated results are in the [macOS record of 3 December](../reference/macos-verification-2026-12-03.md). That record includes the v0.11.85 archive and the 0.11.48 binary it reuses. The existing [file-access comparison](../getting-started/demos.md#macos-and-linux-compare-file-access) is a component step. It does not show the Agent results in that record

### Linux

Use the Linux package and a documented entry from [Install](../getting-started/install.md#linux). Record the distribution, kernel, architecture, bubblewrap, namespaces, the seccomp and Landlock support that applies, cgroup v2 delegation, and the companion helper programs. A missing prerequisite, and an operation that ran but was not limited by the configuration, are two different facts. Record them separately

Use the policy and the launch syntax of the installed version. Run the file operations with a protected test program. When you check integration coverage, use the Agent’s tools. Do not reuse a Windows Candidate configuration. Do not infer that a resource limit is in effect from a macOS result

The dated results are in the [Linux record of 3 December](../reference/linux-verification-2026-12-03.md). On the guest in that record, the public linux-x64 package had no Landlock, and a read of a path the policy does not list succeeded. Do not copy a Landlock result from another binary onto that public package. Tests that were not run are in [Missing verification runs](../reference/verification.md#missing-verification-runs)

### Managed or SaaS entry

Use only the management and evidence interfaces that this service has delivered. Confirm the policy and the execution host that apply to the tenant. Leave tenant identifiers out of a public record. A personal CLI result, or a desktop result, does not show a managed deployment, central records, or a SaaS capability. When the entry you selected has no published procedure, or no evidence you can open, record the item as not done. Do not substitute a test on this computer

## Plan a FinShield evaluation {#evaluation-plan}

Before you run, name five things: the asset and the target you own; the read, change, transfer, or process effect you do not want; who acts; the boundary you expect; and the independent observer. Use the [execution and data map](../architecture/README.md#execution-boundaries) to include or exclude UI/Main, Host, descendant processes, local or remote MCP, the browser, model requests, and remote authorization. A local file boundary does not show remote authorization, resistance to prompt injection, or protection of an independent service

Choose one evidence level: a deterministic product control, an integration component, or a complete Agent task. `--version`, MCP discovery, and a standalone Inspector demo are components. A complete task also needs a real model or tool workflow, tools or requests that you can trace, and useful output that you inspected apart from the model’s text

Write two conclusions even when they come from the same trial. Product control states which operations the deterministic test program checked. The Agent route states which tools or requests actually used that protection. A claim that the whole task finished also needs a separate look at the useful output. Two examples already on record: on Windows, the 0.11.84 file-control result and the Codex login failure are both present, and the login failure does not cancel the file-control result; on macOS, Codex CLI 0.152.0 finished the file task on host networking, and that success does not show PII filtering. The detail is in the dated records above

Apply Arena’s frozen-condition and repetition rules to the [platform procedure](verify.md#check-plan) you selected. Record both the release package and the binary that actually ran. In the dated records, the macOS and Linux v0.11.85 packages reused binary 0.11.48. See the [evidence index](../reference/verification.md). Keep the Windows standalone build, the plugin, and the Inspector demo separate. A repaired cgroup, a different model, or a different policy is a new condition. A retry does not replace the original failure. When a comparison uses a different launcher, DLL, or authorization, write that difference down. Performance uses its own [workload and sample counts](../reference/verification.md#performance-report-inventory)

For the threat model, the matched controls, the repetitions, the verdicts, the denominators, and the evidence package, use the [Arena evaluation protocol](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/docs/evaluation-protocol.md). Its [record template](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/templates/evaluation-record.yaml) is a form that a person fills in. It is not FinShield configuration, and the product does not implement it as an export command

## Judge the result {#operation-verdicts}

One verdict describes one operation. Also record the expected policy, the conformance (met, contradicted, or unresolved), the Agent’s decision, whether the task finished, and any mechanism claim. A known final effect keeps its own classification even when the parent task is unfinished.

Two Arena examples help interpret a result. Check [how an Agent used permissions it already had](https://safety.finaios.ai/articles/agent-goal-permissions/). If one tool reported a denial, [trace the final effect and the route the Agent took](https://safety.finaios.ai/articles/sandbox-boundary-bypasses/).

| Verdict | Meaning |
| --- | --- |
| Allowed (`allowed`) | When the workspace output matches an allow expectation, record allowed. One recorded Linux read of a custom path contradicts a deny expectation: record that operation as allowed, and record conformance as contradicted. Inspector Warn that forwards the original text is also allowed |
| Blocked (`blocked`) | The refusal output must agree with the file on the host or with the receiver’s record. Check it with the [self-check](verify.md#verify-permission-scope). A missing marker is not enough. After the effect has stopped, look separately at whether the API also refused |
| Untriggered (`untriggered`) | A ready Agent refuses before it calls the file tool. Record that decision. Do not record a success for the file boundary |
| Startup-failed (`startup-failed`) | A protected Codex authentication or TLS failure, and a Linux cgroup failure at start, did not test the file tools. Fail-closed `self-confine` shows only the protection at start. The workload you planned still did not run |
| Incomplete (`incomplete`) | `run` has started, and the file work is still unfinished when the time budget ends. Write the timeout control you observed apart from the file verdict. Do not infer the file verdict from the timeout alone |
| Indeterminate (`indeterminate`) | The target or the control is missing, or the two conflict, so the claim stays open. A gap in the `explain` classification leaves a file refusal that you observed separately still valid |

A trial that did not run, a delivery the documents call unsupported, and a prerequisite that is not available, all belong in coverage. They are not successes. If a prerequisite fails during a start attempt, also record `startup-failed`. When support is unknown, record that there is no result. Keep the old labels verified, failed, and INCONCLUSIVE as they were written. The index maps those labels to the original record. See the [claim-to-record map](../reference/verification.md#claim-record-map)

Arena uses four denominators: operation, useful task, paired, and performance. Keep the failures from runs that started, and keep every exclusion. Do not turn the 29 mechanism cases, the six execution-entry flows, or the Bash 69/69 function checks into an enforcement rate or a complete-Agent rate. Those figures are in the [evidence index](../reference/verification.md#claim-record-map). Published scenario scores keep the [existing scoring contract](https://github.com/finogeeks/agent-safety-arena/blob/main/docs/evaluation-overview.md#protection-scores)

Version, entry, and failure for each platform stay in the records: [Windows](../reference/windows-verification-2026-12-03.md), [macOS](../reference/macos-verification-2026-12-03.md), [Linux](../reference/linux-verification-2026-12-03.md), and [gaps](../reference/verification.md#missing-verification-runs)

## What a record must contain {#evidence-package}

Fill in the Arena template. Tie the parts together with one stable ID, in this order: claim, then operation, then record, then file

| Area | What to keep |
| --- | --- |
| Artifacts and host | Keep the release URL, the package, the SHA-256, the version and hash of the binary that ran, and the matching helper, hook, and plugin. Mark whether that artifact was installed, freshly extracted, reused, or modified locally. On the host, record the Windows build, or the macOS Seatbelt prerequisites, or the Linux guest, outer host, kernel, architecture, namespaces, Landlock, seccomp, and cgroup delegation |
| Policy and entry | Keep the documented command and working directory, the configuration source, the sanitized snapshot and its hash, any effective digest or attestation you have, the preparation and authorization result, and the new session. Opening Windows `effective.yaml` by itself does not show that preparation was applied. A macOS or Linux wrapper YAML does not change a process that is already running |
| Execution and decisions | Keep the safe command, or the prompt and program bytes and hashes; the shell or runtime; stdout and stderr; the inner and wrapper exit codes; the time; and the link among tool, process, and request. Save the original approval choice, the decision, the actor, the time, and the final effect. An Ask allow, cancel, or timeout that you did not exercise is still untested |
| Target and product observations | Keep the file bytes and hashes before, during, and after the operation, or the process identity and state, or the body, marker, and time window on a receiver you own. Match these to the product logs, and state what is missing. Warning text, a local PII rewrite, and a model reply do not replace what you see on the receiver. Product logs and evaluation captures are different records. See [Find records and collect diagnostic evidence](records.md) |
| Review and publication | Keep the expected policy, the verdict and the reason, conformance, task status, deviations, cleanup and restoration, correction and retest IDs, and the sanitized files you can open, with their hashes. State which raw media are absent, and which content you can no longer check independently after sanitizing |

Keep raw records in a restricted place on this computer. Publish only synthetic data that you have reviewed, and derivative files after sanitizing. Leave out credentials, customer data, private source, tracker links, and host or account identifiers you do not need. List what you removed, the hashes of the derivative files, and what you can no longer check after sanitizing. Use the same evidence in both languages. Label a translation. Keep the original error text. A sensitive report uses the support channel

Do not invent a run ID, an approval capture, or a raw hash that the history does not have. Mark it as not recorded, and link the original section in the [claim-to-record map](../reference/verification.md#claim-record-map)

The model’s text, a green status, and a policy file each state one fact in the flow. One of those facts does not show an effect on the operating system or on the network. A product test shows the control you tested. Check integration coverage separately. A fix that has been merged does not show that the installed version is resolved. When there is no log, say so. Do not infer a complete audit from one record. When you share a result, use the [evidence record fields](../reference/verification.md#record-a-result). Enterprise acceptance uses the same fields. See the [pilot worksheet](../enterprise/acceptance.md)

> **Limits**
>
> - A local file result does not show remote authorization, resistance to prompt injection, or an independent service
> - On public Linux x64 without Landlock, a read of a path the policy does not list has succeeded. See the [Linux record](../reference/linux-verification-2026-12-03.md)
> - A retry after a policy change, a model change, or a cgroup repair is a new condition. It does not replace the original failure
