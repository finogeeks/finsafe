---
pageType: record
---

# Agent tool boundaries: execution coverage and evidence review (2026-12-07)

<a id="tool-boundaries-and-evidence-review--december-7-2026"></a>

[中文](../../zh-CN/reference/execution-boundaries-2026-12-07.md) · [Evidence index](verification.md) · [Agent execution entries](../agents/README.md#locate-the-tools-that-actually-execute)

This review of Agent tool boundaries uses existing FinShield records for named file, process and task results under particular policies. They do not establish universal native-tool coverage, cross-worktree metadata isolation, immediate policy revocation or general performance overhead. This review fills the documentation gaps for [#127](https://github.com/finogeeks/finsafe/issues/127) using public sources and earlier evidence. **No product, Agent, sandbox, performance, UI or native-confirmation trial was run for this review.**

Review date: December 7, 2026 (Asia/Shanghai). Public source snapshot: [530f8c4](https://github.com/finogeeks/finsafe/tree/530f8c4bcec2894c146a04086527a2b80b027bb9). The latest release listed during this review was [v0.11.87](https://github.com/finogeeks/finsafe/releases/tag/v0.11.87); older records below retain their actual binaries, entries and dates. Reviewing a newer release does not extend the acceptance scope of those records.

## What already exists

| Existing work | Reused answer and remaining limit |
| --- | --- |
| [#104](https://github.com/finogeeks/finsafe/issues/104), delivered by #117 | [Platform resource guide](../protection/resource-limits.md): timeout, memory, process and CPU mechanisms/results. Windows 0.11.84 CPU rate control was inactive despite envelope text; 0.11.85 preflight blocked. No model-spend budget follows |
| [#106](https://github.com/finogeeks/finsafe/issues/106), delivered by #119/#121 | [Agent selection and execution chains](../agents/README.md), [compatibility matrix](../agents/compatibility.md): separate CLI, Desktop, IDE and services. Its accepted live-browser interaction gap is not a product failure or new coverage result |
| [#107](https://github.com/finogeeks/finsafe/issues/107), #113 and later updates | [Self-check](../protection/verify.md), [evidence index](verification.md) and dated Windows/macOS/Linux records already own methods and measurements; do not create replacement benchmark or fixture systems |
| [#110](https://github.com/finogeeks/finsafe/issues/110) | macOS personal CLI and Codex task; public Linux x64 Docker component checks; separate aarch64 0.9.105 follow-up. [Maintainer-requested closure](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7376275698) retained missing Linux Agent/Landlock acceptance and macOS login failures |
| [#111](https://github.com/finogeeks/finsafe/issues/111) | [Closed as duplicate tracking](https://github.com/finogeeks/finsafe/issues/111#issuecomment-7371960758), consolidated into #110; no additional Linux run |
| AppContainer / Git Bash reports | [29 mechanisms and six entry flows](appcontainer-child-process-experiments.md); [69 functional checks](msys-git-bash-experiments.md). Different authorization/DLL conditions, failures, timeouts, unavailable identities and corrections stay in the originals |
| #125 / #126 | Reuse [verdict and evidence rules](../protection/verify.md#operation-verdicts) and the [PII delivery ledger](pii-delivery-2026-12-07.md#trials). Demo delivery and component status do not establish real-Agent request coverage or policy-refresh behavior |

This review adds boundary attribution, shared-metadata limits, activation scope and metric gaps to the canonical pages. It does not reconstruct missing historical run IDs, samples, host details or raw captures.

## Source mechanism, delivery, defaults and observations

| Evidence layer | Public basis | Permitted conclusion |
| --- | --- | --- |
| Mechanism | Microsoft's [AppContainer isolation](https://learn.microsoft.com/en-us/windows/win32/secauthz/appcontainer-isolation); Git's [worktree](https://git-scm.com/docs/git-worktree) and [repository layout](https://git-scm.com/docs/gitrepository-layout) manuals | Explains OS resource boundaries and shared Git state; not FinShield installed acceptance |
| Delivered integration source | Snapshot's [DSH desktop entry](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/integrations/dsh/windows/src/desktop.js), [activation logic](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/integrations/dsh/windows/updater/common/activation.js), [OpenCode Host](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/integrations/opencode/windows/src/host.js) and [Desktop attachment](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/integrations/opencode/windows/src/desktop.js); package manifests identify 0.11.87 | Code selects/observes the Host, activation and existing-service attachment. It does not enumerate or test every native file or MCP tool implementation |
| Bundled defaults | Snapshot's [DSH Candidate](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/integrations/dsh/windows/policy/candidate.yaml) and [OpenCode Candidate](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/integrations/opencode/windows/policy/candidate.yaml) | Both declare `filesystem_coverage.root: read_write`, explicit path exceptions and `network.mode: host`. These are bundled inputs, not an observation of a particular machine's Effective/preparation or all-workspace isolation |
| Effective configuration and results | Original records' selected policy, preparation/digest, actual process and independent file/receiver checks | Only the named operation/entry. A policy hash, protected status, discovery response or documentation build alone is insufficient |

The public repository does not expose every native runtime implementation. No private code or tracker content is used here. For actual default scope, follow [Plugin defaults](../protection/defaults.md); for supported setters, use [Configuration](../protection/configuration.md), rather than treating a YAML field as a plugin editing interface.

## Tool-by-tool attribution {#tool-coverage}

| Entry / operation | Boundary and existing evidence | Unverified part |
| --- | --- | --- |
| Native file read/search/edit | File access belongs to the process doing the I/O, including in-process tools. The [macOS Codex record](macos-verification-2026-12-03.md#complete-agent-file-and-host-network-checks-through-run) reports shell reads and file-change tool effects under the selected 0.11.48 host-network `run` | Universal native-tool coverage; Windows Codex failed authentication before tools; Linux Agent LLM tasks absent. Shell success cannot substitute for another tool's result |
| Shell and descendants | Windows 0.11.72 AppContainer and Git Bash records retain observed identities, runtime versions and child output. Existing FinShield authorization and the compatibility MSYS DLL are distinct comparison conditions | All shells, arbitrary descendants, current-release compatibility and every resource boundary. Timeout/cancel of a direct child is not universal tree cleanup |
| Local stdio MCP | AgentScope 2.0.12 and OpenCode 1.19.6 initialized/discovered/closed synthetic services in the Windows records | No MCP tool invocation, independent file effect or useful model task in those MCP rows |
| HTTP MCP, existing browser, build daemon, remote service | Calling the service does not move its process into the caller's sandbox. Its identity, accessible files, credentials and business authorization are separate | No service-side containment or remote-action acceptance established by the reviewed local tests |

The [canonical execution guide](../agents/README.md#locate-the-tools-that-actually-execute) owns these boundaries. Browser/IDE forms, managed/SaaS workers and external services require their own delivered entry and evidence. A failure before the intended operation is startup-failed or unresolved for that effect, not a credited block.

## Compatibility, useful work and measured cost {#metric-scope}

The [performance inventory](verification.md#performance-report-inventory) and dated reports retain all numbers and variation. The three December 3 measurements combine process startup and a fixed 1 MiB SHA-256 workload. Each uses one warm-up per condition and ten measured ordinary/protected pairs, timed from process creation to exit; no model request is in that workload.

| Environment / policy | What the existing record can support | Limits |
| --- | --- | --- |
| Windows 11 Pro 23H2 x64, Core 7 240H, 31.5 GiB, NVMe/NTFS; installed 0.11.84, existing prepared standalone Effective and transparent Inspector | [PowerShell file workload](windows-verification-2026-12-03.md#defined-local-performance-workload); all 22 warm-up/measured outputs matched | Working desktop; not plugin host-mode defaults or 0.11.87 acceptance. Protected Codex 0.152.0 task failed before tools |
| macOS 26.6.1 arm64, Apple M5 10 cores, 16 GiB; v0.11.85 archive / 0.11.48, explicit Seatbelt host-network wrapper | [Shell/shasum workload](macos-verification-2026-12-03.md#defined-local-performance-workload); all 20 measured outputs matched. Separate Codex 0.152.0 `gpt-5.6-luna` task produced checked useful output | Storage details not recorded; working laptop. Successful task used Codex approval/sandbox bypass under FinShield as disclosed; privacy-guard shortcut failed TLS. Not equivalent to Windows policy |
| Ubuntu 24.04.5, linuxkit 7.0.12, privileged Docker Desktop 29.7.2 on that Mac, emulated amd64; v0.11.85 archive / 0.11.48 `run` | [sha256sum workload](linux-verification-2026-12-03.md#defined-local-performance-workload); all measured digests matched | No native-server/storage-specific claim; exact guest CPU/RAM allocation not recorded. No Landlock/seccomp in this public x64 condition; no Agent LLM task |

| Requested metric | Evidence status after this review |
| --- | --- |
| Combined startup + file-operation wall time | Recorded for the workloads above; it cannot be split into standalone startup latency and isolated file-I/O cost from these summaries |
| Tool execution | Historical functional output/identity checks exist. No general per-tool latency or sustained-throughput benchmark |
| Normal task completion | Named CodeBuddy Bash and macOS Codex tasks exist, with separate failures retained. No fixed normal-task suite, completion-rate denominator or repeated model-cost comparison |
| Operator cost | Prerequisite, authorization, login, TLS and cleanup difficulties are recorded qualitatively; no timed setup/recovery study, prompt-count series, labor cost or spending estimate |

No cross-platform ranking, common security policy, complete-Agent success rate or latest-release performance claim follows. Raw timing samples remain local in the original reports; no new public raw archive is implied. Future measurements use the existing [fixed-condition and evidence rules](../protection/verify.md#evaluation-plan), with failures and exclusions retained.

## Worktree evidence {#worktree-evidence}

Git's shared-metadata mechanism is documented in the [lifecycle guide](../protection/lifecycle.md#worktree-metadata). The reviewed AppContainer and Git Bash reports test process/runtime flows, not paired access to two worktrees' common metadata. Platform file fixtures were not shared-ref/config fixtures. They therefore **cannot support a FinShield cross-worktree metadata isolation claim**. This is an evidence gap, not a newly reproduced vulnerability.

Windows, macOS and Linux worktree isolation remain unverified. The plugin's broad writable baseline and separate working directories cannot supply that missing result. A future harmless disposable-repository comparison must also show legitimate Git work still completes under its actual policy; no such demonstration was run in this documentation task.

## Activation evidence {#activation-evidence}

The [activation table](../protection/configuration.md#activation-scope) owns supported setters, restart points and old/new-process distinctions. Existing macOS 0.11.48 and public Linux x64 0.11.48 Docker records show an old `run` retaining write access after saving YAML, followed by a new `run` denying the write under the changed policy. Separate macOS `self-confine` and Codex host-network results are recorded; Linux `self-confine` failed closed.

Windows plugin workflows require their documented preparation/authorization and exit/reopen; they are delivery contracts here, not fresh paired activation trials. The public [PII apply script](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/pii-plugins/examples/redactor/apply_network_policy.py) writes Candidate, materializes Effective and requests Inspector refresh. Its [walkthrough](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/pii-plugins/examples/redactor/README.md#what-the-script-applies) distinguishes subsequent requests from requests already processing. That is not a measured refresh or revocation result.

Exact propagation delay, old-Host/new-child policy selection, established versus new TCP/keep-alive/WebSocket/HTTP MCP connections, and managed-worker updates remain unverified. No connection was opened or revoked for this review. The existing [PII ledger](pii-delivery-2026-12-07.md#trials) retains indeterminate delivery and unresolved conformance for D03/D09; no demo result is promoted to policy-activation acceptance.
