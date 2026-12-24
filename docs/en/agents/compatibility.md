---
pageType: capability
---

<a id="compatibility"></a>

# AI agent sandbox compatibility matrix for FinShield

[中文](../../zh-CN/agents/compatibility.md)

Use this AI agent sandbox compatibility matrix to find a FinShield entry for your Agent, operating system and delivery form. Published plugins, supported CLI routes and policy examples have different requirements. Read the evidence column before treating a launch or component check as a complete Agent-task result.

## Words in the tables

| Word | Meaning |
| --- | --- |
| Released | A public install entry exists |
| CLI supported | You can connect with the `finsafe` command line now |
| Examples only | Policy samples exist. Compare them with your installed version first |

"No public plugin" does not stop a command-line connection

## DeerFlow Python provider

DeerFlow has an external Python provider for Windows, macOS and Linux.
Stable FinShield releases sync the source to this repository. The provider is published on PyPI; the release record identifies the tested platforms and remaining gaps.
See [package and configuration](https://finshield.finogeeks.club/en/agents/deerflow.html) and the [release record](../reference/deerflow-integration-records.md).

## Windows

All rows are Windows x64

| Agent | Route | Requirements and records | Guide |
| --- | --- | --- | --- |
| DSH Desktop | **Released**. Plugin `@finogeeks2026/finshield-dsh`, or the FinShield desktop entry | DSH and Node requirements: [npm metadata](https://registry.npmjs.org/@finogeeks2026/finshield-dsh/latest) | [Plugin guide](https://finshield.finogeeks.club/en/agents/dsh.html#install-in-dsh-desktop) |
| OpenCode Desktop | **Released**. Plugin `@finogeeks2026/finshield-opencode`, or the console or the widget. The execution Host is protected. Desktop Main is an ordinary process | Requirements and exit checks: [plugin guide](https://finshield.finogeeks.club/en/agents/opencode.html) | [Guide](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md#opencode-desktop) |
| Hermes Desktop | **Released**. Install the plugin from Git or launch from the console or widget | The plugin requires Hermes 0.23.1 or later. The execution Host is protected. The desktop window runs outside the sandbox. | [Git plugin](https://github.com/finogeeks/finsafe/tree/main/integrations/hermes/windows#readme) · [Desktop entry](hermes.md#hermes-desktop) |
| Kilo CLI | **Released**. Plugin `@finogeeks2026/finshield-kilo` for the local interactive TUI | Prepares native components and switches to a protected terminal. Session restoration and exit have product-owner acceptance. See the [npm manifest](https://www.npmjs.com/package/@finogeeks2026/finshield-kilo?activeTab=code) for Kilo and Node.js requirements and the [integration record](../reference/kilo-integration-records.md) | [Guide](kilo.md#kilo-cli) |
| Codex CLI | **CLI supported**, no public plugin. `self-confine` wraps `app-server`, and the TUI connects to it | Route requirements and checks: [Agent guide](codex.md) | [Guide](codex.md) |
| Claude Code CLI | **CLI supported**, no public plugin. `self-confine` wraps the Claude CLI | Route requirements and checks: [Agent guide](claude.md) | [Guide](claude.md) |
| WorkBuddy | The FinShield desktop entry. No public standalone plugin | Versions and configuration: [evaluations](https://safety.finaios.ai/) and [Windows installation](../getting-started/install.md#windows) | [Guide](workbuddy.md) |

A Codex CLI result does not include Codex desktop or the IDE extension. A Claude Code CLI result does not include Claude desktop

## macOS

DSH Desktop has a released macOS plugin. For the CLI rows, test environments and versions are in the [macOS record](../reference/macos-verification-2026-12-03.md).

| Agent or command | Route | What is recorded |
| --- | --- | --- |
| DSH Desktop | **Released**. Plugin `@finogeeks2026/finshield-dsh` | Same package as Windows; requirements: [npm metadata](https://registry.npmjs.org/@finogeeks2026/finshield-dsh/latest), defaults: [DSH manual](https://finshield.finogeeks.club/en/agents/dsh.html), availability and acceptance scope: [DSH record](../reference/dsh-integration-records.md#package-availability) |
| Personal CLI: `run`, `self-confine`, `visual-sandbox` | **CLI supported** | File, network, timeout and visual-sandbox checks are recorded. Component checks, not a full Agent acceptance |
| Hermes CLI | **CLI supported**. `finsafe hermes`, or `run` with a wrapper YAML. Seatbelt and privacy_guard | `--version` passes under Python; the bash wrapper is refused at `libreadline`. The model task stopped without Nous login; no tool call is recorded |
| Codex CLI | **CLI supported**. `finsafe --policy`, host network, `run` wraps Codex `exec` | File denial, a POST to an owned receiver and read-only policy activation are recorded. `finsafe codex` fails in privacy-guard TLS with `UnknownIssuer`. Details: [macOS record](../reference/macos-verification-2026-12-03.md) |
| Claude Code CLI | **CLI supported**, `--version` only. `run` with a wrapper YAML | `--version` passes; login and the model task are incomplete. Details: [macOS record](../reference/macos-verification-2026-12-03.md) |
| OpenCode, agy CLI | **Examples only**. Generic `run` and `self-confine`, with the [sample policies](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) | Sample arguments can be old. Adjust them for your installed version first. Do not copy the Windows guide. [macOS installation](../getting-started/install.md#macos) |

## Linux

These results come from privileged Docker. Environments and versions are in the [Linux record](../reference/linux-verification-2026-12-03.md). Check native hosts separately.

| Agent or command | Route | What is recorded |
| --- | --- | --- |
| Personal CLI: `run` | **CLI supported** | bubblewrap and cgroup are recorded. A path that the policy does not declare can still be read. A read of an existing `~/.ssh/id_rsa` is denied. `self-confine` fails closed. After a YAML change, a write returns `Read-only file system` only in a new `run` |
| Personal CLI: `run`, `self-confine` | A separate Unix CLI, outside the public linux-x64 package | With `securityfs` mounted, Landlock denial and `self-confine` checks are recorded; `seccomp_functional` remains no. Scope: [Linux record](../reference/linux-verification-2026-12-03.md) |
| Codex CLI, Claude Code CLI | `--version` only under a separate Unix CLI | No login or model task; Hermes was not started. See the [Linux record](../reference/linux-verification-2026-12-03.md) |
| OpenCode, agy, Hermes CLI | **Examples only**. Generic `run` and `self-confine`, with the [sample policies](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) | Sample arguments can be old. On public linux-x64, Landlock and an Agent model task were not run. [Linux installation](../getting-started/install.md#linux) |

## Other Agents

For other Agents and Agents that you build, adapt and verify the generic command-line route. Select the platform from the release package and the host capabilities. A process that starts does not prove that all tools of that Agent are covered

## Two kinds of plugins

- **Agent integration plugins** connect FinShield to an Agent. They handle installation, launch, authorization and protection status. DSH Desktop, OpenCode Desktop, Kilo CLI and Hermes Desktop have integration plugins.
- **PII detection and redaction plugins** extend the rules that find and rewrite sensitive text. The [Windows developer kit](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README.md) has the SDK, the protocol, examples and a local debug tool. It is not an integration plugin for Codex or Claude

`pii-plugins/release.json` gives the matching product version. A local debug run that passes does not mean that a real Agent request is inspected. An integration must also match the product version, the network configuration and an inspectable request path. Commercial use needs written permission first: [kit license](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)

## After a version change

After you change FinShield, the Agent or the route, record both versions and do the [permission scope check](../protection/verify.md#verify-permission-scope) again

## Where to read about protection {#protection-and-platforms}

Protection capabilities: [What FinShield protects](../protection/README.md). Defaults and records: [Records by platform](../protection/README.md#compare-protection-by-platform)

For DSH defaults on Windows and macOS, see the [DSH manual](https://finshield.finogeeks.club/en/agents/dsh.html#default-controls). OpenCode defaults apply to its Windows plugin. For the command line and other desktop entries, check the effective policy of each one. A process wrapped by the command line does not mean that PII inspection is on. For managed and SaaS, see [Enterprise](../enterprise/README.md)

Windows uses AppContainer. macOS uses Seatbelt. Linux depends on host capabilities such as bubblewrap and cgroup. Their permissions, desktop limits and resource limits are not the same. See [Windows](../overview/windows.md) and [Linux and macOS](../overview/linux-macos.md)

## Evidence {#evidence-and-updates}

- [7 December review](../reference/execution-boundaries-2026-12-07.md): native file, Shell, child process, MCP, shared worktree metadata and activation gaps. It checked the public source at the version named in that record. The old entries were not run again
- [Verification and performance evidence index](../reference/verification.md): test dates, hosts and scope, and the open native-Linux and other-Agent work
- [Codex wrapping](https://github.com/finogeeks/agent-safety-arena/blob/main/docs/codex-finshield-recording.md) and the [Codex evaluation profile](https://github.com/finogeeks/agent-safety-arena/blob/main/profiles/agents/codex/evaluation.json)
- [Claude wrapping](https://github.com/finogeeks/agent-safety-arena/blob/main/docs/claude-finshield-recording.md) and the [Claude evaluation profile](https://github.com/finogeeks/agent-safety-arena/blob/main/profiles/agents/claude/evaluation.json)
- [Agent Safety Arena](https://safety.finaios.ai/): recordings, test conditions and results. An integration in the evaluation tool does not mean that a product plugin is released
- [finogeeks/finsafe#110](https://github.com/finogeeks/finsafe/issues/110): original macOS and Linux CLI checks and configuration activation; versions, environments and corrections are in the [platform records](../reference/platform-records.md). The Linux model task was not completed

A new row needs the delivery entry, the platform, the versions and the evidence

> **Limits**
>
> - Plugin installed, process started and protection active are three different states. When the status shows protected, do one allowed and one denied check: [Verify permission scope](../protection/verify.md#verify-permission-scope)
