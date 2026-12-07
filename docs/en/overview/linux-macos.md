# Linux and macOS: prerequisites and control differences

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

## What resource tests have shown

The public [macOS report](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261) and [Linux report](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7373101907), dated 2026-12-03, both used the 0.11.48 executable from the v0.11.85 archive with personal CLI `run`. This page cites those results; it does not report a new test.

| Control | macOS 26.6.1 arm64, Seatbelt | Privileged Linux container with cgroup v2 |
| --- | --- | --- |
| Timeout | `timeout_ms: 1500` ended `sleep 5` | Also ended `sleep 5` |
| Memory | Allocated 80 MiB despite `memory_max: 32M` | The same workload had an inner exit code of 137 |
| Process count | Started three additional processes with `pids_max: 2` | `pids_max: 2` prevented fork |
| CPU | Demo health interface reported no enforcement; quota was not measured | `cpu_max: 10000 100000` reduced the count of a bounded busy loop |

The Linux environment was Docker Desktop linuxkit with Ubuntu 24.04.5, emulating amd64 on Apple Silicon. It does not represent every Linux host. For finite quotas, check your execution mode against the [resource fields and platform evidence](../protection/configuration.md), then use bounded workloads to verify effective values. These tests require neither an Agent nor a model account.

## Check files, network access and records {#data-value}

Verify file permissions against the actual paths in your selected policy. Read-only access can prevent changes, but still allows content to be read. Restricting transmission requires a separate check of network egress. Writable workspaces still need backups.

For network or sensitive-content inspection, confirm the entry point provided by your platform, delivered version and policy, then verify that real requests use that path. The Windows PII development kit and plugin settings are not Linux/macOS activation instructions. See [configuration](../protection/configuration.md) for these distinctions, or the [enterprise guide](../enterprise/README.md) to establish delivery requirements for your organization.

When investigating a task, keep the product version, selected policy, execution identifier, exit result and records actually produced. Execution records, network records and conversation content have different coverage. Starting a protected command does not prove that complete conversations are retained.

## Verify controls before running business tasks {#enterprise-benefits}

Use your own fixtures to verify allowed reads, allowed writes and denied access, then check required timeouts or resource quotas. After connecting an Agent, separately confirm that its tool processes use the same controlled route and check for remaining processes after task exit. See [protection verification](../protection/verify.md) and the [application integration guide](../development/integration-guide.md).

## Further reading

- [Linux/macOS illustrated overview](linux-macos.html): platform components, application integration and deployment relationships.
- [Inspection path diagrams](linux-macos.html#data): platform differences and content-inspection scope.
- [Advanced CLI and configuration](../reference/cli-configuration.md): parameters, configuration activation and verification records.
