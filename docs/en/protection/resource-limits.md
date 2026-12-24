---
pageType: capability
---

<a id="runtime-and-resource-limits"></a>

# Agent resource limits: time, memory and CPU

[中文](../../zh-CN/protection/resource-limits.md)

Set supported time, memory, process-count and CPU limits for a protected local task in FinShield. Check which controls your platform and entry actually enforce before relying on a quota.

These limits apply to protected local execution. They do not cap model tokens, external API calls or charges. The Agent integration decides which processes enter that boundary

## What each system limits

The Windows results are from the installed 0.11.84 standalone CLI. macOS and Linux use the public v0.11.85 archives, which contain executable 0.11.48

| Platform and tested entry | Time limit | Memory | Process count | CPU quota |
| --- | --- | --- | --- | --- |
| Windows 11 x64, 0.11.84 `run`, `self-confine` | `1500` ms stopped a five-second wait, and the exit code was 124 | `128M` set a Job limit of 134,217,728 bytes, and a bounded allocation failed | `2` allowed the main process and one child, and the next child was refused | **Not enforced**: `1000 100000` was accepted, and the Job CPU-control flags were zero |
| macOS 26.6.1 arm64, 0.11.48 personal CLI `run` | `1500` ms stopped `sleep 5` | **Not enforced**: an allocation of 80 MiB succeeded under `32M` | **Not enforced**: three extra processes started under `2` | Demo health reported **unenforced**, and CPU quota was not measured |
| Linux, 0.11.48 personal CLI `run`, privileged Docker Desktop linuxkit, emulated amd64 | The limit stopped `sleep 5` | The `32M` allocation test returned inner exit code 137 | `2` stopped bubblewrap from forking, and the application did not start | `10000 100000` reduced the work a bounded busy loop finished |

The macOS record used `resources.timeout_ms: 1500` with `/bin/sleep 5`. The Linux record used `memory_max: '32M'`, `pids_max: '2'` and `cpu_max: '10000 100000'` in three separate checks. These are field values, not a complete policy. Use the wrapper and launch syntax of the recorded release

The [Windows record](../reference/windows-verification-2026-12-03.md#resource-limits) stores these checks and the Job queries. The macOS and Linux rows come from the [macOS report](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261) and the [Linux report](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7373101907). The [Linux record](../reference/linux-verification-2026-12-03.md) separates the public x64 archive from another aarch64 0.9.105 program

## Fields and units

| Field | Input and unit | When the limit is reached |
| --- | --- | --- |
| `timeout_ms` | Milliseconds, or `max` | Elapsed time is the limit. The recorded `run` stops, and Windows `self-confine` also times out. CPU time and model-request timeouts are separate |
| `memory_max` | A memory size, or `max` | Windows limits committed memory for the whole Job, not the working set of one process. `128M` is 134,217,728 bytes. Linux charges memory to the controlled cgroup, and the two boundaries differ |
| `pids_max` | A count, or `max` | Windows counts active Job processes at one time, including the started program. Linux cgroup `pids.max` counts tasks and threads, so leave room for the launcher |
| `cpu_max` | The value is a quota and a period in microseconds | The cgroup is throttled during the period. `10000 100000` is 10% of one CPU for the whole cgroup. `100000 100000` is one CPU of time, not all host CPUs |

Job memory and process counts follow Microsoft's [extended](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_extended_limit_information) and [basic Job limits](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_basic_limit_information). Linux memory, task counting and the CPU period follow the [cgroup v2 controllers](https://docs.kernel.org/admin-guide/cgroup-v2.html)

## Defaults and unlimited values {#defaults-and-unlimited-values}

Reviewed DSH and OpenCode Windows Candidate snapshots, and the tested standalone Candidate, use `max` for time, memory and process count, and keep `cpu_max: '100000 100000'`. These are baselines of those configurations, not a default for every FinShield edition

`max` means that the field has no finite limit. Host limits and other controls still apply. On the tested Windows `run`, that CPU string did not become a quota

macOS and Linux measurements used explicit wrapper values. This page gives no default for an omitted field and does not copy old SaaS defaults. Write the values you need

Do not use `0` in place of `max`. A process-count or memory limit that is too tight can stop the launcher or the runtime before the application starts

## Where you set them

Windows uses `policy.resources.<field>`. A personal macOS or Linux wrapper uses top-level `resources.<field>`. Do not exchange the two files

| Platform and entry | How to edit | When the setting applies |
| --- | --- | --- |
| Windows Candidate, Effective | Edit `policy.resources` in a copy of the selected Candidate, materialize with that installation's CLI, and launch with `--yaml-path`. Steps: [Check resource limits on Windows](resource-limits-windows.md) | The prepared AppContainer configuration and required Inspector must match the installation. `prepare check` must show `result: same`. Do not apply a new permission for this check |
| macOS personal CLI | Edit top-level `resources` in the wrapper selected by `finsafe --policy <file> run` | Use the matching executable and the Seatbelt or `sandbox-exec` entry. A new launch reads the settings. Tested 0.11.48 `run` enforces the time limit, not the other resource fields |
| Linux personal CLI | Edit top-level `resources` in the selected wrapper, then start a new `run` | You need the matching helper, supervisor and shim, a working cgroup v2, delegation of the required controllers, and the bubblewrap and kernel conditions of that entry |

See [configuration activation](configuration.md#choose-the-activation-workflow) for each installation. A plugin has no slider for these values. A YAML file that parses does not show that the limit is enforced. Compare with the first table

## After a limit is reached

For a normal exit, an interrupt, parallel work and retained authorization, see [Sessions, stopping and cleanup](lifecycle.md)

- Windows `run` at 1500 ms ended the five-second parent/child test, and the recorded child PID was gone. The Job query showed kill-on-close for that Job and launch, not for an independent service or every desktop and plugin lifecycle
- In the macOS and Linux records, the time limit ended the named `run`. The records do not show that every descendant was reaped
- In separate interrupt tests, macOS SIGTERM left a child. Public Linux 0.11.48 left a child with `network: host`, and it reaped the child with `network: none`
- Timeout, interrupt and application exit are different events. Keep the results, errors and effective settings, and check remaining test children yourself
- Stopping does not undo file changes, revoke credentials, or cancel a request that a remote service has already accepted

## What resource limits do not cover

| What you want to limit | Why resource limits do not cover it |
| --- | --- |
| SaaS tenant concurrency | This is a separate service capability. Local `pids_max` is not a tenant concurrency limit |
| Host scheduling, fleet budget | This is an administrator or scheduler contract, not a resource field of each `run` |
| Model tokens | Resource limits do not cap tokens. A very short process can still submit a large request |
| External API call count | Resource limits do not count API calls. Destination permission does not count requests |
| Money budget | Resource limits are not a spending cap. The remote service calculates the charge |

For a service requirement, see the [enterprise delivery scope](../enterprise/README.md)

> **Limits**
>
> - The tested Windows `run` does not enforce a CPU quota
> - The Windows 0.11.85 in-plugin test stopped before the workload started, because `transparent caller is not this installation's Inspector executable`. It shows nothing about resource enforcement. The 0.11.84 results are not acceptance of 0.11.85
> - These results apply only to the entries and settings listed above. They do not cover Windows RestrictedToken, other desktop or plugin launches, macOS `self-confine` resource behavior, or Linux `self-confine` quotas
> - The aarch64 0.9.105 Landlock results are not resource acceptance for public 0.11.48
