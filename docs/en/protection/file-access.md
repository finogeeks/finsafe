---
pageType: capability
---

<a id="task-permissions-and-file-access"></a>

# AI agent file access control: writable, read-only or denied

[中文](../../zh-CN/protection/file-access.md)

For an Agent task in FinShield, make work paths writable, reference material read-only and sensitive paths denied. Choose the supported configuration route for your platform, then verify the result with owned temporary files.

File permissions do not back up files and do not undo changes: a writable file can still be overwritten or deleted. Content that can be read can still leave through an allowed network path. See [network and content checks](network-pii.md)

## Select permissions by task {#task-permissions}

Select the permissions first, then configure them in your entry. To choose a control, see the [product selection guide](../overview/selection-guide.md)

Paths:

| Task | Writable | Read-only | Denied |
| --- | --- | --- | --- |
| Code review | Reports and required tool cache, in a separate directory | Source and reference material | Unrelated secrets |
| Project change | The target project and the required output and cache paths | Reference material | Unrelated sensitive paths |
| Dependency install | A dedicated temporary project, plus dependency and cache directories. Install scripts run with the permissions this workload already has | The required runtime must be readable and executable | Keep personal data out of this scope |
| Sensitive-data analysis | A separate output directory | The input you need. Start with synthetic data | Unrelated data |
| Desktop automation | The necessary files and output. On Windows, use a supported desktop entry and the effective Job and UI settings | No separate directory. Put the temporary document on a writable path | Do not open extra file paths |

Network, and the check before real work:

| Task | Network and credentials | Check first |
| --- | --- | --- |
| Code review | If you need no fetch and no model call, use a supported no-network mode. Otherwise list the real model and repository destinations. Host mode does not restrict those destinations | Read a synthetic source file and write a report. Try to overwrite that source, then confirm on the host that the file is unchanged |
| Project change | Allow only destinations that this entry can set and that the task needs. Narrow third-party account permissions separately | Create, read and change a workspace sample. Then try to overwrite the reference file and to read the sensitive sample |
| Dependency install | List package registries, source hosts, and download and CDN destinations. Use the package manager's own authentication. Do not copy tokens into the policy or into test files | Install one pinned harmless dependency. Keep the output and inspect project and cache changes, then test a denied sample |
| Sensitive-data analysis | Read-only input can still be sent out. Before real data, check the destination scope and the model's real content path and action. Decide no-network tools and model calls separately | Read synthetic input and write a derived result. Check the source hash and try a denied file. If you send data, check the payload at the receiver |
| Desktop automation | Check existing browser profiles, signed-in sessions and remote services separately. Control of an external browser does not put that browser inside the protected Host | Do one reversible UI action on a temporary document. On the host, check the result and the process path. File tests do not check the camera, the screen or the clipboard |

- List the exact input, output, cache and sensitive paths first, then follow [how configuration takes effect](configuration.md#choose-the-activation-workflow)
- Back up a real work directory before you make it writable
- A Windows personal entry needs a supported authoring and prepare flow. The DSH and OpenCode plugin pages have no editor for arbitrary paths
- One more writable rule on the Windows plugin baseline still leaves other paths reachable
- The macOS and Linux personal CLI uses `read_only_paths` and `read_write_paths` on the selected wrapper. Restart after a change
- With the public Linux x64 package on a host without Landlock, a custom file that is not in the policy can still be read. If a sensitive-data task needs that boundary and the host does not have it, do not start the task
- Destinations and content: [network guide](network-pii.md). Desktop conditions: [Windows protection](windows-security.md). The Windows desktop row is not a macOS or Linux UI-automation recipe. Those combinations, and managed or SaaS policy entries, need their own delivery and evidence
- After activation, check with temporary files first, then [repeat with the selected Agent](verify.md#agent-route-check)

<a id="macos-writable-read-only-and-omitted-sensitive-paths"></a>

## Select your system

Each personal CLI entry has a procedure page. Use your own paths and check the result on your machine

| System and entry | What to do | Limit |
| --- | --- | --- |
| Windows personal CLI, installed 0.11.84, `run` and `self-confine` | [Windows file check](file-access-windows.md). The prepared workspace is writable. A read-only file can be read. Overwrite and delete are denied. A file on a prepared deny path cannot be read | You need paths that are already authorized. The results are for installed 0.11.84. There is no 0.11.85 acceptance here, and no steps for changing arbitrary plugin paths |
| macOS personal CLI, v0.11.85 archive, executable 0.11.48, Seatbelt | [macOS file check](file-access-macos.md). The declared workspace is writable. The declared reference can be read. Overwrite and delete are denied. An undeclared sensitive file cannot be read | macOS 26.6.1 arm64. Codex 0.152.0 also completed these file operations through a host-network `run`. Another integration needs its own coverage check |
| Linux personal CLI, same release, executable 0.11.48, bubblewrap `run` | [Linux file check](file-access-linux.md). The workspace is writable. The reference file can be read. Overwrite and delete return `Read-only file system` | Privileged Docker Desktop linuxkit, emulated amd64. Without Landlock, an undeclared sensitive file **could be read**. There is no general custom-directory deny-read recipe here |
| Windows DSH and OpenCode plugins | Read the [bundled path rules](defaults.md), authorize and reopen in the normal flow, then check the protected tools | The public plugin guides have no editor for an arbitrary directory. Do not edit a generated Effective file. Do not restore a retired override |
| macOS and Linux desktop plugins; managed and SaaS on any platform | Use the integration you were given, or the administrator instructions | This page has no three-directory recipe for these entries. Do not copy the personal CLI syntax |

Full records: [Windows](../reference/windows-verification-2026-12-03.md#file-checks-through-run-and-self-confine), [macOS](../reference/macos-verification-2026-12-03.md#complete-agent-file-and-host-network-checks-through-run), [Linux](../reference/linux-verification-2026-12-03.md#file-network-and-process-checks)

You can do these checks with a shell. You do not need a model account. To see which operations an integration covers, repeat them with the Agent's own tool

## Common questions

| Question | Answer |
| --- | --- |
| Is everything outside the workspace denied? | Windows plugin defaults keep a broad writable baseline. macOS denied the undeclared paths in the record. Linux without Landlock still allowed undeclared reads. Use the matching row above |
| Does an SSH rule protect a key saved somewhere else? | No. A `.ssh` rule covers that path only. For a custom directory, a backup or another drive, check a synthetic file through the entry you use |
| Does a directory rule match every `.env` or `*.pem` file? | A directory path and a file-name or glob rule are different. Neither Windows plugin default has a universal `.env` file-name rule. Do not put a glob in `filesystem[].path`. Do not treat a Unix built-in deny layer as present on Windows |
| Can read-only material be sent to a model? | Yes, if an allowed request reads it and sends it. Read-only files and network or PII controls are separate |

> **Limits**
>
> - macOS and Linux desktop plugins, and managed or SaaS entries, have no three-directory recipe here
> - The three procedure pages are shell file checks, not a full Agent policy
> - If a check fails, find the cause first. Do not loosen the policy because of it
