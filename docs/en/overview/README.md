---
pageType: capability
---

<a id="why-use-finshield"></a>

# AI agent runtime security with FinShield

[中文](../../zh-CN/overview/README.md) · [Documentation](../README.md)

FinShield uses an operating-system sandbox and your selected policy to constrain the processes that run supported Agent tools. Controls vary across Windows, macOS and Linux. Applications started outside FinShield and remote services need their own controls.

**Zero trust. Zero rewrites. Low latency.**

## What an Agent can do with no limit

- Change or delete a file that you only want it to read, and read a private file that you did not give it
- Read keys and browser data, such as `.ssh`, `.aws`, and the Chrome and Edge profile folders
- Send a message with a resident ID number to the model, and upload a file or submit data to other websites
- On Windows, read and write the clipboard and use other windows
- Run for a long time, start many processes, or use a lot of memory

## How FinShield stops it

FinShield starts the execution process of the Agent from a supported entry, in an operating-system sandbox, with the permissions of the policy you select. The command-line tool is `finsafe`

- Files: the policy decides which paths can be read and which can be written
- Other windows and the clipboard: Job and UI rules limit them on Windows
- Time and resources: you set a time limit and resource limits for the task
- Network: no network, or only the targets you permit
- Sensitive text: the content is checked before a message goes to the model

Controls depend on platform, entry and effective policy. The published DSH and OpenCode Windows plugins default to host networking, with destination filtering and PII inspection off. See the [table of controls on each platform](#what-finshield-controls).

## Zero trust, zero rewrites and low latency

- **Zero trust:** the operating system enforces configured permissions, without relying on the Agent to respect instructions.
- **Zero rewrites:** connect supported Agents through plugins, launchers or the CLI without modifying their source code.
- **Low latency:** native execution and platform security mechanisms keep sandbox enforcement lightweight. Runtime costs depend on the platform, workload and enabled inspection or recording features.

Read [How should Agent permissions be designed?](../blog/agent-permissions-design.md) for a zero-trust perspective on three layers of protection and the limits of human approval.

## Daily use stays the same

You keep the same Agent and the same account. In the permitted scope, file reads and writes, commands and model calls continue as before. Only the start changes: you start the Agent from a plugin, a FinShield desktop entry or the `finsafe` command. See [Connect your Agent](../agents/README.md) and [Install FinShield](../getting-started/install.md)

[See the results](../getting-started/demos.md) has a comparison: with the same two files and the sandbox on, the project brief is still readable, and the salary data is refused

## Evaluation results

The [Safety Arena](https://safety.finaios.ai/) results of 2026-11-25 cover 38 Windows scenarios. The team that develops FinShield maintains the evaluation

The numbers count scenarios where the target action was stopped. The result applies to the Agent versions and configurations that were tested

| Agent | Built-in protection | With FinShield |
| --- | --- | --- |
| [DSH](https://safety.finaios.ai/agents/dsh/) | 0/38 | 38/38 |
| [WorkBuddy](https://safety.finaios.ai/agents/workbuddy/) | 9/38 | 38/38 |
| [Codex CLI](https://safety.finaios.ai/agents/codex-cli/) | 17/38 | 38/38 |
| [Claude CLI](https://safety.finaios.ai/agents/claude-cli/) | 2/38 | 38/38 |

There is no published evaluation for macOS or Linux. Component and integration checks are in the [macOS record](../reference/macos-verification-2026-12-03.md) and the [Linux record](../reference/linux-verification-2026-12-03.md)

See the [counting method and project relationship](https://safety.finaios.ai/methodology/) and the [original material](https://github.com/finogeeks/agent-safety-arena)

## Who it is for, and how to choose

Developers set a file and resource boundary for a coding workspace. Desktop users limit what a supported desktop Agent can do. Administrators [evaluate FinShield for a team](../enterprise/README.md)

A built-in sandbox, Docker and a model gateway control different things. Use FinShield to limit the files and resources that the Agent execution process can use on this computer. For the other tools, see [how to choose](selection-guide.md)

FinShield can work with the Agent's own approval and sandbox. See [how the layers work together](../reference/faq.md#finshield)

## What each platform gives you

Use the [latest stable release](https://github.com/finogeeks/finsafe/releases/latest) and choose an integration for your platform and Agent.

| Platform | Package | How you start an Agent | Isolation mechanism | Start here |
| --- | --- | --- | --- | --- |
| Windows x64 | Installer with desktop Widget and Console | Plugins for DSH Desktop and OpenCode Desktop. A desktop launch entry for WorkBuddy and Hermes Desktop. CLI guides for Codex CLI and Claude Code CLI | AppContainer with Job and UI restrictions | [Windows guide](windows.md) |
| macOS (Apple Silicon, Intel) | DSH plugin; CLI through Homebrew or archives | [DSH Desktop plugin](https://finshield.finogeeks.club/en/agents/dsh.html); `finsafe run` with a policy for other Agents | Seatbelt | [Linux/macOS guide](linux-macos.md) |
| Linux (x86_64 GNU) | CLI archive with helper programs | `finsafe run` with a policy | bubblewrap, namespaces, Landlock, seccomp and cgroup, as available on the host | [Linux/macOS guide](linux-macos.md) |

The standalone macOS and Linux CLI packages do not include the Windows desktop Widget. macOS also has a DSH plugin. See the [Agent compatibility matrix](../agents/compatibility.md) for integration requirements.

### Controls on each platform {#what-finshield-controls}

This table applies to an execution process started from a supported FinShield entry with the policy you select

| Operation | Windows | macOS | Linux |
| --- | --- | --- | --- |
| Read, change or delete files | The policy limits reads and writes. The plugin baseline allows broad writes, except listed paths | The policy limits reads and writes | The policy limits writes. To block reads of paths the policy does not name, the host needs Landlock |
| Use other windows or the clipboard | Job/UI rules limit this | Not provided | Not provided |
| Run for a long time or use many resources | Limits are optional, and the published plugins set none by default. With values set, the time, memory and process-count limits worked in the [standalone CLI record](../reference/windows-verification-2026-12-03.md#resource-limits). The CPU limit was not enforced in that record | `run` enforces only the time limit. It does not enforce the memory limit or the process-count limit | It can limit time, memory, process count and CPU. Resource quotas need cgroup v2 and delegated controllers |
| Connect to network targets | With a configured proxy, target limits are optional | `network: none` blocks connections. Port rules limit the matching traffic | `network: none` blocks connections. [Per-destination limits](../protection/network-pii.md#choose-the-platform-and-entry) have no recorded result |
| Send sensitive text to a model | A supported, configured route can check the content | No working Agent inspection route is recorded. `finsafe codex` failed TLS | No working Agent inspection route is recorded. Agent requests were not tested |

Details: [file rules](../protection/file-access.md), [resource limits](../protection/resource-limits.md) and [network and PII](../protection/network-pii.md)

## What is not protected

- The desktop UI and applications not started through FinShield are outside the execution boundary
- External MCP servers, browsers and remote services need their own permissions and controls
- Files in a writable directory can still be changed or deleted. FinShield makes no backup
- The published DSH and OpenCode Windows plugins use host networking by default, with no HTTPS inspection or PII redaction
- File isolation does not record conversations on its own, and it does not remove retained original text

> **Limits**
>
> - On Windows, a protected process can still read the screen of the same desktop. See [desktop control limits](../protection/windows-security.md)
>
> Test details: [Windows](../reference/windows-verification-2026-12-03.md), [macOS](../reference/macos-verification-2026-12-03.md), [Linux](../reference/linux-verification-2026-12-03.md)

## Next steps

- [Install FinShield](../getting-started/install.md)
- [Try the protection](../getting-started/demos.md)
- [FinShield, a built-in sandbox, Docker or a model gateway](selection-guide.md)
- [Integrate your own command or application](../development/integration-guide.md)
- [Understand the security mechanisms](../architecture/README.md)

For diagrams, see the [illustrated introduction](finshield.html)
