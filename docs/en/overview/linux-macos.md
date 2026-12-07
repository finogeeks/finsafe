# Linux and macOS: prerequisites and control differences

<a id="finshield-on-macos-and-linux"></a>

<span id="finshield-linuxmacos-product-introduction"></span>

[中文](../../zh-CN/overview/linux-macos.md) · [Product overview](README.md)

Before running a protected command on Linux or macOS, check the platform package, host capabilities and selected policy. Both platforms have CLI routes, but their isolation mechanisms and resource-limit results differ. Windows plugin settings and evaluation results do not establish protection on these platforms.

## Check platform prerequisites {#security}

| Item | macOS | Linux |
| --- | --- | --- |
| Build target in the public installation guide | Apple Silicon arm64 | x86_64 GNU/Linux |
| Isolation and host conditions | Native Seatbelt; check the execution routes supported by your version | Execution depends on bubblewrap, cgroup, kernel capabilities and authorization settings |
| Files to preserve during installation | The matching macOS release package and its directory structure | The complete release package, especially `finsafe-helper`, `finsafe-supervisor` and `finsafe-landlock-shim` |
| First checks after installation | Version, `probe`, `doctor` and command help | Version, `probe`, `doctor` and command help, then host preparation according to diagnostics |

Download a matching package using the [macOS](../getting-started/install.md#macos) or [Linux](../getting-started/install.md#linux) installation guide. Do not copy only the Linux executable or use a Windows Candidate or Effective configuration as a policy for these platforms.

## Choose a CLI and Agent route

Generic `run`/`self-confine` and the [policy examples](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) provide command-line integration references. The [compatibility matrix](../agents/compatibility.md) defines the scope of examples for Codex, Hermes, OpenCode and agy CLI. Examples may use older arguments; adjust them against your installed Agent version. Read local command help before choosing a supported entry point.

The protected workload is the one that actually enters the controlled execution path. Check the permissions of existing external services, browsers or other hosts separately. Windows Job/UI controls, desktop plugin defaults and desktop evaluations do not apply to these processes.

## macOS

The local execution path uses Seatbelt through the system `sandbox-exec` entry. The selected policy controls file, process and network access. It does not use Linux helpers or cgroup quotas.

On 2026-12-03, a macOS 26.6.1 arm64 host ran the public v0.11.85 archive (executable **finsafe 0.11.48**, reused from v0.11.48). With an explicit wrapper YAML, deny-default Seatbelt allowed declared workspace reads/writes, allowed declared read-only reads, and denied undeclared custom credential paths, workspace `.env`, and writes outside the workspace. `timeout_ms` killed a short `run`. Memory and process-count probes exceeded their configured limits. The demo health interface reported CPU as unenforced; CPU quota was not measured.

`network: host` reached an owned loopback receiver; port deny 80/443 returned curl 7 to example.com:443; `network: none` returned curl 7 on loopback and curl 6 on DNS. `finsafe --visual` served a local comparison UI whose file-vault, web-allowlist and timeout lanes matched those effects. `finsafe hermes` exec'd Hermes 0.21.0 under Seatbelt with privacy_guard; a oneshot LLM prompt stopped on missing Nous login.

SIGTERM to the `run` wrapper left the child running (reparented to PID 1). `--audit` and `explain` did not classify an observed filesystem EPERM.

A later authenticated Codex CLI 0.152.0 complete-Agent task on the same archive is in the [December 3 macOS record](../reference/macos-verification-2026-12-03.md). The documented `finsafe codex` privacy-guard TLS failed (`UnknownIssuer`).

Same-day wrapper YAML follow-up: Codex 0.152.0, Claude 2.1.212 and Hermes 0.21.0 `--version` under `run` (Hermes via its Python interpreter; the bash wrapper was denied `libreadline`); isolation file/network denials; `self-confine` echo, ssh deny-read and outside-write. Hermes oneshot and Claude `/login` still failed. Codex `gpt-4o` / `o4-mini` were not in the ChatGPT catalog. The complete-Agent model remains `gpt-5.6-luna`.

Start with [macOS installation](../getting-started/install.md#macos), then select the Agent in the [compatibility matrix](../agents/compatibility.md). CLI examples remain adaptation material for Agents that were not measured. A directly launched desktop application is not the same entry. Windows Job/UI options are unavailable on macOS. `visual-sandbox` is a loopback web UI, not desktop-capture control.

## Linux

The execution path uses bubblewrap filesystem views and namespaces, with seccomp and Landlock where the host provides them. Resource quotas depend on cgroup v2 and host delegation. Kernel support, authorization and accompanying helper programs affect what can be enforced; a shared policy field does not remove those prerequisites.

On 2026-12-03, privileged Docker Desktop ran the public v0.11.85 linux-x64 archive (executable **finsafe 0.11.48**, with helper/supervisor/shim). Guest: Ubuntu 24.04.5, kernel 7.0.12-linuxkit, linux/amd64 userspace on Apple Silicon. `probe` reported bubblewrap 0.9.0 ready and cgroup functional; Landlock unavailable; `seccomp_functional` no. Overlay helper failed on nested overlay2 and later passed with tmpfs scratch. With an explicit wrapper YAML, workspace writes/reads succeeded; declared read-only paths returned `Read-only file system`; undeclared writes were denied; workspace `.env` deny-read returned `Permission denied`; an undeclared custom credential **file was readable** (Landlock missing). Existing `~/.ssh/id_rsa` deny-read worked when the file existed.

`network: host` reached an owned loopback receiver; `network: none` returned curl 7 on loopback and curl 6 on DNS.

`timeout_ms` killed a short `run`. `memory_max: 32M` exited 137; `pids_max: 2` failed with `Can't fork ... Resource temporarily unavailable`; `cpu_max` `10000 100000` (~10%) cut a 2 s busy loop from 20.2M host iterations to 2.38M sandboxed iterations. Median `/usr/bin/true` launch: 18 ms host, 292 ms sandboxed (n=10; Docker linux/amd64 on Apple Silicon, not a native server). `self-confine` fail-closed: `landlock policy was only partially enforced`. SIGTERM with `network: host` left the child running; with `network: none` the child exited. That public x64 guest did not complete Agent LLM.

A **separate** native aarch64 unix CLI **0.9.105** on the same linuxkit kernel, after mounting `securityfs`, reported Landlock ABI 8; `self-confine` echo/ssh/outside-write passed; Codex 0.173.0 and Claude 2.1.335 `--version` under `run`. Do not copy those Landlock rows onto the public linux-x64 package. The [December 3 Linux record](../reference/linux-verification-2026-12-03.md) keeps both.

Start with [Linux installation](../getting-started/install.md#linux), check the release's host setup, and keep accompanying programs from the same package. Launching a process alone does not verify an Agent's complete tool chain. Windows Job/UI options are unavailable on Linux.

Runtime, memory, process-count and CPU settings, their units and scope, and the tested limits are collected in [Runtime and resource limits](../protection/resource-limits.md).

## What resource tests have shown

The public [macOS report](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261) and [Linux report](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7373101907), dated 2026-12-03, both used the 0.11.48 executable from the v0.11.85 archive with personal CLI `run`. This page cites those results; it does not report a new test.

| Control | macOS 26.6.1 arm64, Seatbelt | Privileged Linux container with cgroup v2 |
| --- | --- | --- |
| Timeout | `timeout_ms: 1500` ended `sleep 5` | Also ended `sleep 5` |
| Memory | Allocated 80 MiB despite `memory_max: 32M` | The same workload had an inner exit code of 137 |
| Process count | Started three additional processes with `pids_max: 2` | `pids_max: 2` prevented fork |
| CPU | Demo health interface reported no enforcement; quota was not measured | `cpu_max: 10000 100000` reduced the count of a bounded busy loop |

The Linux environment was Docker Desktop linuxkit with Ubuntu 24.04.5, emulating amd64 on Apple Silicon. It does not represent every Linux host. For finite quotas, check your execution mode against the [resource fields and platform evidence](../protection/resource-limits.md), then use bounded workloads to verify effective values. These tests require neither an Agent nor a model account.


<a id="data-value"></a>

## Defaults and optional capabilities

| Question | macOS personal CLI | Linux personal CLI |
| --- | --- | --- |
| Which files can it change? | The selected Seatbelt policy. The 2026-12-03 personal-CLI and Codex `run` measurements used deny-default plus declared paths; there is still no shared default for every Agent. | The selected bubblewrap binds, plus Landlock when the kernel has it. Without Landlock, undeclared paths may still be readable. |
| Is outgoing traffic inspected? | Only when the selected entry enables it. Explicit `network: host` was not inspected; host-network Codex forwarded original synthetic PII. The documented `finsafe codex` privacy-guard TLS failed (`UnknownIssuer`). Local `privacy verify` rewrote a synthetic resident-id sample (tier1_only). | Only when the selected entry enables it. Explicit `network: host` was not inspected. `network: none` blocked the probes. Agent request coverage was not tested. |
| What gets recorded? | `run --json` recorded Seatbelt backend, digest, timeout and inner errors. `--audit` / `explain` missed an observed EPERM. Complete conversation capture and a Windows-equivalent UI are not established. | `run --json` recorded bubblewrap backend and digest. `explain` found no classified denials. Complete conversation capture and a Windows-equivalent UI are not established. |
| What happens when it stops? | `timeout_ms` stops that `run`. SIGTERM to the wrapper did not stop the child. End tasks before package replacement or removal; retained files and credentials need separate handling. | `timeout_ms` stops that `run`. SIGTERM with `network: host` did not stop the child; with `network: none` the child exited. End tasks before package replacement or removal; retained files and credentials need separate handling. |

The [illustrated platform reference](linux-macos.html) explains these mechanisms. It is not evidence of a newly tested release. Network filtering, content inspection and credential handling have separate conditions; see [network and PII](../protection/network-pii.md). A policy example or a field in source does not establish an available user setting. Where no supported entry is documented, do not treat the capability as ready to configure.

Writable files can still be changed or deleted. Readable files can still be sent through permitted network paths. Check custom credential locations and paths outside the workspace separately. Keep backups; the execution boundary supplies no universal rollback or process-snapshot guarantee.

## Desktop, managed and SaaS scope

This page's CLI descriptions do not establish a released desktop/plugin route for every Agent. Check the compatibility matrix for an actual delivery entry; combinations without installed evidence remain unverified. Do not reuse the DSH/OpenCode Windows plugin defaults.

For managed policies or SaaS, confirm the delivered interface, platform, authorization, records and retention through [enterprise solutions](../enterprise/README.md). Personal CLI behavior does not prove tenant isolation, managed defaults or a remotely operated service's lifecycle.

## Verify controls before running business tasks {#enterprise-benefits}

Use your own fixtures to verify allowed reads, allowed writes and denied access, then check required timeouts or resource quotas. After connecting an Agent, separately confirm that its tool processes use the same controlled route and check for remaining processes after task exit. See [protection verification](../protection/verify.md) and the [application integration guide](../development/integration-guide.md).


## Verify your entry

Use [Records and diagnostics](../protection/records.md) for execution envelopes, original errors and manual evidence collection. [Sessions, stopping and cleanup](../protection/lifecycle.md) separates timeout, interruption, remaining children and retained files by platform.

The [file-access comparison](../getting-started/demos.md#macos-and-linux-compare-file-access) uses synthetic fixtures and shows actual commands and results. On 2026-12-03 the v0.11.85 macOS archive (executable 0.11.48) ran that comparison live: project brief readable with the sandbox on; salary vault blocked with `Operation not permitted`. The matching linux-x64 archive in privileged Docker showed bubblewrap bind denials and cgroup quotas; Landlock was absent on that amd64 linuxkit guest, so an undeclared credential path stayed readable. A separate aarch64 unix CLI 0.9.105 with Landlock ABI 8 denied an undeclared credential **outside** the workdir. Those component runs do not verify a particular Agent's full tool chain.

Use the [installation checks](../getting-started/install.md#verify-permission-scope) with disposable data and inspect actual file results. Record the platform, FinShield and Agent versions, selected policy and evidence. Dated results and remaining native-Linux / other-Agent gaps are in the [evidence index](../reference/verification.md).

## Further reading

- [Linux/macOS illustrated overview](linux-macos.html): platform components, application integration and deployment relationships.
- [Inspection path diagrams](linux-macos.html#data): platform differences and content-inspection scope.
- [Advanced CLI and configuration](../reference/cli-configuration.md): parameters, configuration activation and verification records.
