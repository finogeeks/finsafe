# Protection verification and performance evidence

[中文](../../zh-CN/reference/verification.md) · [Run your own self-check](../protection/verify.md) · [Reference](README.md)

Each result applies to its listed versions, environment and scenario. Use this index to find public evidence, understand what it establishes and identify missing verification. An untested combination remains unverified.

This inventory was reviewed on December 3, 2026 (Asia/Shanghai). The latest public release observed was [v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85). The Windows record below contains new installed-0.11.84 file/Agent/performance trials and separate 0.11.85 Inspector-demo trials. The macOS entry summarizes separately reported personal-CLI measurements on that archive's reused 0.11.48 binary. Package tags and actual platform binary versions are recorded separately; one entry's result does not establish another entry's acceptance.

## Read the evidence by scope

| Evidence type | What it can establish | What it does not establish by itself |
| --- | --- | --- |
| Configuration or source review | A documented rule, mechanism or delivered entry | Effective runtime settings or an observed enforcement result |
| Component / execution-entry test | Behavior of the named API, tool or Host under recorded conditions | A complete model-driven Agent task or all desktop behavior |
| Complete Agent task | The observed task and independently checked effects | Other tasks, versions, platforms or external services |
| Performance measurement | A defined metric under a fixed workload and method | A protection score, universal overhead or product ranking |

Historical evidence keeps its original date and conditions. A dirty checkout, local runtime modification or reused authorization must be disclosed in its own record. Unchanged script hashes do not alone establish a clean release environment. Later corrections belong beside the original result, with a link to the separate retest; failed, incomplete and unavailable results remain visible.

## Public protection and compatibility records

### Windows installed-version self-check and performance

The [December 3 Windows verification record](windows-verification-2026-12-03.md) contains environment details, artifact hashes, observations and measurement method.

| Scope | Observed result |
| --- | --- |
| Installed FinShield 0.11.84, Windows 11 23H2 x64, PowerShell file tools | Both `run` and `self-confine` allowed workspace writes and read-only reads, denied read-only overwrite/deletion, and denied reading an existing prepared deny fixture. Host-side content checks confirmed the result |
| Codex CLI 0.152.0, accessible account model | Ordinary query succeeded. Protected app-server/exec attempts failed before file tools; protected login-status check returned `Access is denied. (os error 5)`. No successful complete-Agent result is claimed |
| 0.11.85 local Inspector demo | Actual receiver JSON confirmed ordinary forwarding, Block rejection and Warn forwarding of the original synthetic resident-ID text. Scope is the local mock-model request path |
| Defined 1 MiB startup/file workload, installed 0.11.84 | Ten measured runs per condition after one warm-up each: median 0.167455 s ordinary, 0.576099 s protected; every output matched. These are workload-specific wall times |

This is installed-artifact evidence with recorded hashes, not a byte comparison against a freshly extracted release installer. Failed setup and Agent attempts are retained in the dated record. Raw captures remain local; the linked report publishes sanitized findings and their limits.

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

### macOS personal-CLI measurements

The [macOS host report in #110](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261) records the following observations. They are attributed to that report, not independently rerun by this documentation task. [PR #112](https://github.com/finogeeks/finsafe/pull/112) proposes the corresponding platform-page updates.

| Field | Reported scope |
| --- | --- |
| Date / environment | 2026-12-03, +0800; macOS 26.6.1 (25G76), arm64; `/usr/bin/sandbox-exec` present |
| Package / binary | Public v0.11.85 `finshield-0.11.85-macos-arm64.tar.zst`; SHA-256 `38fbe07955cea277e640db66c8f32b6e88212e2d37135fddf00b5f25ae21569a`; reused `finsafe 0.11.48`, `tier1-only` |
| Entries / Agent | Personal CLI `run` / `self-confine` with explicit wrapper YAML, `visual-sandbox`, and `finsafe hermes`; Hermes 0.21.0. Codex/Claude were present but not accepted as complete tasks |
| File results | Declared workspace read/write and read-only reads succeeded; read-only write/delete, outside-workspace write, undeclared synthetic credential read and workspace `.env` copy were denied; host-side file state was checked |
| Network / PII | Host mode reached an owned loopback receiver; optional port deny and network-none probes were restricted. Visual allowlist and local synthetic PII rewrite were component checks; real-Agent content inspection remains unresolved |
| Resources / records / lifecycle | Short `run` timeout worked. Memory and process-count probes exceeded configured values; CPU was reported unenforced by the demo health interface. JSON captured inner errors, but audit/explain did not classify the observed filesystem EPERM. Wrapper SIGTERM left a child alive, subsequently cleaned up |
| Incomplete / unavailable | Hermes oneshot stopped with `No access token found for Nous Portal login`; no model-driven tool task completed. Windows Job/UI unavailable; camera/microphone, credential injection, remote API authorization and complete conversation recording not verified |
| Evidence limits | Public comment includes classifications and selected errors; raw captures remain local. Some network probes used example.com/example.org rather than two owned remote receivers. No general performance benchmark or Linux result follows from these observations |

The [existing file-access comparison](../getting-started/demos.md#macos-and-linux-compare-file-access) is a component recipe. The two-owned-destination procedure in the self-check guide is a proposed verification method, not a description of every reported macOS network probe. Keep the reported configuration and errors beside each conclusion.

### Remaining platform and managed-entry checks

| Entry | Evidence status in this inventory | Required follow-up |
| --- | --- | --- |
| macOS CLI / selected Agent | Personal-CLI measurements reported above; complete Hermes tool task unresolved after missing login | [#110 macOS track](https://github.com/finogeeks/finsafe/issues/110): retain component results and select an authenticated supported Agent task for remaining acceptance |
| Linux CLI / selected Agent | No new installed-version acceptance record collected by this documentation task | [#110 Linux track](https://github.com/finogeeks/finsafe/issues/110): actual host prerequisites, selected release/Agent and enforcement |
| Desktop/plugin combinations on either platform | No acceptance inferred from Windows or generic CLI examples | Identify the delivered entry first; record unsupported combinations with a source, and unknown combinations as unverified |
| Managed / SaaS | No service-specific acceptance record included here | Establish delivered administration, execution and evidence interfaces before selecting tests |

The December 3 macOS handoff reports that host's component measurements complete and Linux not started. Complete-Agent gaps remain explicit above. The linked task owns platform execution; #107 owns this shared guide and index. Retaining “unverified” wording does not complete missing execution, and the issue body's earlier unassigned status must be read with its later comment.

## Performance report inventory

The review covered the canonical bilingual guides, [historical editions](history.md), the public AppContainer/Git Bash experiment reports and the macOS handoff above. The new [Windows measurement](windows-verification-2026-12-03.md#defined-local-performance-workload) defines its workload, host, versions, timing boundaries and repetitions. Earlier functional reports remain separate from that measurement.

| Platform | Current installed-version performance evidence in this inventory | Existing material and its limits |
| --- | --- | --- |
| Windows | Installed 0.11.84, defined startup/file workload | Ten measured runs per condition: median 0.167455 s ordinary and 0.576099 s protected. Earlier 256 KiB output checks, a single Bash elapsed time and Arena protection scores remain functional/security evidence, not this benchmark |
| macOS | Not established | The handoff's timeout and bounded resource checks test controls, not comparative overhead; collect a separate host-specific benchmark |
| Linux | Not established | No qualifying performance report identified in the reviewed material; collect a separate host-specific measurement |

For a new performance report, define the workload and success condition, CPU/RAM/storage, OS, product/Agent/runtime versions, effective settings, ordinary/protected comparison conditions, measurement boundaries, warm-up and repetitions. Report startup, task duration and resource use separately, with failures and variation. Record model/network effects where applicable. Do not infer token costs or monetary budgets from process limits.

The dated Windows record preserves the actual samples' summary and method. This inventory makes no cross-platform performance claim.

## Missing verification runs

| Recipe or claim | Smallest evidence still needed | Tracking |
| --- | --- | --- |
| Windows Agent compatibility beyond the measured entry | The installed 0.11.84 file and performance trials have results; the measured protected Codex task failed at authentication before tool work. Any different entry/version requires its own outcome | [Measured Windows record](windows-verification-2026-12-03.md); platform execution acceptance is tracked through the PR handoff |
| macOS complete-Agent self-check | Preserve reported personal-CLI results; complete the file controls through an authenticated supported Agent tool, retaining actual tool output and host observations | [#110](https://github.com/finogeeks/finsafe/issues/110), component handoff available; complete Agent task unresolved |
| Linux self-check | Run the file controls on a Linux host; verify the release's launch/configuration commands before publishing an executable recipe | [#110](https://github.com/finogeeks/finsafe/issues/110), Linux not started in the handoff |
| Advertised destination / PII recipe | For each delivered entry, check ordinary/denied synthetic requests and actual receipt; test the advertised finding/rewrite action and protocol coverage | #107 evidence gap; platform-specific results feed from #110; host-mode defaults are not a PII recipe |
| Records, resources, desktop and lifecycle claims | Correlate one controlled operation with the delivered record interface; use bounded platform-specific checks only for the particular advertised control | #110 for macOS/Linux; coordinate related guides under #100–#106 through #107 |
| Current performance statement | A defined repeatable workload and ordinary/protected measurements on each claimed platform, with hardware and method | Pending; no benchmark or platform pass inferred |

A platform owner must supply the version-specific recipe, outcome and accessible evidence. Documentation build success does not complete a product test. Keep pending runs open or link an explicit follow-up with a host owner and acceptance criteria.

## Record a result

Provide these fields for every new entry, including unsuccessful trials:

- Date/timezone, platform/build/architecture and relevant environment; hardware for performance claims.
- Release URL, package/checksum, actual product binary, Agent/plugin versions, runtime versions and artifact provenance.
- Supported launch entry, effective settings and prerequisite/authorization state; disclose local modifications and reused state.
- Tested scope, exact safe steps, expected result, actual output and independently checked file/network/process effect.
- Outcome: verified in the named environment, failed, incomplete/unverified, or unavailable/unsupported with its basis.
- Accessible sanitized evidence, missing/private evidence limits, cleanup and any correction/retest link.

Use the same evidence in both language editions. Keep exact errors in their original language and identify translations. Never include credentials, customer data, private source excerpts or private tracker links. Follow the [self-check guide](../protection/verify.md) to collect a scoped result and [Get help](../getting-started/install.md#get-help) to report a failure.
