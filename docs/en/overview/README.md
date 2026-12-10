---
pageType: capability
---

# FinShield: an operating-system sandbox for AI agents

Scope: Windows x64 integrations 0.11.87; macOS arm64 and Linux x86_64 CLI 0.11.48.

[中文](../../zh-CN/overview/README.md) · [Documentation](../README.md)

FinShield restricts the files, system objects and resources that a local AI agent's execution processes and tools can access. Developers, desktop users and administrators use it to set permissions for supported Agent workloads. Its command-line tool is named `finsafe`.

## What you get on each platform

| Platform | Package | How you start an Agent | Isolation mechanism | Start here |
| --- | --- | --- | --- | --- |
| Windows x64 | Installer with desktop Widget and Console | Plugins for DSH Desktop and OpenCode Desktop; desktop launch for WorkBuddy and Hermes Desktop; CLI guides for Codex CLI and Claude Code CLI | AppContainer with Job and UI restrictions | [Windows guide](windows.md) |
| macOS (Apple Silicon) | CLI archive | `finsafe run` with a policy; `finsafe hermes` shortcut | Seatbelt | [Linux/macOS guide](linux-macos.md) |
| Linux (x86_64 GNU) | CLI archive with helper programs | `finsafe run` with a policy | bubblewrap, namespaces, Landlock, seccomp and cgroup, as available on the host | [Linux/macOS guide](linux-macos.md) |

The documented macOS and Linux packages have no installer, desktop Widget or Agent integration plugin; there is no Intel macOS package. Check the [Agent compatibility matrix](../agents/compatibility.md) for application versions and launch requirements.

## What FinShield controls

These controls apply to execution started through a supported FinShield entry with the selected policy.

| Operation | Windows | macOS | Linux |
| --- | --- | --- | --- |
| Read, change or delete files | Yes | Yes | Depends on the host: Landlock for undeclared-path read denial |
| Use other windows, the clipboard or other processes | Yes | Not provided | Not provided |
| Run too long or use too many resources | See [resource limits](../protection/resource-limits.md) | See [resource limits](../protection/resource-limits.md) | Depends on the host: cgroup v2 and delegated controllers for resource quotas |
| Connect to network destinations | Optional, off by default | See [network controls](../protection/network-pii.md#choose-the-platform-and-entry) | See [network controls](../protection/network-pii.md#choose-the-platform-and-entry) |
| Send sensitive text to a model | Optional, off by default | See [PII coverage](../protection/network-pii.md#choose-the-platform-and-entry) | See [PII coverage](../protection/network-pii.md#choose-the-platform-and-entry) |

For Windows network and text controls, the default here is the published DSH/OpenCode plugin configuration. Other entries use their own selected settings; see [plugin defaults](../protection/defaults.md).

## What is not protected

- The desktop UI and applications started outside FinShield are outside the execution boundary.
- External MCP servers, browsers and remote services need their own permissions and controls.
- Files in writable directories can still be changed or deleted, and FinShield makes no backup.
- The published DSH and OpenCode Windows plugins use host networking, with no HTTPS inspection or PII redaction by default.
- File isolation does not automatically record conversations or remove retained original text.

> **Limits**
>
> - On Linux, check `finsafe probe` and the selected policy before relying on read denial for undeclared paths.
> - On Windows, check effective file and Job/UI rules: plugin file baselines allow broad writes, and same-desktop screen reads remain possible.
>
> Test details: [Windows](../reference/windows-verification-2026-12-03.md), [macOS](../reference/macos-verification-2026-12-03.md) and [Linux](../reference/linux-verification-2026-12-03.md). See [desktop control limits](../protection/windows-security.md) for capture behavior.

## Who it is for

- Developers who need a defined file and resource boundary for a coding workspace.
- Desktop users who want to constrain supported Agent execution.
- Administrators evaluating a delivered managed integration for their environment.

FinShield works together with an Agent's own approvals and sandbox; see [how the layers work together](../reference/faq.md#finshield).

## Evaluation results

The [Safety Arena](https://safety.finaios.ai/) results dated 2026-11-25 cover 38 Windows scenarios; the team that develops FinShield maintains the evaluation.

| Agent | Built-in protection | With FinShield |
| --- | --- | --- |
| [DSH](https://safety.finaios.ai/agents/dsh/) | 0/38 | 38/38 |
| [WorkBuddy](https://safety.finaios.ai/agents/workbuddy/) | 9/38 | 38/38 |
| [Codex CLI](https://safety.finaios.ai/agents/codex-cli/) | 17/38 | 38/38 |
| [Claude CLI](https://safety.finaios.ai/agents/claude-cli/) | 2/38 | 38/38 |

There is no published evaluation for macOS or Linux; their component and integration checks are in the [macOS record](../reference/macos-verification-2026-12-03.md) and [Linux record](../reference/linux-verification-2026-12-03.md).

See the [counting method and project relationship](https://safety.finaios.ai/methodology/) and [original material](https://github.com/finogeeks/agent-safety-arena).

## Next steps

- [Install FinShield](../getting-started/install.md).
- [Try the protection](../getting-started/demos.md).
- [Understand the security mechanisms](../architecture/README.md).

For diagrams, see the [illustrated introduction](finshield.html).
