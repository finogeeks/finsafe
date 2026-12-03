# FinShield on macOS and Linux

[中文](../../zh-CN/overview/linux-macos.md) · [Documentation](../README.md)

Choose the operating system first, then the Agent entry. macOS and Linux use different host mechanisms. Their CLI policies are not Windows plugin configurations, and Windows evaluation results do not verify these platforms. The [protection comparison](../protection/README.md#compare-protection-by-platform) connects each capability to its guide.

## macOS

The documented local execution path uses Seatbelt through the system `sandbox-exec` entry. The selected policy controls file, process and network access. It does not use Linux helpers or cgroup quotas. The platform documentation describes short-task time limits; current defaults and enforcement still need checks on the installed version.

Start with [macOS installation](../getting-started/install.md#macos), then select the Agent in the [compatibility matrix](../agents/compatibility.md). Its CLI examples are adaptation material, not fresh acceptance of every current Agent version. A directly launched desktop application is not the same entry. Windows Job/UI options are unavailable on macOS, and equivalent desktop/device coverage is not established here.

## Linux

The documented execution path uses bubblewrap filesystem views and namespaces, with seccomp and Landlock where applicable. Resource quotas depend on cgroup v2 and host delegation. Kernel support, authorization and accompanying helper programs affect what can be enforced; a shared policy field does not remove those prerequisites.

Start with [Linux installation](../getting-started/install.md#linux), check the release's host setup, and select the Agent entry in the compatibility matrix. Keep accompanying programs from the same package. The available CLI examples need current-version verification; launching a process alone does not verify its complete tool chain. Windows Job/UI options are unavailable on Linux.

## Defaults and optional capabilities

| Question | macOS personal CLI | Linux personal CLI |
| --- | --- | --- |
| Which files can it change? | Check the selected Seatbelt policy and actual paths. No common Agent default is established by this page. | Check the selected filesystem policy and host enforcement. No common Agent default is established by this page. |
| Is outgoing traffic inspected? | Documented controlled egress needs matching product support and actual request coverage; default and installed-Agent acceptance are unverified here. | Documented controlled egress needs matching product support and actual request coverage; default and installed-Agent acceptance are unverified here. |
| What gets recorded? | Execution/egress records depend on the entry and enabled sources. Complete conversation capture and a Windows-equivalent UI are not established. | Execution/egress records depend on the entry and enabled sources. Complete conversation capture and a Windows-equivalent UI are not established. |
| What happens when it stops? | End protected tasks before package replacement or removal; retained files and credentials need separate handling. | End protected tasks before package replacement or removal; retained files and credentials need separate handling. |

The [illustrated platform reference](linux-macos.html) explains these mechanisms. It is not evidence of a newly tested release. Network filtering, content inspection and credential handling have separate conditions; see [network and PII](../protection/network-pii.md). A policy example or a field in source does not establish an available user setting. Where no supported entry is documented, do not treat the capability as ready to configure.

Writable files can still be changed or deleted. Readable files can still be sent through permitted network paths. Check custom credential locations and paths outside the workspace separately. Keep backups; the execution boundary supplies no universal rollback or process-snapshot guarantee.

## Desktop, managed and SaaS scope

This page's CLI descriptions do not establish a released desktop/plugin route for every Agent. Check the compatibility matrix for an actual delivery entry; combinations without installed evidence remain unverified. Do not reuse the DSH/OpenCode Windows plugin defaults.

For managed policies or SaaS, confirm the delivered interface, platform, authorization, records and retention through [enterprise solutions](../enterprise/README.md). Personal CLI behavior does not prove tenant isolation, managed defaults or a remotely operated service's lifecycle.

## Verify your entry

The [file-access comparison](../getting-started/demos.md#macos-and-linux-compare-file-access) uses synthetic fixtures and shows actual commands and results. Its guide identifies the reused v0.11.48 CLI artifacts in the v0.11.85 archives. This component demonstration does not verify a particular Agent's full tool chain.

Use the [installation checks](../getting-started/install.md#verify-permission-scope) with disposable data and inspect actual file results. Record the platform, FinShield and Agent versions, selected policy and evidence. This page consolidates documented mechanisms; no new macOS or Linux installed-product test or performance run is claimed.
