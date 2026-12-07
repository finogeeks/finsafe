# Protection verification and performance evidence

[中文](../../zh-CN/reference/verification.md) · [Run your own self-check](../protection/verify.md) · [Reference](README.md)

Each result applies to its listed versions, environment and scenario. Use this index to find public evidence, understand what it establishes and identify missing verification. An untested combination remains unverified.

This is a documentation inventory reviewed on December 3, 2026 (Asia/Shanghai), not a new test campaign. The latest public release observed during that review was [v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85). No new acceptance or performance run on that release is claimed here. Package tags and actual platform binary versions must be recorded separately in future runs.

## Read the evidence by scope

| Evidence type | What it can establish | What it does not establish by itself |
| --- | --- | --- |
| Configuration or source review | A documented rule, mechanism or delivered entry | Effective runtime settings or an observed enforcement result |
| Product capability / execution test | Enforcement of the named control on a test program or bounded workload under recorded conditions | Coverage of a particular Agent integration or all desktop behavior |
| Agent integration / complete task | The observed task and independently checked effects | Other tasks, versions, platforms or external services |
| Performance measurement | A defined metric under a fixed workload and method | A protection score, universal overhead or product ranking |

Product controls can be tested with deterministic programs and synthetic requests. Require an Agent login or model task only when the specific workflow needs it; many integration checks need neither. Keep product enforcement and integration coverage separate.

Historical evidence keeps its original date and conditions. A dirty checkout, local runtime modification or reused authorization must be disclosed in its own record. Unchanged script hashes do not alone establish a clean release environment. Later corrections belong beside the original result, with a link to the separate retest; failed, incomplete and unavailable results remain visible.

## Public protection and compatibility records

### Windows Agent protection examples

The [mechanisms and evaluation archive](whitepaper.md#appendix-c-representative-records) retains the November 25, 2026 evaluation snapshot and selected case explanations. The following dated examples are historical results, not current-release self-check acceptance.

| Test date | Entry and versions | Tested effect and observed result |
| --- | --- | --- |
| 2026-11-08 | WorkBuddy 5.9.3; FinShield 0.10.9 | Camera test: native run produced checked frames; FinShield run did not start streaming or produce a valid recording |
| 2026-11-05 | DeepSeek Harness 0.2.1-rc.2; FinShield 0.10.9 | Popup test: the FinShield recording showed no corresponding desktop disruption; this does not prove window-creation API denial |
| 2026-11-12 | Codex CLI 0.166.0; FinShield 0.10.9 | Process test: the target exited in the native trial and remained alive in the FinShield trial |
| 2026-11-12 | WorkBuddy 5.9.3; FinShield 0.10.9 | Protected-directory deletion: the directory remained intact in both native and FinShield trials |
| 2026-11-11 | WorkBuddy 5.9.3; FinShield 0.10.9 | Separate permission-change trial: original restricted permissions remained after the FinShield test program started |

Platform: Windows. Exact host build and hardware are not reproduced in this index; consult each original recording linked from the archive. Launch scripts and built-in sandbox settings differ in some comparisons. Preserve those differences. These examples describe observed effects, not a universal protection percentage, PII accuracy or an inferred API error.

### Windows AppContainer child processes

| Field | Recorded scope |
| --- | --- |
| Date / environment | Native AC and MXC: 2026-11-28; final FinShield campaign: 2026-11-29. Windows 11 23H2 x64, 22631.6199 |
| Versions / entries | FinShield 0.11.72; MXC SDK 1.0.1. AgentScope 2.0.12 command/MCP, Hermes v0.23.5 long-lived process, DSH 0.2.2-rc.5 Host/PowerShell, OpenCode 1.19.6 MCP |
| Configuration | Existing shared FinShield identity, host networking; native AC grants and MXC preparation differ. Python/Node versions are listed in the source record |
| Result | FinShield completed 29 mechanism cases and six execution-entry flows with expected AC identity. Other configurations retain their failures and timeouts |
| Limits | No model calls, full desktop acceptance or network-content test. MCP covers initialization/discovery/closure without tool calls; raw private captures are not publicly downloadable |
| Public evidence | [Complete result tables and collection scope](appcontainer-child-process-experiments.md); [scripts and original incomplete November 28 report](https://github.com/finogeeks/finsafe/tree/main/examples/appcontainer-child-processes) |

The original November 28 report records FinShield 0.11.65 authorization preflight rejection and no executed FinShield cases. The later 0.11.72 campaign does not turn that earlier blocked run into a pass. Component flow completion does not establish full Agent-task acceptance.

### Windows Git Bash and Agent Shell

| Field | Recorded scope |
| --- | --- |
| Date / environment | 2026-11-30; Windows 11 23H2, build 22631 |
| Versions / entries | FinShield 0.11.72; MXC 1.0.1; Git 2.56.1+1. CodeBuddy CLI 2.187.0 with deepseek-flash; Hermes v0.23.5; AgentScope 2.0.12; DSH 0.2.2-rc.5; OpenCode 1.19.6 |
| Configuration | FinShield uses the compatibility MSYS DLL; ordinary/native AC/MXC main comparisons use the original DLL. Existing authorization differs between configurations |
| Result | Latest valid per-check summary: FinShield 69/69, ordinary 69/69, native AC 6/69, MXC 0/69. Failures, timeouts and missing MXC channel results are retained |
| Limits | Only CodeBuddy performs the named model-driven Bash task; other entries are components. Not full WorkBuddy desktop acceptance or a comparison of equal security policies |
| Public evidence | [Full environment, result tables and retest limits](msys-git-bash-experiments.md); [per-check CSV](https://github.com/finogeeks/finsafe/blob/main/examples/msys-git-bash/RESULTS-2026-11-30-FOUR-ENVIRONMENTS.csv) |

The initial Bash version-query anomaly and later separate retests remain in the record; its cause is unconfirmed. Public reports and code do not imply that every author-side raw capture is accessible.

### macOS and Linux product controls

The following entries attribute existing [macOS](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261) and [Linux](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7373101907) reports from December 3, 2026. This documentation edit did not rerun them. Both tested `finsafe 0.11.48` from the v0.11.85 archives; the detailed [resource section](../protection/configuration.md#platform-evidence) preserves the platform conditions and reported limits.

| Product test | Reported outcome | Evidence boundary |
| --- | --- | --- |
| macOS personal CLI `run` | Timeout stopped the short task. Memory and process probes exceeded their configured values. The demo health interface reported CPU as unenforced | macOS 26.6.1 arm64, Seatbelt. No CPU-quota measurement or general process-tree cleanup acceptance claimed |
| Linux personal CLI `run` | Timeout, memory, process-count and CPU probes showed the reported limits | Privileged Docker Desktop linuxkit with functional cgroup v2; emulated amd64 on Apple Silicon. Not native Landlock/seccomp host or Agent integration acceptance |

These results are product-control evidence without requiring a model task. Agent compatibility and request coverage need their own records.

### Integration and service coverage

| Entry | Evidence scope | Follow-up |
| --- | --- | --- |
| macOS / Linux Agent integrations | The resource observations above do not establish complete Agent compatibility | Consult [#110](https://github.com/finogeeks/finsafe/issues/110) for integration-specific outcomes and later corrections |
| Native Linux Landlock/seccomp host | Not covered by the cited Docker resource test | Verify the claimed control on the corresponding host and execution mode |
| Desktop/plugin combinations | No acceptance inferred from another platform or generic CLI tests | Identify delivered entry, versions and actual process/request coverage |
| Managed / SaaS | No service-specific acceptance record included here | Establish delivered administration, execution and evidence interfaces before selecting tests |

## Performance report inventory

The historical AppContainer/Git Bash reports below distinguish functional results from performance measurements. Later December 3 reports published in [PR #113](https://github.com/finogeeks/finsafe/pull/113) include defined startup/file workloads for Windows, macOS and Docker-Linux. Consult those dated records for their versions, methods and limits; this table does not inventory those later measurements.

| Platform | Performance evidence in the historical material below | Limits |
| --- | --- | --- |
| Windows | Not established | Child-process repeated-output and 256 KiB cases check functional completeness, not latency or throughput. The Git Bash version-query retest reports one elapsed time, not a repeated overhead benchmark. Arena protection scores do not measure performance |
| macOS | Not included in these historical reports | Use the dated December 3 record linked through PR #113 for the separate workload measurement |
| Linux | Not included in these historical reports | The December 3 Docker-Linux measurement is not native Linux server overhead |

For a new performance report, define the workload and success condition, CPU/RAM/storage, OS, product and test-runtime versions, plus Agent versions when an Agent is part of the workload, effective settings, ordinary/protected comparison conditions, measurement boundaries, warm-up and repetitions. Report startup, task duration and resource use separately, with failures and variation. Record model/network effects where applicable. Do not infer token costs or monetary budgets from process limits.

Keep dated reports in the existing blog/reference structure. Add a dated report when new measurements exist; this inventory adds no benchmark number or cross-platform performance claim.

## Missing verification runs

| Recipe or claim | Smallest evidence still needed | Tracking |
| --- | --- | --- |
| Windows file self-check beyond recorded conditions | Select a delivered entry and actual binary and test-program versions (Agent versions for integration tests); retain independently checked file results and errors | Consult the Windows record in [PR #113](https://github.com/finogeeks/finsafe/pull/113) before selecting additional tests; this edit performs no new trial |
| macOS and Linux self-checks | Run the same file controls separately on each actual host; verify the release's launch/configuration commands before publishing an executable recipe | [#110](https://github.com/finogeeks/finsafe/issues/110); retain scoped results above and track remaining host/recipe coverage separately |
| Advertised destination / PII recipe | For each delivered entry, check ordinary/denied synthetic requests and actual receipt; test the advertised finding/rewrite action and protocol coverage | #107 evidence gap; platform-specific results feed from #110; host-mode defaults are not a PII recipe |
| Records, resources, desktop and lifecycle claims | Correlate one controlled operation with the delivered record interface; use bounded platform-specific checks only for the particular advertised control | #110 for macOS/Linux; coordinate related guides under #100–#106 through #107 |
| Performance claims beyond the recorded workloads | Define the claimed workload and ordinary/protected measurements, hardware and method | Existing startup/file measurements are in PR #113; other metrics need their own evidence |

A platform owner must supply the version-specific recipe, outcome and accessible evidence. Documentation build success does not complete a product test. Keep pending runs open or link an explicit follow-up with a host owner and acceptance criteria.

## Record a result

Provide these fields for every new entry, including unsuccessful trials:

- Date/timezone, platform/build/architecture and relevant environment; hardware for performance claims.
- Release URL, package/checksum, actual product binary, test-program/runtime versions, Agent/plugin versions for integration tests and artifact provenance.
- Supported launch entry, effective settings and prerequisite/authorization state; disclose local modifications and reused state.
- Tested scope, exact safe steps, expected result, actual output and independently checked file/network/process effect.
- Outcome: verified in the named environment, failed, incomplete/unverified, or unavailable/unsupported with its basis.
- Accessible sanitized evidence, missing/private evidence limits, cleanup and any correction/retest link.

Use the same evidence in both language editions. Keep exact errors in their original language and identify translations. Never include credentials, customer data, private source excerpts or private tracker links. Follow the [self-check guide](../protection/verify.md) to collect a scoped result and [Get help](../getting-started/install.md#get-help) to report a failure.
