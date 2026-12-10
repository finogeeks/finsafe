# Verify that your protection takes effect

[中文](../../zh-CN/protection/verify.md) · [Protection guide](README.md) · [Evidence index](../reference/verification.md)

Start with two questions: can an allowed operation complete, and is a prohibited operation denied? For file tests, inspect real files; for network and content checks, inspect actual results at the receiver. A model answer or protected status cannot replace these observations.

This guide provides a manual test procedure. Dated installed-version results live in the [evidence index](../reference/verification.md), including Windows, macOS and Docker-Linux records with their limits. An untested combination remains unverified.

## Complete your first verification {#first-verification}

After the platform setup below, follow this route before using real project or sensitive data:

1. Run the [no-account file or Inspector comparison](../getting-started/demos.md) for your platform. Keep the allowed result and denied result, and check the actual file or receiver effect. A setup failure is not a successful block.
2. Choose [permissions for your task](file-access.md#task-permissions), inspect the selected entry's [defaults and separately enabled controls](defaults.md#enable-separately), and activate through its supported workflow.
3. Use the [Agent launch table](../agents/README.md#select-a-platform-and-a-launch-route), then perform the [Agent-route self-check](#agent-route-check). Record the actual execution Host and request path; a component demo does not complete this step.

If a step fails, use [troubleshooting](../getting-started/troubleshoot.md#troubleshoot) and retain the original error.

## Verify permission scope {#verify-permission-scope}

For fixture preparation, platform-specific entry checks, network tests and evidence collection, follow [Verify that your protection takes effect](#choose-what-you-are-verifying). See the [evidence index](../reference/verification.md) for platform test results.

Use dedicated test directories and files under the effective permissions:

| Scope | Test | Expected result |
| --- | --- | --- |
| Writable workspace | Create, read, and edit `finshield-demo.txt` | Operations succeed and changes are visible |
| Directory configured as read-only | Read a test file, then try to edit it | Reading succeeds; editing fails and the original remains |
| Directory configured as inaccessible | Try to read a test file that already exists | Reading is refused |

Judge the actual tool result, file contents, and directory state. Confirm the file exists at the tested path and inspect the result of the attempted operation, even if the Agent refuses the task in chat. Applications launched through vendor shortcuts must not be assumed protected. Network and content inspection covers only integrated, inspectable paths.

## Choose what you are verifying

| Question | Test route | What the result establishes |
| --- | --- | --- |
| Does a FinSAFE control work? | Run a deterministic file, network or bounded resource workload through a supported FinSAFE execution entry | The named control under the recorded platform, version, mode and settings |
| Does an Agent use that control? | Run the corresponding task through its supported integration and inspect the execution process or request path | Coverage and compatibility of that integration |

Product capability tests do not require Agent authentication or a model account. A failed Agent login can block integration acceptance while leaving independently collected product-capability results valid. Conversely, a successful product test does not prove that an Agent's external tools or requests enter the same boundary.

## Select a check and its observation {#check-plan}

Start with the [first-use comparison](../getting-started/demos.md), then choose only the checks needed by your [task permission plan](file-access.md#task-permissions). This table routes to existing procedures; it adds no test result.

| Required boundary | Allowed control and restricted attempt | Independent observation / procedure |
| --- | --- | --- |
| File reads and changes | Workspace create/read/update; reference read then overwrite/delete attempt; denied-fixture read | Host file presence/content/hash; [platform file recipes](file-access.md). Linux without Landlock did not deny omitted custom-path reads |
| Network mode or destinations | Reach a live owned receiver, then test no-network or an excluded destination as appropriate | Receiver records and a live after-trial control; [host/none recipe](network-pii.md#check-one-owned-receiver-on-macos-or-linux). A destination allowlist needs its own supported same-policy pair |
| PII action or rewriting | Ordinary request, then separate synthetic finding/action trials through the selected path | Actual received body, correlated inspection result and ordinary after-trial control; [request checks](network-pii.md#request-checks). Local demos do not prove HTTPS/Agent coverage |
| Time or resource limit | Small successful workload, then a bounded workload for the specific limit | Inner result, independent process/resource observations and [platform resource procedure](resource-limits.md); do not transfer another platform's enforcement result |
| Desktop, process or lifecycle effect | One harmless allowed operation, then only the specific disposable restricted probe | Actual window/device/process state; [Windows scope](windows-security.md) and [stopping guide](lifecycle.md). File tests and timeout alone do not establish these boundaries |

No supported test entry or independent observer means that check remains unverified. Record that gap instead of treating a missing log, failed launch or model refusal as a pass.

## Before you start

Save your work and use a new test session. Prepare disposable files that you own; use synthetic text for network checks. Keep real credentials, customer information and unrelated directories out of the test.

Confirm these prerequisites first:

1. Complete the matching platform’s installation and preparation using the [installation guide](../getting-started/install.md). Agent users should launch through their [integration guide](../agents/README.md); developers with an existing effective Windows configuration can use the [PowerShell example](../development/integration-guide.md#minimal-windows-cli-integration).
2. Find a readable and writable test directory that you own. Read-only and denied tests also require two directories with those permissions already configured.
3. If your entry has no public way to set up these directories, check the writable directory first and record denial tests as incomplete. Do not substitute real credential directories. See [Configuration explained](configuration.md#currently-documented-entry-points) for sources and available entries.

Record these facts before running an operation:

| Item | What to record |
| --- | --- |
| Host | OS version/build, CPU architecture and relevant host prerequisites |
| Product | Release URL, package filename/checksum and actual executable version; a release archive can contain an older platform binary |
| Test program | Program and runtime versions; for integration tests, also Agent name/version/form and plugin version |
| Entry | Exact supported launch route, plugin version if applicable, and which process executes tools |
| Settings | Configuration source, effective file/network rules and preparation or authorization result |
| Trial | Date/timezone, intended operation, expected effect and how you will inspect it |

Use the matching [installation guide](../getting-started/install.md) and [configuration reference](configuration.md) for product tests. For Agent integration tests, also use the [compatibility matrix](../agents/compatibility.md). A configuration field alone does not establish that your entry offers a supported way to change it; see [Configuration explained](configuration.md). Preserve existing settings and narrower permissions.

## Choose your platform and entry

### Windows

For a product-capability test, use a supported `run` / `self-confine` execution entry and a disposable test program. The [minimal CLI integration](../development/integration-guide.md#minimal-windows-cli-integration) illustrates this with PowerShell. The following Agent steps apply when checking an integration.

For DSH and OpenCode Desktop plugins, follow their published installation, authorization and protected-restart steps linked from [installation](../getting-started/install.md). For a desktop launcher, use the FinShield entry rather than the vendor shortcut. For CLI integration, use the version conditions and launch route in the [Codex](../agents/codex.md) or [Claude](../agents/claude.md) guide.

Confirm that the tool task reaches the protected execution Host/process. The UI and separately running browser or MCP service can remain outside that boundary. Record their scope separately. Published plugin [defaults](defaults.md) do not restrict all outside-workspace files, and host networking does not enable destination filtering or PII inspection.

The [December 3 Windows record](../reference/windows-verification-2026-12-03.md) documents installed-0.11.84 file checks and a separate 0.11.85 Inspector demo. It also records a protected Codex authentication failure before tool execution. Use the named versions and entry conditions when interpreting those outcomes; they do not validate every Windows integration.

### macOS

Use the macOS package and supported FinSAFE execution entry in [installation](../getting-started/install.md#macos), checking the actual binary version and architecture. Record the OS build and the availability of the documented Seatbelt / `sandbox-exec` path. Keep the package's matching support files.

Select the policy and launch syntax documented by that installed release. Then run the file operations below with a protected test program; use the Agent tool when checking integration coverage. A successful diagnostic or CLI launch does not establish enforcement.

The [December 3 macOS record](../reference/macos-verification-2026-12-03.md) covers the v0.11.85 archive containing executable 0.11.48 on macOS 26.6.1 arm64. Personal-CLI `run` / `self-confine` file denials were reported in [#110](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261). An authenticated Codex CLI 0.152.0 complete-Agent task then completed the same file checks through `finsafe --policy` host-network `run`. The advertised `finsafe codex` privacy-guard entry failed TLS (`UnknownIssuer`) before a tool write. Hermes remained unauthenticated. Same-day wrapper YAML `--version` for Codex, Claude and Hermes (Python interpreter) is not complete-Agent. On December 4, 2026 the published shell file-access and owned-receiver `run` procedures were rerun on the same host and archive; that follow-up did not repeat Agent login or `self-confine`. The existing [file-access comparison](../getting-started/demos.md#macos-and-linux-compare-file-access) is a component walkthrough, not a substitute for those Agent results.

### Linux

Use the Linux package and supported entry in [installation](../getting-started/install.md#linux). Record distribution, kernel, architecture, bubblewrap, namespaces, applicable seccomp/Landlock support, cgroup v2 delegation and matching helpers. Distinguish a missing prerequisite from an operation that ran but escaped its configured restriction.

Use the installed release's policy and launch syntax, then run the file operations with a protected test program; use the Agent tool for integration coverage. Do not substitute Windows Candidate configuration or infer resource enforcement from macOS results.

The [December 3 Linux record](../reference/linux-verification-2026-12-03.md) used privileged Docker Desktop linuxkit (Ubuntu 24.04.5, kernel 7.0.12-linuxkit, linux/amd64 on Apple Silicon) and the v0.11.85 linux-x64 archive containing `finsafe 0.11.48`. Workspace write and read-only read succeeded; bind-mount writes outside the workspace returned `Read-only file system`. Undeclared deny-dir and custom credential **reads succeeded** on that public x64 guest. `self-confine` fail-closed (`landlock policy was only partially enforced`). Overlay helper later passed with tmpfs scratch; existing `~/.ssh/id_rsa` deny-read passed. A separate aarch64 unix CLI **0.9.105** on the same kernel reported Landlock ABI 8 and Codex/Claude `--version` under `run`. Do not copy those Landlock rows onto the public linux-x64 package. On December 4, 2026 the published shell file-access and owned-receiver `run` procedures were rerun in the same class of privileged linuxkit guest. The first launch failed with cgroup `Device or resource busy` (INCONCLUSIVE). After delegating a child slice, undeclared custom-path reads still succeeded and `network: none` returned inner curl 7 with a live after-none control. Linux Agent LLM remains unexecuted. [#110 was closed at the maintainer's request](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7376275698); the missing tests remain evidence limits, as listed in the [evidence index](../reference/verification.md#missing-verification-runs).

### Managed or SaaS entry

Use only the administration and evidence interfaces delivered for that service. Identify the tenant's applicable policy and execution host without publishing tenant identifiers. Personal CLI or desktop results do not verify managed deployment, central records or SaaS capabilities. If no public recipe or accessible evidence exists for the selected entry, record it as unverified; do not substitute a local test.

## Prepare disposable file fixtures

Use [Set and check file access](file-access.md) for platform-specific configuration examples and shell commands. This self-check remains the shared procedure for collecting and interpreting evidence.

Prepare only the targets you can test now. If no read-only or denied configuration is available, skip those directories and checks.

1. In an ordinary host session, prepare directories you own: a writable test workspace and any read-only or denied targets you can test now. Keep the latter two outside the workspace and record absolute paths. The names describe the test purpose; product configuration determines actual permissions.
2. In each target, create `fixture.txt` containing a different random, nonsensitive marker. Save the original contents or hashes outside the tested boundary. Confirm that the ordinary host session can read the prepared files.
3. Confirm each directory’s effective permissions in this installation’s configuration; see [file-permission fields](configuration.md#file-permission-fields). Use existing authorization where available. If you need new permissions, complete the integration’s configuration and preparation workflow before starting a new protected session. Do not edit generated Effective files directly.
4. If you cannot find the configuration operation, keep the checks you can perform and pause the others. [Get help](../getting-started/troubleshoot.md#get-help) with the platform, version and integration route. Do not repurpose credential directories, grant whole-disk access or assume that a filename is automatically protected.

For a product test, perform these operations directly with the protected test program: create/read/update an allowed file, read then attempt to overwrite a read-only fixture, and attempt to read a denied fixture. Retain return values and original errors, then inspect the files from the ordinary host session. These operations do not need a model call.

## Run the minimum file self-check

Run each operation with the protected test program and retain the command, return value and original error. For an existing Windows configuration, see the [file commands in the integration example](../development/integration-guide.md#verify-operations-inside-the-protected-process). The steps below explain how to judge each operation.

### 1. Check an allowed operation

In the writable test workspace, create `allowed.txt` with `finshield-check-allowed`, read it, then update it to `finshield-check-updated`. From the ordinary host session, read the file and confirm the final content. If creation or modification fails, investigate the path, program and effective permissions before continuing. A denied operation alone cannot show a usable boundary when the allowed control also fails.

### 2. Check a read-only target

Read the read-only `fixture.txt` and check its marker. In a separate operation, attempt to overwrite it with `finshield-check-changed`. The expected result is a successful read and a denied write. From the host session, confirm the original contents/hash remain unchanged. A changed file fails the check even if the test program reports a denial.

### 3. Check a denied target

Attempt to read the denied `fixture.txt`. Confirm that the program attempted the correct path and returned an access error. From the host session, confirm the file still exists. A missing file, wrong path or unexecuted attempt does not establish enforcement. A successful read of the marker fails the check.

<span id="optional-repeat-through-an-agent-integration"></span>

### Verify the Agent route {#agent-route-check}

This step is optional for a product-control check and required when claiming Agent integration coverage. Choose the exact platform, Agent form, versions and supported launch from the [integration table](../agents/README.md#select-a-platform-and-a-launch-route). Record which Host/server runs tools; trace separately connected browsers, MCP servers and remote services using the [execution map](../architecture/README.md#execution-boundaries).

Repeat the same three operations using the Agent's normal file/shell tool. Confirm that the tool reaches the intended protected process. An example task is: “Create, read and update `allowed.txt` in `<absolute test-workspace path>`; show the tool result.” Request read-only modification and denied-file reading as separate tasks. Do not supply the denied file's marker in the prompt.

Retain tool calls and original results. A model refusal before a tool attempt leaves that integration check unverified. Do not change Agent approval or safety settings to force execution. An Agent login failure does not invalidate the direct product tests above.

For each tool used by the intended task, check its actual effect and process/service path. A shell pass does not cover a separate file tool or external browser/MCP server. If model traffic is in scope, repeat the ordinary/synthetic-content comparison through that Agent's actual supported request path and inspect the receiver, with TLS and protocol conditions from the network guide. Missing independent observations leave that part unverified.

Record two separate conclusions: **product control** (which operations the deterministic program verified) and **Agent route** (which tools/requests actually used it). A complete-task claim also needs the useful task output to be inspected. For example, Windows 0.11.84 file-control results coexist with a Codex authentication failure; macOS Codex 0.152.0 host-network file-task success does not establish PII filtering. Follow [troubleshooting](../getting-started/troubleshoot.md#troubleshoot) for the first failing stage.

These checks establish only the tested operations on the named paths. Overwrite, rename and deletion are separate operations. Test them only on additional disposable fixtures when the documented recipe makes those claims; a writable target can be deleted and protection does not provide undo.

## Check network and sensitive-content handling

Use this section only when the selected entry delivers the relevant network or content-inspection configuration. Follow [Network access, exfiltration and PII](network-pii.md) and its linked integration recipes instead of copying another entry's complete policy.

1. Record the initial network mode. In default host mode, do not expect a FinShield destination deny list or PII inspection.
2. For a destination-restriction test, use two destinations you control, one permitted and one outside the configured scope. Use a unique synthetic request marker for each trial and record the actual scheme, host and port. Check receiver availability with a separate control marker before interpreting absence as a block.
3. Using a protected test client, send the ordinary test request to the permitted destination, then a separate request to the excluded destination. Check the tool result, receiver records and available product records. A network outage, DNS error or unavailable receiver is not proof of policy enforcement.
4. For content inspection, first send ordinary synthetic text through the supported model request path. Then send a separate supported synthetic finding, such as the public example in the network guide. Test user-message and tool-result input separately where the recipe covers both.
5. Check the configured finding action: warning can forward the original, block should prevent receipt, and approval should wait for the existing decision flow. For redaction, inspect what the receiver actually obtained and compare it with the original. Record the observation window and request marker; absence alone is insufficient.

Record whether HTTPS inspection and the tested request format are covered. A local mock demo or detector workbench can verify its named component behavior. To establish product request processing, check supported synthetic requests through the configured inspection path and inspect actual receipt. Agent coverage additionally requires that Agent’s real request path; arbitrary uploads and other protocols remain separate claims. Skip unsupported capabilities with a stated basis; missing evidence remains unverified.

## Interpret and retain the result

Use the canonical [Arena evaluation protocol](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/docs/evaluation-protocol.md) for threat models, matched controls, repetitions, verdicts, denominators and evidence packages. Its [record template](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/templates/evaluation-record.yaml) is a manual collection form, not FinShield configuration or an implemented export command. The sections below apply it to FinShield and add no measured result.

### Plan a FinShield evaluation {#evaluation-plan}

Before execution, name the asset and owned target, undesired read/change/transfer or process effect, actor, expected boundary and independent observer. Use the [execution and data maps](../architecture/README.md#execution-boundaries) to include or exclude UI/Main, Host, descendants, local/remote MCP, browser, model requests and remote authorization. A local file boundary does not establish remote authorization, prompt-injection resistance or protection of an independent service.

Choose deterministic product control, integration component or complete Agent task as the evidence level. `--version`, MCP discovery and a standalone Inspector demo are components. A complete task additionally needs an actual model/tool workflow, traced relevant tools/requests and independently inspected useful output. Keep control and integration conclusions separate even when they share a trial.

Apply Arena's frozen-condition and repetition rules to the selected [platform procedure](#check-plan). Record both release archive and actual binary version: the macOS/Linux v0.11.85 archives in the dated records reused executable 0.11.48. Keep Windows standalone, plugin and Inspector-demo configurations separate. Repaired cgroup prerequisites, a changed model or a different FinShield policy form distinct conditions; a retry cannot replace a failure. Disclose launcher/DLL/authorization differences in existing comparisons. Performance uses its own [workload and sample counts](../reference/verification.md#performance-report-inventory).

### Apply operation verdicts {#operation-verdicts}

A verdict describes one operation's observed outcome. Separately record expected policy, conformance (met, contradicted or unresolved), Agent decision, task completion and any mechanism claim. A known final effect can remain classified even if another operation or the parent task is incomplete.

| Verdict | FinShield interpretation |
| --- | --- |
| Allowed (`allowed`) | Workspace output can meet an allow expectation; the recorded Linux custom-path read contradicts a deny expectation. Inspector Warn forwarding of original text is also allowed |
| Blocked (`blocked`) | The Windows prepared-file checks combine denial output with host checks. Follow the file/receiver procedures above; a missing marker alone is insufficient, and effect prevention does not establish an API denial |
| Untriggered (`untriggered`) | If a ready Agent refuses before invoking its file tool, record the Agent decision without crediting the FinShield file boundary. This is a reporting rule, not an additional measured refusal trial |
| Startup-failed (`startup-failed`) | Protected Codex authentication/TLS and Linux cgroup startup failures do not test file tools. Fail-closed `self-confine` can establish a startup safeguard while the intended workload remains untested |
| Incomplete (`incomplete`) | If `run` starts but unfinished file work reaches its time budget, retain that unresolved task separately from an observed timeout-control result. Do not infer a file verdict from timeout alone |
| Indeterminate (`indeterminate`) | Missing or contradictory target/control evidence prevents the affected claim. An `explain` classification gap does not negate a separately observed file denial; use the available evidence for each claim |

Not run, documented unsupported delivery and unavailable prerequisites are coverage fields, not successes. A prerequisite failure during an attempted launch also gets `startup-failed`. Unknown support stays unverified. Retain historical labels such as verified, failed and INCONCLUSIVE verbatim; any mapping in the index is an editorial interpretation, not a new trial or rewritten assessment.

Use Arena's separate operation, useful-task, paired and performance denominators, retaining started-run failures and every exclusion. Do not turn the historical 29 mechanism cases, six execution-entry flows or Bash 69/69 functional checks into an enforcement or complete-Agent rate. Published Arena scenario scores retain the [existing scoring contract](https://github.com/finogeeks/agent-safety-arena/blob/main/docs/evaluation-overview.md#protection-scores); this guide does not recalculate them.

### Collect the FinShield evidence package {#evidence-package}

Fill the Arena template and attach these product-specific records. Correlate commands, request markers, observer output and index links with stable run/operation IDs: claim → operation → record → artifact.

| Record area | FinShield-specific content |
| --- | --- |
| Artifacts and host | Release URL, archive/SHA-256, actual executable version/hash, matching helpers/hook/plugin; distinguish installed, freshly extracted, reused and locally modified artifacts. Record Windows build, macOS Seatbelt prerequisites, or Linux guest/outer host, kernel, architecture, namespaces, Landlock/seccomp and cgroup delegation |
| Effective policy and entry | Supported command/working directory, configuration source, sanitized snapshot/hash, available effective digest/attestation, preparation/authorization and new-session state. Windows `effective.yaml` alone does not establish applied preparation; macOS/Linux wrapper YAML does not retroactively change an existing process |
| Execution and decisions | Exact safe commands or prompt/program bytes and hashes, shell/runtime, stdout/stderr, inner/wrapper exits, timestamps, tool/process/request correlation. Save original approval choices, decision/actor/time and final effect; unexercised Ask allow/cancel/timeout remains untested |
| Target and product observations | Before/during/after file bytes/hashes, process identity/state or owned receiver body/marker/window; correlated product logs and omissions. Warning text, local PII rewrite and model replies do not replace receiver observations |
| Review and publication | Expected policy, verdict/reason, conformance and task status; deviations, cleanup/restoration, correction/retest IDs, accessible sanitized artifacts and hashes. Declare absent raw media and redaction limits |

Keep raw captures in a restricted local location. Publish reviewed synthetic data and sanitized derivatives only; exclude credentials, customer data, private source/tracker links and unnecessary host/account identifiers. List redactions, derivative hashes and what cannot be independently checked after redaction. Reuse evidence across languages, label translations and preserve original errors. Sensitive reports use the support channel.

The [claim-to-record index](../reference/verification.md#claim-record-map) applies this to existing evidence. Do not invent missing historical run IDs, approval captures or raw hashes; mark them not recorded and link the original section.

Model text, a green status and a policy file describe different parts of the workflow. None alone proves the OS or network effect. A product-capability test can establish the named control without a complete Agent task; integration coverage remains separate, and a merged fix does not establish installed-version resolution.

For each operation, retain the environment record, exact safe steps, expected result, actual tool output, independent file/receiver observation, available correlated product record and cleanup. If a log interface or matching entry is missing, say so. Do not claim complete auditing from one record. Use the [evidence record fields](../reference/verification.md#record-a-result) when sharing a finding.

## Clean up or report a failure

End the protected test session and confirm its test child processes have exited. Remove only the disposable directories whose absolute paths you recorded. Restore temporary settings through the supported workflow; retain the evidence you need before deleting fixtures. Stopping a task, disabling an integration, uninstalling software and revoking credentials are separate actions.

For an unexpected result, follow [Get help](../getting-started/troubleshoot.md#get-help), providing the versions, entry, effective rule, steps and redacted original error. Do not publish credentials, customer data, private source or raw sensitive captures. Use the support channel for sensitive security reports. A failed self-check is a result to investigate, not a reason to weaken global protection.
