# Protection verification and performance evidence

[中文](../../zh-CN/reference/verification.md) · [Run your own self-check](../protection/verify.md) · [Reference](README.md)

Each result applies to its listed versions, environment and scenario. Use this index to find public evidence, understand what it establishes and identify missing verification. An untested combination remains unverified.

This inventory was reviewed on December 3, 2026 (Asia/Shanghai) and extended on December 4, 2026 with published file-access and owned-receiver `run` procedures. The latest public release observed was [v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85). The Windows record contains installed-0.11.84 file/Agent/performance trials and separate 0.11.85 Inspector-demo trials. The macOS pages distinguish #110 personal-CLI measurements from a later Codex complete-Agent and performance record on the same archive's reused 0.11.48 binary, plus same-day wrapper YAML `--version` suites and the December 4 shell-procedure rerun. The Linux page records Docker Desktop linuxkit personal-CLI results for public **0.11.48 x64** (undeclared-read success without Landlock; overlay-tmpfs later passed; December 4 cgroup EBUSY then delegated-slice rerun) and, separately, unix CLI **0.9.105** aarch64 Landlock ABI 8. Package tags and actual platform binary versions are recorded separately; one entry's result does not establish another entry's acceptance.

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

The [existing file-access comparison](../getting-started/demos.md#macos-and-linux-compare-file-access) is a component recipe. The two-owned-destination procedure in the self-check guide is a verification method, not a description of every reported macOS network probe. Keep the reported configuration and errors beside each conclusion.

### macOS Codex complete-Agent and performance

The [December 3 macOS verification record](macos-verification-2026-12-03.md) adds an authenticated Codex CLI 0.152.0 task on the same v0.11.85 / executable 0.11.48 host. Hermes remained unauthenticated; Claude Code was not logged in.

| Scope | Observed result |
| --- | --- |
| `finsafe --policy` host-network `run` wrapping Codex `exec` (`gpt-5.6-luna`) | Allowed workspace read/model/write completed; host confirmed `FINSHIELD113-R1-OK`. Read-only read succeeded; overwrite/delete, undeclared deny read, custom credential read and outside-workspace write failed with `Operation not permitted`; files unchanged or absent. Owned loopback POST stored `FINSHIELD113-NET-OK` |
| Advertised `finsafe codex` (privacy_guard, `tls_terminate`) | Model requests failed with `invalid peer certificate: UnknownIssuer` to ChatGPT WebSocket. No marker file. This is a failed privacy-guard Agent task, not a file-tool deny |
| Default Codex model `gpt-6.2-sol` | Ordinary control failed with `model_not_in_accessible_catalog` before the accessible-model trials |
| Host-network PII | Agent POSTed original synthetic `11010519491231002X` to the owned receiver. Local `privacy verify` rewrote that sample; ChatGPT request-path inspection was not delivered on `finsafe codex` |
| Defined 1 MiB startup/file workload | Ten measured runs per condition after one warm-up each: median 0.016533 s ordinary, 0.040028 s protected; every digest matched |

`--audit`/`explain` still did not classify the observed filesystem EPERM. Wrapper SIGTERM left `/bin/sleep` running. Device recording was not authorized.

A same-day follow-up on the same 0.11.48 archive added wrapper-YAML `--version` for Codex 0.152.0, Claude 2.1.212 and Hermes 0.21.0 (Python interpreter; the bash wrapper was denied `libreadline`), isolation-test file/network denials, and `self-confine` echo / ssh / outside-write. Hermes oneshot and Claude `/login` still failed. Codex `gpt-4o` / `o4-mini` were not in the ChatGPT catalog; the complete-Agent model remains `gpt-5.6-luna`.

A later trial on that host measured configuration activation: saving a wrapper YAML did not change an already running `run` process; a new `run` or `self-confine` compiled a new `digest=` and then denied the target write with `Operation not permitted`. Authenticated Codex 0.152.0 host-network `exec` produced the same Agent-visible result. Isolated invalid YAML returned wrapper exit 2. See the [macOS record](macos-verification-2026-12-03.md#configuration-activation) and [CLI activation](../protection/configuration.md#personal-cli-on-macos-and-linux).

On December 4, 2026 the published shell file-access and owned-receiver `run` procedures were rerun on that host and archive. Workspace create/read and read-only read succeeded; overwrite/delete and omitted sensitive-path read returned `Operation not permitted`. Host `checkFixture` passed on unchanged bytes and failed when a disposable comparison target was changed or missing. Ordinary baseline, protected `network: host` and ordinary after-none each returned `FINSHIELD-NETWORK-CHECK`; `network: none` recorded inner curl 7 with no `trial=none` request. `self-confine` was not repeated. See the [macOS record](macos-verification-2026-12-03.md#december-4-run-procedures).

### Linux personal-CLI on Docker Desktop linuxkit

The [December 3 Linux verification record](linux-verification-2026-12-03.md) used privileged Docker Desktop 29.7.2, Ubuntu 24.04.5, kernel 7.0.12-linuxkit, linux/amd64 on Apple Silicon, public v0.11.85 linux-x64 archive containing `finsafe 0.11.48`. A Lima Ubuntu image download did not finish; this is not native Landlock acceptance for that archive.

| Scope | Observed result |
| --- | --- |
| File `run` | Workspace write/read and read-only read succeeded. Read-only overwrite/delete and outside-workspace write returned `Read-only file system`. **Undeclared deny-dir and custom credential reads succeeded** (`fully_enforced: false`) |
| `self-confine` | Fail-closed: `landlock policy was only partially enforced` |
| Network | Host-mode owned receiver stored `FINSHIELD113-LNET-OK`. `network: none` produced curl 7 (loopback) and 6 (DNS) |
| Resources / records | After documented cgroup delegation, `timeout_ms` killed `sleep 5`. Initial probe had `cgroup_functional: false`. `explain` found no classified denials. OverlayFS later passed with tmpfs scratch; seccomp stayed no |
| Agent | First public-x64 pass had no Agent CLI. Advertised `finsafe codex` fail-closed on Landlock. Follow-up `--version` used a separate 0.9.105 binary. Local `privacy verify` rewrote the synthetic resident-ID sample |
| Defined 1 MiB workload | Ten measured runs: median 0.017904 s ordinary, 0.343637 s protected; every digest matched. Do not quote as native x86_64 overhead |

Same-day follow-up on that **public 0.11.48 x64** guest: overlay helper passed when `TMPDIR` was tmpfs; existing `~/.ssh/id_rsa` deny-read passed; SIGTERM with `network: none` reaped the child; Landlock/`self-confine`/seccomp stayed no. A **separate** native aarch64 container on the same linuxkit kernel, after mounting `securityfs`, ran unix-workspace **`finsafe 0.9.105`** (not the public x64 archive): `probe` Landlock ABI 8, overlay/cgroup yes, undeclared credential **outside** the workdir denied, `self-confine` echo/ssh/outside-write passed, Codex 0.173.0 and Claude 2.1.335 `--version` under `run`. `seccomp_functional` stayed no. Hermes was not launched. LLM oneshots had no guest login. Do not copy the 0.9.105 Landlock rows onto the public linux-x64 package.

A later trial on the **public 0.11.48 x64** guest measured configuration activation: saving a wrapper YAML did not change an already running `run` process; a new `run` denied the target write with `Read-only file system`. Undeclared reads still succeeded. Every `self-confine` launch fail-closed with `landlock policy was only partially enforced`. Isolated invalid YAML returned wrapper exit 2. That activation sequence used no Agent CLI. See the [Linux record](linux-verification-2026-12-03.md#configuration-activation).

On December 4, 2026 the published shell procedures were rerun in the same class of privileged linuxkit guest. The first `run` failed with cgroup `Device or resource busy` while the shell remained in the root cgroup (INCONCLUSIVE). After delegating `/sys/fs/cgroup/finsafe.slice`, workspace write/read and read-only read succeeded; overwrite/delete returned `Read-only file system`; an undeclared custom sensitive-path **read succeeded**; owned-receiver baseline/host/after-none returned `FINSHIELD-NETWORK-CHECK` and none-mode inner curl 7 with no `trial=none` line. Cleanup `rmdir` stopped on leftover `.env*` masks and `.cache`. `self-confine` was not repeated. See the [Linux record](linux-verification-2026-12-03.md#december-4-run-procedures).

### Remaining platform and managed-entry checks

| Entry | Evidence status in this inventory | Remaining gap |
| --- | --- | --- |
| macOS CLI / selected Agent | Personal-CLI plus Codex host-network complete-Agent, performance and configuration activation recorded above. Wrapper YAML `--version` and `self-confine` shell probes added. `finsafe codex` privacy-guard TLS failed. Hermes login still missing | Other Agents, two owned remote destinations, and a trusted-CA privacy-guard path need their own records |
| Linux CLI / selected Agent | Public 0.11.48 x64 linuxkit personal-CLI recorded, including overlay-tmpfs, SIGTERM+`network: none` and `run` configuration activation. Native aarch64 **0.9.105** Landlock ABI 8 and Codex/Claude `--version` recorded separately | Public linux-x64 Landlock, `seccomp_functional`, Linux Hermes, and Linux Agent LLM tasks remain unexecuted |
| Desktop/plugin combinations on either platform | No acceptance inferred from Windows or generic CLI examples | Identify the delivered entry first; record unsupported combinations with a source, and unknown combinations as unverified |
| Managed / SaaS | No service-specific acceptance record included here | Establish delivered administration, execution and evidence interfaces before selecting tests |

[#110 was closed at the maintainer's request](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7376275698), with the remaining platform limits retained in the dated records. That closure is not a new test result. This guide and index were delivered through #107; neither documentation delivery nor a successful build completes the unexecuted tests below.

## Resource-control evidence

The [resource guide](../protection/resource-limits.md) separates platform controls from Agent coverage and links the scoped results. The [Windows resource record](windows-verification-2026-12-03.md#resource-limits) adds installed 0.11.84 timeout, Job memory and process-count observations, an independently queried inactive CPU cap, and the separate 0.11.85 preflight blocker. Existing macOS/Linux results retain executable 0.11.48 and their host limits. These checks do not establish token, API-count or monetary budgets.

## Performance report inventory

The review covered the canonical bilingual guides, [historical editions](history.md), the public AppContainer/Git Bash experiment reports and the dated platform records. Each measurement defines its workload, host, versions, timing boundaries and repetitions. Functional reports remain separate from those measurements.

| Platform | Current installed-version performance evidence | Limits |
| --- | --- | --- |
| Windows | Installed 0.11.84, defined startup/file workload | Ten measured runs per condition: median 0.167455 s ordinary and 0.576099 s protected. Earlier 256 KiB output checks, a single Bash elapsed time and Arena protection scores remain functional/security evidence, not this benchmark |
| macOS | Executable 0.11.48, defined startup/file workload | Ten measured runs: median 0.016533 s ordinary and 0.040028 s protected. #110 timeout and resource probes are controls, not this benchmark |
| Linux | Executable 0.11.48 in Docker linuxkit (emulated amd64), defined startup/file workload | Ten measured runs: median 0.017904 s ordinary and 0.343637 s protected. Not native server overhead |

For a new performance report, define the workload and success condition, CPU/RAM/storage, OS, product and test-runtime versions, plus Agent versions when an Agent is part of the workload, effective settings, ordinary/protected comparison conditions, measurement boundaries, warm-up and repetitions. Report startup, task duration and resource use separately, with failures and variation. Record model/network effects where applicable. Do not infer token costs or monetary budgets from process limits.

The dated records preserve each sample set's summary and method. This inventory makes no cross-platform performance claim.

## Missing verification runs

| Recipe or claim | Smallest evidence still needed | Tracking |
| --- | --- | --- |
| Windows Agent compatibility beyond the measured entry | The installed 0.11.84 file and performance trials have results; the measured protected Codex task failed at authentication before tool work. Any different entry/version requires its own outcome | [Measured Windows record](windows-verification-2026-12-03.md); platform execution acceptance is tracked through the PR handoff |
| macOS Agents other than measured Codex | Hermes login still missing; Claude not logged in; `finsafe codex` privacy-guard TLS failed | [macOS record](macos-verification-2026-12-03.md); [#110](https://github.com/finogeeks/finsafe/issues/110) |
| Linux native Landlock host and Agent CLI | Public 0.11.48 x64 on amd64 linuxkit still has no Landlock. Native aarch64 **0.9.105** recorded ABI 8 and `--version` only | [Linux record](linux-verification-2026-12-03.md); [#110](https://github.com/finogeeks/finsafe/issues/110) |
| Advertised destination / PII recipe | Local rewrite and host-network original forwarding are recorded per platform; `finsafe codex` did not inspect ChatGPT requests | [#101](https://github.com/finogeeks/finsafe/issues/101); host-mode defaults are not a PII recipe |
| Records, resources, desktop and lifecycle claims | macOS audit/explain gap recorded; public 0.11.48 SIGTERM child survival on `network: host`, child reaped on `network: none`; Linux `self-confine` fail-closed on that archive; Windows Job/UI unavailable on both | [Platform verification handoff](https://github.com/finogeeks/finsafe/pull/119#issuecomment-7380961198); guide delivery does not resolve these product limits |
| Performance beyond the defined 1 MiB workload | Windows, macOS and Docker-Linux each have that workload; additional metrics need their own method | Dated platform records; no ranking inferred |

A platform owner must supply the version-specific recipe, outcome and accessible evidence. Documentation build success does not complete a product test. Native Linux Landlock and the remaining Agent entries stay unverified until that evidence is available, regardless of the documentation issues' status. The [platform handoff](https://github.com/finogeeks/finsafe/pull/119#issuecomment-7380961198) lists the requested runs and result fields.

## Record a result

Provide these fields for every new entry, including unsuccessful trials:

- Date/timezone, platform/build/architecture and relevant environment; hardware for performance claims.
- Release URL, package/checksum, actual product binary, test-program/runtime versions, Agent/plugin versions for integration tests and artifact provenance.
- Supported launch entry, effective settings and prerequisite/authorization state; disclose local modifications and reused state.
- Tested scope, exact safe steps, expected result, actual output and independently checked file/network/process effect.
- Outcome: verified in the named environment, failed, incomplete/unverified, or unavailable/unsupported with its basis.
- Accessible sanitized evidence, missing/private evidence limits, cleanup and any correction/retest link.

Use the same evidence in both language editions. Keep exact errors in their original language and identify translations. Never include credentials, customer data, private source excerpts or private tracker links. Follow the [self-check guide](../protection/verify.md) to collect a scoped result and [Get help](../getting-started/install.md#get-help) to report a failure.
