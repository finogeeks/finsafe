# FinShield on macOS and Linux

[中文](../../zh-CN/overview/linux-macos.md) · [Documentation](../README.md)

Choose the operating system first, then the Agent entry. macOS and Linux use different host mechanisms. Their CLI policies are not Windows plugin configurations, and Windows evaluation results do not verify these platforms. The [protection comparison](../protection/README.md#compare-protection-by-platform) connects each capability to its guide.

## macOS

The documented local execution path uses Seatbelt through the system `sandbox-exec` entry. The selected policy controls file, process and network access. It does not use Linux helpers or cgroup quotas. The platform documentation describes short-task time limits. The [December 3 macOS record](../reference/macos-verification-2026-12-03.md) observed a short `run` timeout on executable 0.11.48; memory and process-count probes still exceeded configured values.

Start with [macOS installation](../getting-started/install.md#macos), then select the Agent in the [compatibility matrix](../agents/compatibility.md). Its CLI examples are adaptation material, not fresh acceptance of every current Agent version. A directly launched desktop application is not the same entry. Windows Job/UI options are unavailable on macOS, and equivalent desktop/device coverage is not established here.

## Linux

The documented execution path uses bubblewrap filesystem views and namespaces, with seccomp and Landlock where applicable. Resource quotas depend on cgroup v2 and host delegation. Kernel support, authorization and accompanying helper programs affect what can be enforced; a shared policy field does not remove those prerequisites.

Start with [Linux installation](../getting-started/install.md#linux), check the release's host setup, and select the Agent entry in the compatibility matrix. Keep accompanying programs from the same package. Launching a process alone does not verify its complete tool chain. Windows Job/UI options are unavailable on Linux.

The [December 3 Linux record](../reference/linux-verification-2026-12-03.md) used Docker Desktop linuxkit, not a native Landlock host. Undeclared path reads succeeded. `self-confine` fail-closed. No Linux Agent CLI was present.

## Defaults and optional capabilities

| Question | macOS personal CLI | Linux personal CLI |
| --- | --- | --- |
| Which files can it change? | Check the selected Seatbelt policy and actual paths. Dated Codex `run` and personal-CLI records used explicit YAML, not a shared Agent default. | Check the selected filesystem policy and host enforcement. On Docker linuxkit, undeclared reads succeeded; bind-mount writes outside the workspace were denied. |
| Is outgoing traffic inspected? | Host-network Codex forwarded original synthetic PII. Advertised `finsafe codex` privacy-guard TLS failed (`UnknownIssuer`). | Host-mode personal CLI reached an owned receiver. No Linux Agent request path was inspected. |
| What gets recorded? | Execution/egress records depend on the entry and enabled sources. Complete conversation capture and a Windows-equivalent UI are not established. | Execution/egress records depend on the entry and enabled sources. Complete conversation capture and a Windows-equivalent UI are not established. |
| What happens when it stops? | End protected tasks before package replacement or removal; retained files and credentials need separate handling. | End protected tasks before package replacement or removal; retained files and credentials need separate handling. |

The [illustrated platform reference](linux-macos.html) explains these mechanisms. It is not evidence of a newly tested release. Network filtering, content inspection and credential handling have separate conditions; see [network and PII](../protection/network-pii.md). A policy example or a field in source does not establish an available user setting. Where no supported entry is documented, do not treat the capability as ready to configure.

Writable files can still be changed or deleted. Readable files can still be sent through permitted network paths. Check custom credential locations and paths outside the workspace separately. Keep backups; the execution boundary supplies no universal rollback or process-snapshot guarantee.

## Desktop, managed and SaaS scope

This page's CLI descriptions do not establish a released desktop/plugin route for every Agent. Check the compatibility matrix for an actual delivery entry; combinations without installed evidence remain unverified. Do not reuse the DSH/OpenCode Windows plugin defaults.

For managed policies or SaaS, confirm the delivered interface, platform, authorization, records and retention through [enterprise solutions](../enterprise/README.md). Personal CLI behavior does not prove tenant isolation, managed defaults or a remotely operated service's lifecycle.

## Verify your entry

The [file-access comparison](../getting-started/demos.md#macos-and-linux-compare-file-access) uses synthetic fixtures and shows actual commands and results. Its guide identifies the reused v0.11.48 CLI artifacts in the v0.11.85 archives. This component demonstration does not verify a particular Agent's full tool chain.

Use the [installation checks](../getting-started/install.md#verify-permission-scope) with disposable data and inspect actual file results. Record the platform, FinShield and Agent versions, selected policy and evidence. Dated results and remaining native-Linux / other-Agent gaps are in the [evidence index](../reference/verification.md).
