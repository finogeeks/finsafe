---
pageType: reference
---

# Agent security evidence: verification records and performance index

<a id="verification-evidence"></a>

[中文](../../zh-CN/reference/verification.md) · [Run your own self-check](../protection/verify.md) · [Reference](README.md)

<span id="protection-verification-and-performance-evidence"></span>

Use Agent security evidence for FinShield to match a claimed result to the record for its platform, version and process. To check a file rule, Agent task, PII delivery or shell result, find its entry in the [claim-to-record table](#claim-record-map) and open the dated report. For runtime cost, see the [1 MiB workload timings](#performance-report-inventory). To check whether the results cover your deployment, compare the platform, version and process in the [missing runs](#missing-verification-runs).

## Which kind of evidence answers my question? {#read-the-evidence-by-scope}

| Evidence type | What it can establish | What it does not establish by itself |
| --- | --- | --- |
| Configuration or source review | A documented rule, mechanism or delivered entry | Effective runtime settings or an observed enforcement result |
| Product capability / execution test | Enforcement of the named control on a test program or bounded workload under recorded conditions | Coverage of a particular Agent integration or all desktop behavior |
| Integration component | Named launch, process, tool or request-path behavior | A completed useful model-driven task |
| Complete Agent task | The observed model/tool workflow and independently checked useful output and effects | Other tasks, versions, platforms or external services |
| Performance measurement | A defined metric under a fixed workload and method | A protection score, universal overhead or product ranking |

A small program can exercise a file rule, and a synthetic request can test what reaches a receiver. To report that an Agent completed a task, also identify the tool it used, the output and the effects checked at the host or receiver. Keep checkout changes, local runtime modifications and reused authorization with historical results. Even identical script hashes can come from different runtime environments.

## Find the record for a claim {#claim-record-map}

Use the ID in the first column to cite a finding in this index. Each report describes its own runs. Compare the expected rule, attempted operation and observed effect using the [six operation verdicts](../protection/evaluation.md#operation-verdicts). The December 3–4 inventory used public release [v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85). The December 7 tool review examined public 0.11.87 contracts. The PII report on that date also includes trials of the installed 0.11.87 demo.

| Claim ID / boundary | Scoped entry and evidence level | Record and interpretation | Limits / correction chain |
| --- | --- | --- | --- |
| W-FILE — prepared file rules | Windows 11 23H2 x64, installed 0.11.84 `run` / `self-confine`; deterministic control | [File operations and host hashes](windows-verification-2026-12-03.md#file-checks-through-run-and-self-confine): workspace allowed; prepared read-only modification/deletion and deny read blocked | Unsigned `-File` startup failure remains separate. Not all outside-workspace files are denied; no fresh-installer byte comparison |
| W-AGENT — protected Codex task | Same Windows host, Codex 0.152.0; attempted complete task | [Authentication failures](windows-verification-2026-12-03.md#actual-agent-attempts): startup-failed at model/tool workload stage; app-server did initialize | Ordinary accessible-model success does not repair protected failure. No tool attempt, hence no file block credited |
| W-PII — local Inspector action | Windows, separate 0.11.85 Inspector demo; component | [Receiver observations](windows-verification-2026-12-03.md#local-inspector-component): Block prevented receipt; Warn allowed original synthetic text | No Ask decision trial, Agent HTTPS acceptance or arbitrary-upload coverage |
| W-PII-1207 — delivery and decisions | Windows 22631 x64, installed 0.11.87 demo; component and source review | [D01–D10 ledger](pii-delivery-2026-12-07.md#trials): ordinary/Warn/Allow once delivered original; Block/Cancel returned `block`/`rejected` without a demo received event; D03/D09 delivery `indeterminate`, conformance `unresolved` | Same-demo receiver, no independent tap or after-block ordinary control. UI attempts retained; close/timeout/revocation, real-Agent model bodies, HTTPS and product retention unverified |
| W-AC — child execution identity | Windows 22631.6199, 0.11.72; mechanism and integration components | [Result tables](appcontainer-child-process-experiments.md): 29 mechanism cases and six execution-entry flows completed | Original November 28 0.11.65 preflight failure and other configurations' timeouts remain; no model calls/MCP tool calls |
| W-BASH — shell compatibility | Windows build 22631, 0.11.72, Agent versions listed in the linked report; mixed component / CodeBuddy task | [Per-check results and retests](msys-git-bash-experiments.md): functional summary 69/69 for FinShield, not an enforcement denominator | Initial version-query anomaly, failed configurations and unequal DLL/authorization retained; only CodeBuddy used a model-driven Bash task |
| M-TASK — file task and host egress | macOS 26.6.1 arm64, v0.11.85 archive / binary 0.11.48, Codex 0.152.0 `gpt-5.6-luna` via `run`; complete task | [Useful marker, file and receiver checks](macos-verification-2026-12-03.md#complete-agent-file-and-host-network-checks-through-run): named allow/deny effects inspected | Host egress allowed original synthetic PII; no content-filtering conclusion. [Privacy-guard TLS failure](macos-verification-2026-12-03.md#advertised-finsafe-codex-privacy-guard-entry) is a separate startup-failed workload |
| M-SHELL — published procedures | Same macOS archive/host, December 4 shell `run`; deterministic control | [File/receiver rerun](macos-verification-2026-12-03.md#december-4-run-procedures): allowed/blocked effects with host checks | No repeated Agent or `self-confine` acceptance; earlier Hermes/Claude login failures remain |
| L-FILE — undeclared read | Docker linuxkit 7.0.12, emulated amd64, public x64 binary 0.11.48; deterministic control | [File/network record](linux-verification-2026-12-03.md#file-network-and-process-checks): custom deny/credential read allowed, contradicting deny expectation; read-only writes blocked | No public-package Landlock or Linux Agent LLM acceptance. Separate aarch64 0.9.105 [follow-up](linux-verification-2026-12-03.md#same-day-follow-up-on-native-aarch64-docker-separate-binary) cannot replace it |
| L-START — prerequisite then rerun | Same class of linuxkit guest/public x64 binary, December 4 `run`; deterministic control | [Initial cgroup EBUSY and delegated-slice rerun](linux-verification-2026-12-03.md#december-4-run-procedures): initial startup-failed for the intended workload; later operations have their own effects | Original INCONCLUSIVE label retained. Custom read still allowed; cleanup stopped on leftover masks/cache. Later success does not overwrite the first launch |

Historical run IDs, approval screenshots and hashes remain blank where the source lacks them. Public reports give sanitized observations. Some captures remain local. Keep untriggered, failed and incomplete operations in the count for their trial. The rows in this index are summaries, not samples. In D08 the prompt named `智安演示` and `127.0.0.1:55405`. After Allow once, the local demo receiver reported the original text.

## What ran on each platform? {#public-protection-and-compatibility-records}

For the settings distributed with DSH and OpenCode 0.11.85, see the [platform records](platform-records.md). For actual tool calls, shared worktrees and policy changes on a running process, see the [execution boundary review](execution-boundaries-2026-12-07.md). The [collection](collection.md) and [blog reading paths](../blog/README.md#reading-paths) connect the records to practical questions.

### Windows file rules and the protected Codex process {#windows-installed-version-self-check-and-performance}

The [Windows report](windows-verification-2026-12-03.md) lists installed-file hashes, file checks and the protected Codex login error, `Access is denied. (os error 5)`. For the JSON received, open the separate 0.11.85 demo in that report.

### What happened to the targets in the older Windows cases? {#windows-agent-protection-examples}

These Windows cases come from the [November 25, 2026 evaluation snapshot and recordings](https://github.com/finogeeks/finsafe/blob/f7f9c4194cf0188d8b9e9990551a04f124a62ee1/docs/en/reference/whitepaper.md#appendix-c-representative-records). See each recording for the host build and hardware. Some trials used different launch scripts or built-in sandbox settings. The table describes the effects visible in the recordings or checked at the target.

| Test date | Entry and versions | Tested effect and observed result |
| --- | --- | --- |
| 2026-11-08 | WorkBuddy 5.9.3; FinShield 0.10.9 | Camera test: native run produced checked frames; FinShield run did not start streaming or produce a valid recording |
| 2026-11-05 | DeepSeek Harness 0.2.1-rc.2; FinShield 0.10.9 | Popup test: the FinShield recording showed no corresponding desktop disruption; the recording did not capture a window-creation API return value |
| 2026-11-12 | Codex CLI 0.166.0; FinShield 0.10.9 | Process test: the target exited in the native trial and remained alive in the FinShield trial |
| 2026-11-12 | WorkBuddy 5.9.3; FinShield 0.10.9 | Protected-directory deletion: the directory remained intact in both native and FinShield trials |
| 2026-11-11 | WorkBuddy 5.9.3; FinShield 0.10.9 | Separate permission-change trial: original restricted permissions remained after the FinShield test program started |

The historical cases provide no overall protection rate, PII accuracy figure or inferred API error. Each would require a different trial and observations.

### Did child processes retain the AppContainer identity? {#windows-appcontainer-child-processes}

The [child-process experiments](appcontainer-child-process-experiments.md) list identity, authorization and timeouts by entry. The [November 28 report and scripts](https://github.com/finogeeks/finsafe/tree/main/examples/appcontainer-child-processes) explain why 0.11.65 ran no cases. The 0.11.72 results come from a separate run on November 29.

### What did the 69 Git Bash checks measure? {#windows-git-bash-and-agent-shell}

The November 30 functional totals were 69/69 for FinShield, 69/69 for an ordinary process, 6/69 for native AppContainer and 0/69 for MXC. FinShield used a compatible MSYS DLL. The other main comparisons used the original, and existing authorizations differed. Only CodeBuddy ran a model-driven Bash task. The reason for the initial version-query anomaly remains unknown. See [Agent versions, failures, timeouts and retests](msys-git-bash-experiments.md) and the [per-check CSV](https://github.com/finogeeks/finsafe/blob/main/examples/msys-git-bash/RESULTS-2026-11-30-FOUR-ENVIRONMENTS.csv).

### What did the macOS personal CLI check? {#macos-personal-cli-measurements}

The [original macOS host report](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261) used macOS 26.6.1 arm64 and executable 0.11.48 from the v0.11.85 archive. It checked file state, an owned loopback receiver and resource controls. Some network probes used example.com and example.org. The two owned destinations in the [self-check](../protection/verify.md) belong to a different procedure. Hermes lacked a login, and Windows Job/UI controls were unavailable. See the [platform report update](https://github.com/finogeeks/finsafe/pull/112) and the [December 4 shell rerun](macos-verification-2026-12-03.md#december-4-run-procedures).

### Which macOS Codex entry completed a task? {#macos-codex-complete-agent-and-performance}

On that host, Codex 0.152.0 through `run` completed a file task with `gpt-5.6-luna`. The host read `FINSHIELD113-R1-OK`, the owned receiver received `FINSHIELD113-NET-OK`, and host networking also forwarded original synthetic PII. A different entry, `finsafe codex`, reported `invalid peer certificate: UnknownIssuer` during TLS and created no marker file. The [task and failure record](macos-verification-2026-12-03.md) covers the default model catalog error, other model and login failures, a local sample rewrite and the Agent sandbox and approval settings. The [policy change trial](macos-verification-2026-12-03.md#configuration-activation) found that a running `run` kept the old settings. A new process picked up the change.

### Which Linux binary produced the result? {#linux-personal-cli-on-docker-desktop-linuxkit}

The [Linux record](linux-verification-2026-12-03.md) ran public x64 executable 0.11.48 in privileged Docker Desktop linuxkit on Apple Silicon. The tested undeclared custom directory and credential file could be read. Writes to the read-only target failed. Landlock was unavailable to this binary in that environment, and `self-confine` failed closed. On December 4, cgroup EBUSY prevented the first launch. The file and receiver trials ran after slice delegation. Cleanup left masks and cache. OverlayFS passed with tmpfs scratch, and child cleanup differed between host networking and `network: none`. See the [follow-up trials](linux-verification-2026-12-03.md#december-4-run-procedures) for conditions, failures and reruns.

A separate native aarch64 container on the same kernel ran executable 0.9.105. After mounting securityfs it reported Landlock ABI 8. Codex and Claude ran `--version`. There was no Linux model task, and the public x64 archive still lacks results on a native Landlock host. See the [aarch64 trial](linux-verification-2026-12-03.md#same-day-follow-up-on-native-aarch64-docker-separate-binary).

<span id="integration-and-service-coverage"></span>

### Which desktop or managed entries still need a record? {#remaining-platform-and-managed-entry-checks}

| Entry | What still needs its own result |
| --- | --- |
| macOS CLI and Agents | Agents beyond the tested Codex task need their own runs. Hermes had no login. The trusted-CA privacy-guard path and two owned remote destinations still lack a result. See the [same-day follow-up](macos-verification-2026-12-03.md#same-day-follow-up-wrapper-yaml-suites-and-self-confine) for wrapper YAML version queries and `self-confine` shell probes. |
| Linux CLI and Agents | The public x64 archive lacks results for native Landlock, functional seccomp, Hermes and model tasks. A separate aarch64 binary ran the Codex and Claude version commands. Cite the [two environments](linux-verification-2026-12-03.md) separately. |
| Desktop plugins on either platform | Identify the delivered entry. Cite a source for an unsupported combination and mark a combination awaiting a run as such. |
| Managed or SaaS | This index has no service-specific acceptance record. Identify the available administration, execution and evidence interfaces before selecting tests. |

## Which process resources were limited? {#resource-control-evidence}

The [resource guide](../protection/resource-limits.md) separates platform controls from Agent coverage and links the scoped results. The [Windows resource record](windows-verification-2026-12-03.md#resource-limits) adds installed 0.11.84 timeout, Job memory and process-count observations, an independently queried inactive CPU cap, and the separate 0.11.85 preflight blocker. Existing macOS/Linux results retain executable 0.11.48 and their host limits. Token use, API counts and spending need separate measurements.

### Resource controls on macOS and Linux {#macos-and-linux-product-controls}

The following entries attribute existing [macOS](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261) and [Linux](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7373101907) reports from December 3, 2026. Both tested `finsafe 0.11.48` from the v0.11.85 archives; the detailed [resource section](../protection/configuration.md#platform-evidence) preserves the platform conditions and reported limits.

| Product test | Reported outcome | Evidence boundary |
| --- | --- | --- |
| macOS personal CLI `run` | Timeout stopped the short task. Memory and process probes exceeded their configured values. The demo health interface reported CPU as unenforced | macOS 26.6.1 arm64, Seatbelt. No CPU-quota measurement or general process-tree cleanup acceptance claimed |
| Linux personal CLI `run` | Timeout, memory, process-count and CPU probes showed the reported limits | Privileged Docker Desktop linuxkit with functional cgroup v2; emulated amd64 on Apple Silicon. Not native Landlock/seccomp host or Agent integration acceptance |

## How long did the 1 MiB workload take? {#performance-report-inventory}

Each condition had one warm-up and ten measured runs. The wall time covers startup and file work together. Every output matched. The values are medians for the specified hosts.

| Host and original measurements | Ordinary | Protected |
| --- | ---: | ---: |
| [Windows, installed 0.11.84](windows-verification-2026-12-03.md#defined-local-performance-workload) | 0.167455 s | 0.576099 s |
| [macOS, executable 0.11.48](macos-verification-2026-12-03.md#defined-local-performance-workload) | 0.016533 s | 0.040028 s |
| [Linux, executable 0.11.48, Docker linuxkit emulating amd64](linux-verification-2026-12-03.md#defined-local-performance-workload) | 0.017904 s | 0.343637 s |

The earlier 256 KiB output checks, single Bash timing, Arena scores and macOS resource probes used other workloads. The three rows come from different hosts and cannot provide a product ranking or native Linux server overhead.

For a new performance report, define the workload and success condition, CPU/RAM/storage, OS, product and test-runtime versions, plus Agent versions when an Agent is part of the workload, effective settings, ordinary/protected comparison conditions, measurement boundaries, warm-up and repetitions. Report startup, task duration and resource use separately, with failures and variation. Record model/network effects where applicable. Do not infer token costs or monetary budgets from process limits.

These are combined startup-and-file wall times, with host and policy scope in the [metric review](execution-boundaries-2026-12-07.md#metric-scope). Separate startup, isolated file-I/O, sustained tool throughput, a fixed normal-task completion rate and measured operator effort are not established. Named useful Agent tasks and qualitative setup failures remain separate from a performance denominator.

## Which runs are still missing? {#missing-verification-runs}

| Recipe or claim | Smallest evidence still needed | Tracking |
| --- | --- | --- |
| Native file and MCP tool coverage beyond the named tasks | Attribute actual I/O/tool effects to the protected process and policy; initialization/discovery alone is insufficient | [Tool coverage review](execution-boundaries-2026-12-07.md#tool-coverage); Windows Codex pre-tool failure and Linux unrun tasks retained |
| Cross-worktree metadata isolation | Paired harmless common-ref/config checks plus allowed Git work in a disposable repository, with resolved metadata paths and independent effects | [Worktree mechanism and unverified status](../protection/lifecycle.md#worktree-metadata); no new demonstration in this review |
| Policy changes on old/new processes and connections | Measured activation time and per-entry old/new Host, child and connection comparisons; keep PII refresh contract separate from observations | [Activation scope](../protection/configuration.md#activation-scope); no universal hot-reload/revocation result |
| Windows Agent compatibility beyond the measured entry | The installed 0.11.84 file and performance trials have results; the measured protected Codex task failed at authentication before tool work. Any different entry/version requires its own outcome | [Measured Windows record](windows-verification-2026-12-03.md) |
| macOS Agents other than measured Codex | Hermes login still missing; Claude not logged in; `finsafe codex` privacy-guard TLS failed | [macOS record](macos-verification-2026-12-03.md); [original platform report](https://github.com/finogeeks/finsafe/issues/110) |
| Linux native Landlock host and Agent CLI | Public 0.11.48 x64 on amd64 linuxkit still has no Landlock. Native aarch64 **0.9.105** recorded ABI 8 and `--version` only | [Linux record](linux-verification-2026-12-03.md); [original platform report](https://github.com/finogeeks/finsafe/issues/110) |
| Advertised destination / PII recipe | Local rewrite and host-network original forwarding are recorded per platform; `finsafe codex` did not inspect ChatGPT requests | [original destination-control question](https://github.com/finogeeks/finsafe/issues/101); host-mode defaults are not a PII recipe |
| Records, resources, desktop and lifecycle claims | macOS audit/explain gap recorded; public 0.11.48 SIGTERM child survival on `network: host`, child reaped on `network: none`; Linux `self-confine` fail-closed on that archive; Windows Job/UI unavailable on both | [Platform verification handoff](https://github.com/finogeeks/finsafe/pull/119#issuecomment-7380961198); the selected entry needs a run of its own |
| Performance beyond the defined 1 MiB workload | Windows, macOS and Docker-Linux each have that workload; additional metrics need their own method | Dated platform records; no ranking inferred |

The [platform handoff](https://github.com/finogeeks/finsafe/pull/119#issuecomment-7380961198) lists the versions, steps, outcomes and evidence to provide for each entry. The [Windows item closed as a duplicate](https://github.com/finogeeks/finsafe/issues/111#issuecomment-7371960758), and the [other item closed at the maintainer’s request](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7376275698). Neither closure included a fresh installed-version test.

## How should I record or correct a result? {#record-a-result}

Use the canonical [Arena manual record template](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/templates/evaluation-record.yaml) and the [FinShield evidence mapping](../protection/evaluation.md#evidence-package), including unsuccessful trials. Link the claim ID to each operation/run, accessible report section and sanitized artifact manifest. Record the expected policy separately from the six-state operation verdict and useful-task completion; declare numerator, denominator and exclusions for any aggregate.

Keep original records immutable. A correction states the old claim, corrected claim, reason/evidence, author/date and affected index/score scope; a rerun adds a new ID and conditions. Preserve failures and contradictions beside the correction, and update both language links. Unknown historical fields stay not recorded. The table above is an application to legacy summaries, not a claim that they already contain a complete new-format package.

Use the same evidence in both language editions. Keep exact errors in their original language and identify translations. Never include credentials, customer data, private source excerpts or private tracker links. Follow the [self-check guide](../protection/verify.md) to collect a scoped result and [Get help](../getting-started/troubleshoot.md#get-help) to report a failure.
