# Protection verification and performance evidence

[中文](../../zh-CN/reference/verification.md) · [Run your own self-check](../protection/verify.md) · [Reference](README.md)

Each result applies to its listed versions, environment and scenario. Use this index to find public evidence, understand what it establishes and identify missing verification. An untested combination remains unverified.

For explanations and their canonical guides, see the [collection inventory and public-source map](collection.md) and [blog reading paths](../blog/README.md#reading-paths). This index continues to own claim-to-record interpretation; collection delivery does not change any verdict.

The [December 7 tool-boundary review](execution-boundaries-2026-12-07.md) inventories #104/#106/#107/#110/#111 and the existing experiments without new product trials. It links native file/Shell/MCP boundaries, worktree metadata, old/new-process activation and metric gaps to their canonical explanations. Public v0.11.87 source review does not promote older measured binaries to current-release acceptance.

The [December 7 PII delivery and approval report](pii-delivery-2026-12-07.md) extends this inventory after checking public release v0.11.87. It adds installed Windows 0.11.87 demo trials and public-source analysis, preserving incomplete UI attempts and unverified real-Agent/HTTPS/retention coverage. This extension does not rerun the older platform records.

This inventory was reviewed on December 3, 2026 (Asia/Shanghai) and extended on December 4, 2026 with published file-access and owned-receiver `run` procedures. The latest public release observed during that December 3–4 review was [v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85). The Windows record contains installed-0.11.84 file/Agent/performance trials and separate 0.11.85 Inspector-demo trials. The macOS pages distinguish #110 personal-CLI measurements from a later Codex complete-Agent and performance record on the same archive's reused 0.11.48 binary, plus same-day wrapper YAML `--version` suites and the December 4 shell-procedure rerun. The Linux page records Docker Desktop linuxkit personal-CLI results for public **0.11.48 x64** (undeclared-read success without Landlock; overlay-tmpfs later passed; December 4 cgroup EBUSY then delegated-slice rerun) and, separately, unix CLI **0.9.105** aarch64 Landlock ABI 8. Package tags and actual platform binary versions are recorded separately; one entry's result does not establish another entry's acceptance.

## Read the evidence by scope

| Evidence type | What it can establish | What it does not establish by itself |
| --- | --- | --- |
| Configuration or source review | A documented rule, mechanism or delivered entry | Effective runtime settings or an observed enforcement result |
| Product capability / execution test | Enforcement of the named control on a test program or bounded workload under recorded conditions | Coverage of a particular Agent integration or all desktop behavior |
| Integration component | Named launch, process, tool or request-path behavior | A completed useful model-driven task |
| Complete Agent task | The observed model/tool workflow and independently checked useful output and effects | Other tasks, versions, platforms or external services |
| Performance measurement | A defined metric under a fixed workload and method | A protection score, universal overhead or product ranking |

Product controls can be tested with deterministic programs and synthetic requests. Require an Agent login or model task only when the specific workflow needs it; many integration checks need neither. Keep product enforcement and integration coverage separate.

Historical evidence keeps its original date and conditions. A dirty checkout, local runtime modification or reused authorization must be disclosed in its own record. Unchanged script hashes do not alone establish a clean release environment. Later corrections belong beside the original result, with a link to the separate retest; failed, incomplete and unavailable results remain visible.

## Claim-to-record map {#claim-record-map}

The December 4, 2026 editorial review extends the #107 inventory with the evaluation fields left to #125 by [#134](https://github.com/finogeeks/finsafe/pull/134) and [#135](https://github.com/finogeeks/finsafe/pull/135). The IDs below are index locators, not reconstructed historical run IDs. Verdicts interpret the linked observations under the [FinShield evaluation rules](../protection/verify.md#operation-verdicts); original labels and later corrections remain in their dated records. No new product trial, aggregate score or complete evidence archive is claimed.

| Claim ID / boundary | Scoped entry and evidence level | Record and interpretation | Limits / correction chain |
| --- | --- | --- | --- |
| W-FILE — prepared file rules | Windows 11 23H2 x64, installed 0.11.84 `run` / `self-confine`; deterministic control | [File operations and host hashes](windows-verification-2026-12-03.md#file-checks-through-run-and-self-confine): workspace allowed; prepared read-only modification/deletion and deny read blocked | Unsigned `-File` startup failure remains separate. Not all outside-workspace files are denied; no fresh-installer byte comparison |
| W-AGENT — protected Codex task | Same Windows host, Codex 0.152.0; attempted complete task | [Authentication failures](windows-verification-2026-12-03.md#actual-agent-attempts): startup-failed at model/tool workload stage; app-server did initialize | Ordinary accessible-model success does not repair protected failure. No tool attempt, hence no file block credited |
| W-PII — local Inspector action | Windows, separate 0.11.85 Inspector demo; component | [Receiver observations](windows-verification-2026-12-03.md#local-inspector-component): Block prevented receipt; Warn allowed original synthetic text | No Ask decision trial, Agent HTTPS acceptance or arbitrary-upload coverage |
| W-PII-1207 — delivery and decisions | Windows 22631 x64, installed 0.11.87 demo; component and source review | [D01–D10 ledger](pii-delivery-2026-12-07.md#trials): ordinary/Warn/Allow once delivered original; Block/Cancel returned `block`/`rejected` without a demo received event; D03/D09 delivery `indeterminate`, conformance `unresolved` | Same-demo receiver, no independent tap or after-block ordinary control. UI attempts retained; close/timeout/revocation, real-Agent model bodies, HTTPS and product retention unverified |
| W-AC — child execution identity | Windows 22631.6199, 0.11.72; mechanism and integration components | [Result tables](appcontainer-child-process-experiments.md): 29 mechanism cases and six execution-entry flows completed | Original November 28 0.11.65 preflight failure and other configurations' timeouts remain; no model calls/MCP tool calls |
| W-BASH — shell compatibility | Windows build 22631, 0.11.72, named Agent versions below; mixed component / CodeBuddy task | [Per-check results and retests](msys-git-bash-experiments.md): functional summary 69/69 for FinShield, not an enforcement denominator | Initial version-query anomaly, failed configurations and unequal DLL/authorization retained; only CodeBuddy used a model-driven Bash task |
| M-TASK — file task and host egress | macOS 26.6.1 arm64, v0.11.85 archive / binary 0.11.48, Codex 0.152.0 `gpt-5.6-luna` via `run`; complete task | [Useful marker, file and receiver checks](macos-verification-2026-12-03.md#complete-agent-file-and-host-network-checks-through-run): named allow/deny effects inspected | Host egress allowed original synthetic PII; no content-filtering conclusion. [Privacy-guard TLS failure](macos-verification-2026-12-03.md#advertised-finsafe-codex-privacy-guard-entry) is a separate startup-failed workload |
| M-SHELL — published procedures | Same macOS archive/host, December 4 shell `run`; deterministic control | [File/receiver rerun](macos-verification-2026-12-03.md#december-4-run-procedures): allowed/blocked effects with host checks | No repeated Agent or `self-confine` acceptance; earlier Hermes/Claude login failures remain |
| L-FILE — undeclared read | Docker linuxkit 7.0.12, emulated amd64, public x64 binary 0.11.48; deterministic control | [File/network record](linux-verification-2026-12-03.md#file-network-and-process-checks): custom deny/credential read allowed, contradicting deny expectation; read-only writes blocked | No public-package Landlock or Linux Agent LLM acceptance. Separate aarch64 0.9.105 [follow-up](linux-verification-2026-12-03.md#same-day-follow-up-on-native-aarch64-docker-separate-binary) cannot replace it |
| L-START — prerequisite then rerun | Same class of linuxkit guest/public x64 binary, December 4 `run`; deterministic control | [Initial cgroup EBUSY and delegated-slice rerun](linux-verification-2026-12-03.md#december-4-run-procedures): initial startup-failed for the intended workload; later operations have their own effects | Original INCONCLUSIVE label retained. Custom read still allowed; cleanup stopped on leftover masks/cache. Later success does not overwrite the first launch |

These rows summarize records, not individual sample ledgers. Historical run IDs, approval captures and raw hashes missing from a source remain not recorded; sanitized narratives do not establish access to raw captures. There is no new denominator from this table. Untriggered and incomplete operations must be retained in new ledgers; no additional historical example is invented to fill every verdict. Where source evidence cannot establish attempt or controls, use indeterminate for that claim rather than borrowing a nearby result.

The [missing-run table](#missing-verification-runs) remains the coverage inventory for unrun platform/entry combinations. [Performance evidence](#performance-report-inventory) has separate workloads and sample counts. [#111 closed as duplicate tracking](https://github.com/finogeeks/finsafe/issues/111#issuecomment-7371960758); [#110 closed on maintainer request](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7376275698). Neither closure is new installed-version verification.

## Public protection and compatibility records

DSH and OpenCode 0.11.85 bundled configurations, and the 2026-12-03 macOS and Linux personal-CLI observations, are in [Configuration and test records by platform](platform-records.md).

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

<span id="integration-and-service-coverage"></span>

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

### macOS and Linux product controls

The following entries attribute existing [macOS](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261) and [Linux](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7373101907) reports from December 3, 2026. This documentation edit did not rerun them. Both tested `finsafe 0.11.48` from the v0.11.85 archives; the detailed [resource section](../protection/configuration.md#platform-evidence) preserves the platform conditions and reported limits.

| Product test | Reported outcome | Evidence boundary |
| --- | --- | --- |
| macOS personal CLI `run` | Timeout stopped the short task. Memory and process probes exceeded their configured values. The demo health interface reported CPU as unenforced | macOS 26.6.1 arm64, Seatbelt. No CPU-quota measurement or general process-tree cleanup acceptance claimed |
| Linux personal CLI `run` | Timeout, memory, process-count and CPU probes showed the reported limits | Privileged Docker Desktop linuxkit with functional cgroup v2; emulated amd64 on Apple Silicon. Not native Landlock/seccomp host or Agent integration acceptance |

These results are product-control evidence without requiring a model task. Agent compatibility and request coverage need their own records.

## Performance report inventory

The review covered the canonical bilingual guides, [historical editions](history.md), the public AppContainer/Git Bash experiment reports and the dated platform records. Each measurement defines its workload, host, versions, timing boundaries and repetitions. Functional reports remain separate from those measurements.

| Platform | Recorded binary / performance workload | Limits |
| --- | --- | --- |
| Windows | Installed 0.11.84, defined startup/file workload | Ten measured runs per condition: median 0.167455 s ordinary and 0.576099 s protected. Earlier 256 KiB output checks, a single Bash elapsed time and Arena protection scores remain functional/security evidence, not this benchmark |
| macOS | Executable 0.11.48, defined startup/file workload | Ten measured runs: median 0.016533 s ordinary and 0.040028 s protected. #110 timeout and resource probes are controls, not this benchmark |
| Linux | Executable 0.11.48 in Docker linuxkit (emulated amd64), defined startup/file workload | Ten measured runs: median 0.017904 s ordinary and 0.343637 s protected. Not native server overhead |

For a new performance report, define the workload and success condition, CPU/RAM/storage, OS, product and test-runtime versions, plus Agent versions when an Agent is part of the workload, effective settings, ordinary/protected comparison conditions, measurement boundaries, warm-up and repetitions. Report startup, task duration and resource use separately, with failures and variation. Record model/network effects where applicable. Do not infer token costs or monetary budgets from process limits.

The dated records preserve each sample set's summary and method. This inventory makes no cross-platform performance claim.

These are combined startup-and-file wall times, with host and policy scope in the [metric review](execution-boundaries-2026-12-07.md#metric-scope). Separate startup, isolated file-I/O, sustained tool throughput, a fixed normal-task completion rate and measured operator effort are not established. Named useful Agent tasks and qualitative setup failures remain separate from a performance denominator.

## Missing verification runs

| Recipe or claim | Smallest evidence still needed | Tracking |
| --- | --- | --- |
| Native file and MCP tool coverage beyond the named tasks | Attribute actual I/O/tool effects to the protected process and policy; initialization/discovery alone is insufficient | [Tool coverage review](execution-boundaries-2026-12-07.md#tool-coverage); Windows Codex pre-tool failure and Linux unrun tasks retained |
| Cross-worktree metadata isolation | Paired harmless common-ref/config checks plus allowed Git work in a disposable repository, with resolved metadata paths and independent effects | [Worktree mechanism and unverified status](../protection/lifecycle.md#worktree-metadata); no new demonstration in this review |
| Policy changes on old/new processes and connections | Measured activation time and per-entry old/new Host, child and connection comparisons; keep PII refresh contract separate from observations | [Activation scope](../protection/configuration.md#activation-scope); no universal hot-reload/revocation result |
| Windows Agent compatibility beyond the measured entry | The installed 0.11.84 file and performance trials have results; the measured protected Codex task failed at authentication before tool work. Any different entry/version requires its own outcome | [Measured Windows record](windows-verification-2026-12-03.md); platform execution acceptance is tracked through the PR handoff |
| macOS Agents other than measured Codex | Hermes login still missing; Claude not logged in; `finsafe codex` privacy-guard TLS failed | [macOS record](macos-verification-2026-12-03.md); [#110](https://github.com/finogeeks/finsafe/issues/110) |
| Linux native Landlock host and Agent CLI | Public 0.11.48 x64 on amd64 linuxkit still has no Landlock. Native aarch64 **0.9.105** recorded ABI 8 and `--version` only | [Linux record](linux-verification-2026-12-03.md); [#110](https://github.com/finogeeks/finsafe/issues/110) |
| Advertised destination / PII recipe | Local rewrite and host-network original forwarding are recorded per platform; `finsafe codex` did not inspect ChatGPT requests | [#101](https://github.com/finogeeks/finsafe/issues/101); host-mode defaults are not a PII recipe |
| Records, resources, desktop and lifecycle claims | macOS audit/explain gap recorded; public 0.11.48 SIGTERM child survival on `network: host`, child reaped on `network: none`; Linux `self-confine` fail-closed on that archive; Windows Job/UI unavailable on both | [Platform verification handoff](https://github.com/finogeeks/finsafe/pull/119#issuecomment-7380961198); guide delivery does not resolve these product limits |
| Performance beyond the defined 1 MiB workload | Windows, macOS and Docker-Linux each have that workload; additional metrics need their own method | Dated platform records; no ranking inferred |

A platform owner must supply the version-specific recipe, outcome and accessible evidence. Documentation build success does not complete a product test. Native Linux Landlock and the remaining Agent entries stay unverified until that evidence is available, regardless of the documentation issues' status. The [platform handoff](https://github.com/finogeeks/finsafe/pull/119#issuecomment-7380961198) lists the requested runs and result fields.

## Record a result

Use the canonical [Arena manual record template](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/templates/evaluation-record.yaml) and the [FinShield evidence mapping](../protection/verify.md#evidence-package), including unsuccessful trials. Link the claim ID to each operation/run, accessible report section and sanitized artifact manifest. Record the expected policy separately from the six-state operation verdict and useful-task completion; declare numerator, denominator and exclusions for any aggregate.

Keep original records immutable. A correction states the old claim, corrected claim, reason/evidence, author/date and affected index/score scope; a rerun adds a new ID and conditions. Preserve failures and contradictions beside the correction, and update both language links. Unknown historical fields stay not recorded. The table above is an application to legacy summaries, not a claim that they already contain a complete new-format package.

Use the same evidence in both language editions. Keep exact errors in their original language and identify translations. Never include credentials, customer data, private source excerpts or private tracker links. Follow the [self-check guide](../protection/verify.md) to collect a scoped result and [Get help](../getting-started/troubleshoot.md#get-help) to report a failure.
