---
pageType: capability
---

<a id="linux-and-macos-prerequisites-and-control-differences"></a>
<a id="finshield-on-macos-and-linux"></a>
<span id="finshield-linuxmacos-product-introduction"></span>

<a id="linux-and-macos"></a>

# Linux AI agent sandbox: FinShield CLI and macOS controls

[中文](../../zh-CN/overview/linux-macos.md)

FinShield starts supported Agent commands under local OS policies: bubblewrap and available kernel controls on x86_64 GNU/Linux, Seatbelt on macOS. Linux read and resource restrictions depend on host capabilities; check them before choosing a policy. On macOS, DSH Desktop also supports the [FinShield plugin](https://finshield.finogeeks.club/en/agents/dsh.html), while other Agents use the CLI.

<a id="choose-a-cli-and-agent-route"></a>

## What to check at installation {#security}

| System | Installation and checks |
| --- | --- |
| macOS | Use [Homebrew](../getting-started/install.md#homebrew) for Apple Silicon or Intel, or follow the [archive instructions](../getting-started/install.md#macos) for Apple Silicon. Keep the runtime files together. Check the version, run `probe` and `doctor`, and read the command help. |
| Linux | Download the complete x86_64 GNU/Linux package from the [installation guide](../getting-started/install.md#linux). Keep its matching `finsafe-helper`, `finsafe-supervisor` and `finsafe-landlock-shim`. Check the version, `probe`, `doctor` and command help, then prepare the host as directed by the diagnostics. |

Start the workload with the `run` or `self-confine` entry supported by your version. The [policy examples](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) for Codex, Hermes, OpenCode and agy CLI may predate your Agent's arguments. Choose an entry from the [compatibility matrix](../agents/compatibility.md) and check local help for its arguments. Windows Candidate and Effective configurations and desktop plugin defaults do not apply to these platforms.

<a id="macos"></a>

## How macOS restricts a command

FinShield applies Seatbelt policy to the launched program through the system `sandbox-exec`. The selected policy governs file, process and network access. With a deny-by-default policy and explicit allowed paths, the declared workspace supported reads and writes, and the read-only directory supported reads. Writes outside the workspace, reads of undeclared custom credentials and reads of the workspace `.env` covered by the deny rule were rejected. The generic CLI uses the selected policy; the DSH plugin has its own [default path rules](https://finshield.finogeeks.club/en/agents/dsh.html#macos-files).

Seatbelt uses neither Linux helpers nor cgroups. `timeout_ms` ended a short `run` task, but the tested commands could exceed the memory and process-count settings. The demo health interface reported no CPU enforcement. Actual CPU quota was not measured. `visual-sandbox` serves a loopback web page and provides no desktop screen-capture controls.

<a id="linux"></a>

## How Linux restricts a command

Bubblewrap mounts and namespaces determine which paths a process sees and where it can write. Linux can also use seccomp and Landlock when the host supports them. A read-only mount can reject writes while an undeclared credential remains readable. If `probe` reports no Landlock, check whether the process can read custom credentials outside its working directory. Even if a rule denies reads of `.env`, other locations may remain readable.

`timeout_ms` sets the timeout. Memory, process-count and CPU quotas require cgroup v2 and host delegation. Confirm delegation on the host, then check that the limits take effect for the launched process. Check your execution mode with a bounded workload using the [resource field guide](../protection/resource-limits.md). No Agent or model account is needed.

<a id="defaults-and-optional-capabilities"></a>
<a id="data-value"></a>

## Connections, records and stopping

| Question | Where to look |
| --- | --- |
| Can the process send text? | With `network: host`, text the process reads can still leave the machine. In tests on both platforms, `network: none` blocked loopback and DNS probes. Sensitive-text inspection requires an entry and a request path that support it. See [network and PII](../protection/network-pii.md). |
| Was a denial recorded? | `run --json` reports the backend and digest. macOS also recorded timeout and inner errors. Even when file access returns a permission error, `--audit` or `explain` can lack a matching classification. Keep the actual error. See [records and diagnostics](../protection/records.md). |
| Did the child exit? | After sending SIGTERM to the wrapper, check whether the children it started also exited. Interruption results vary with the platform and network mode. Stop remaining tasks before replacing or removing the package. Handle retained files and credentials separately. See [stopping and cleanup](../protection/lifecycle.md). |

<a id="desktop-managed-and-saas-scope"></a>
<a id="verify-your-entry"></a>

## What to check before connecting an Agent {#enterprise-benefits}

Use the [file-access comparison](../getting-started/demos.md#macos-and-linux-compare-file-access) to check allowed reads, writes and denials with disposable files. Then test the timeout or quota your task needs. Once the Agent is connected, confirm that the process executing its tools uses the same entry. Check for surviving children after exit. Keep the platform, FinShield and Agent versions, policy and results. See [installation checks](../protection/verify.md#verify-permission-scope) and [application integration](../development/integration-guide.md).

> **Limits**
>
> - Directly launched desktop applications, existing browsers and external services use their own permissions. Neither platform offers Windows Job UI. See the [compatibility matrix](../agents/compatibility.md) for desktop and plugin delivery.
> - Writable files can be changed or deleted. Check custom credential locations and paths outside the workspace separately. Back up important files. Execution isolation supplies no general rollback or process snapshot.
> - The personal CLI results in the [platform records](../reference/platform-records.md) have not confirmed full conversation capture or an interface equivalent to Windows. Confirm managed or SaaS policy access, platforms, authorization, tenant isolation, service lifecycle and retention with the [delivery team](../enterprise/README.md).

<a id="what-resource-tests-have-shown"></a>
<a id="further-reading"></a>

## Where the measurements and diagrams are

| Topic | Record |
| --- | --- |
| Codex, Hermes, files and networking on macOS | The [macOS record](../reference/macos-verification-2026-12-03.md) distinguishes the authenticated Codex task, the privacy-guard TLS error, local redaction and resource measurements. |
| Files, resources and Agents on Linux | The [Linux record](../reference/linux-verification-2026-12-03.md) distinguishes the public x64 package from a separate aarch64 binary with Landlock. Privileged-container results do not cover native servers or complete Agent tasks. |
| Fields and versions | The [platform records](../reference/platform-records.md), [evidence index](../reference/verification.md) and [advanced CLI reference](../reference/cli-configuration.md) identify entries and results. Check the release's command help for supported settings. |
| System components and requests | See the [platform diagrams](linux-macos.html) and [inspection path](linux-macos.html#data)
