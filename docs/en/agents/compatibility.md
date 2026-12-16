---
pageType: capability
---

# Compatibility

[中文](../../zh-CN/agents/compatibility.md)

If a plugin is released for your Agent, use the plugin. If not, connect with the `finsafe` command line

FinShield runs on Windows, macOS and Linux. Connection routes and versions depend on the Agent and its form. Find your row in the tables below

## Words in the tables

| Word | Meaning |
| --- | --- |
| Released | A public install entry exists |
| Beta | A public test plugin exists. The row says what is not complete |
| CLI supported | You can connect with the `finsafe` command line now |
| Examples only | Policy samples exist. Compare them with your installed version first |

"No public plugin" does not stop a command-line connection

## Windows

All rows are Windows x64

| Agent | Route | Versions | Guide |
| --- | --- | --- | --- |
| DSH Desktop | **Released**. Plugin `@finogeeks2026/finshield-dsh`, or the FinShield desktop entry | DSH `>=0.2.1-rc.5 <0.3.0`, Node `>=24.9.0` | [Guide](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README.md#install-in-dsh-desktop) |
| OpenCode Desktop | **Released**. Plugin `@finogeeks2026/finshield-opencode`, or the console or the widget. The execution Host is protected. Desktop Main is an ordinary process | Desktop/SDK 2.3.0. 2.3.2 has a separate exit record for an installed version | [Guide](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md#opencode-desktop) |
| Hermes Desktop | The desktop entry of the console or the widget. It finds registered MSIX and source installs. The execution Host is protected, the desktop window is outside. The experimental Hermes plugin is separate | — | [Guide](hermes.md#hermes-desktop) |
| Kilo CLI | **Released**. Plugin `@finogeeks2026/finshield-kilo` for the local interactive TUI | Prepares native components and switches to a protected terminal. Session restoration and exit have product-owner acceptance. See the [npm manifest](https://www.npmjs.com/package/@finogeeks2026/finshield-kilo?activeTab=code) for Kilo and Node.js requirements and the [integration record](../reference/kilo-integration-records.md) | [Guide](kilo.md#kilo-cli) |
| Codex CLI | **CLI supported**, no public plugin. `self-confine` wraps `app-server`, and the TUI connects to it | Codex `0.166.0`, Windows FinShield `0.10.9` | [Guide](codex.md) |
| Claude Code CLI | **CLI supported**, no public plugin. `self-confine` wraps the Claude CLI | Claude `2.1.314`. Same FinShield configuration as the Codex row | [Guide](claude.md) |
| WorkBuddy | The FinShield desktop entry. No public standalone plugin | Versions and configuration: [evaluations](https://safety.finaios.ai/) and [Windows installation](../getting-started/install.md#windows) | [Guide](workbuddy.md) |

A Codex CLI result does not include Codex desktop or the IDE extension. A Claude Code CLI result does not include Claude desktop

## macOS

Recorded on 2026-12-03, macOS 26.6.1 (25G76, arm64). Public archive v0.11.85, executable `finsafe 0.11.48`, system `/usr/bin/sandbox-exec`. Details: [macOS record](../reference/macos-verification-2026-12-03.md)

| Agent or command | Route | What is recorded |
| --- | --- | --- |
| Personal CLI: `run`, `self-confine`, `visual-sandbox` | **CLI supported** | File, network, timeout and visual-sandbox checks are recorded. Component checks, not a full Agent acceptance |
| Hermes CLI | **CLI supported**. `finsafe hermes`, or `run` with a wrapper YAML. Seatbelt and privacy_guard | Hermes 0.21.0. `--version` works under the Python interpreter. The bash wrapper is refused at `libreadline`. The one-shot model task stopped: no Nous login. No tool call is recorded |
| Codex CLI | **CLI supported**. `finsafe --policy`, host network, `run` wraps Codex `exec` | Codex 0.152.0, model `gpt-5.6-luna`. Recorded: file access denied, a POST to an owned receiver, and the activation after a target changed from writable to read-only. The `finsafe codex` entry fails in privacy-guard TLS with `UnknownIssuer`. `gpt-4o` and `o4-mini` are not in the ChatGPT catalog |
| Claude Code CLI | **CLI supported**, `--version` only. `run` with a wrapper YAML | Claude 2.1.212. `--version` passes under `run`. `/login` and the one-shot model task were not completed. Not a full Agent acceptance |
| OpenCode, agy CLI | **Examples only**. Generic `run` and `self-confine`, with the [sample policies](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) | Sample arguments can be old. Adjust them for your installed version first. Do not copy the Windows guide. [macOS installation](../getting-started/install.md#macos) |

## Linux

Recorded on 2026-12-03 in privileged Docker: Ubuntu 24.04.5, kernel linuxkit 7.0.12. Public package linux-x64 v0.11.85, executable `finsafe 0.11.48`. This amd64 guest has no Landlock and no seccomp. Details: [Linux record](../reference/linux-verification-2026-12-03.md)

| Agent or command | Route | What is recorded |
| --- | --- | --- |
| Personal CLI: `run` | **CLI supported** | bubblewrap and cgroup are recorded. A path that the policy does not declare can still be read. A read of an existing `~/.ssh/id_rsa` is denied. `self-confine` fails closed. After a YAML change, a write returns `Read-only file system` only in a new `run` |
| Personal CLI: `run`, `self-confine` | A different program: unix CLI `finsafe 0.9.105`, not the public linux-x64 package | On the same kernel with `securityfs` mounted: Landlock ABI 8. A read of an undeclared credential outside the work directory is denied. The `self-confine` echo, ssh and outside-write checks pass. `seccomp_functional` is still no. Do not apply these results to the public 0.11.48 x64 |
| Codex CLI, Claude Code CLI | `--version` under `run` only, with unix CLI 0.9.105 | Codex 0.173.0, Claude 2.1.335. The guest has no login. Not a full Agent task. Hermes was not started |
| OpenCode, agy, Hermes CLI | **Examples only**. Generic `run` and `self-confine`, with the [sample policies](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) | Sample arguments can be old. On public linux-x64, Landlock and an Agent model task were not run. [Linux installation](../getting-started/install.md#linux) |

## Other Agents

For other Agents and Agents that you build, adapt and verify the generic command-line route. Select the platform from the release package and the host capabilities. A process that starts does not prove that all tools of that Agent are covered

## Two kinds of plugins

- **Agent integration plugins** connect FinShield to an Agent. They handle installation, launch, authorization and protection status. The DSH, OpenCode Desktop and Kilo CLI plugins are of this kind
- **PII detection and redaction plugins** extend the rules that find and rewrite sensitive text. The [Windows developer kit](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README.md) has the SDK, the protocol, examples and a local debug tool. It is not an integration plugin for Codex or Claude

`pii-plugins/release.json` gives the matching product version. A local debug run that passes does not mean that a real Agent request is inspected. An integration must also match the product version, the network configuration and an inspectable request path. Commercial use needs written permission first: [kit license](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)

## After a version change

After you change FinShield, the Agent or the route, record both versions and do the [permission scope check](../protection/verify.md#verify-permission-scope) again

## Where to read about protection {#protection-and-platforms}

Protection capabilities: [What FinShield protects](../protection/README.md). Defaults and records: [Records by platform](../protection/README.md#compare-protection-by-platform)

The bundled defaults of DSH and OpenCode belong only to these two Windows plugins. For the command line and other desktop entries, check the effective policy of each one. A process wrapped by the command line does not mean that PII inspection is on. For managed and SaaS, see [Enterprise](../enterprise/README.md)

Windows uses AppContainer. macOS uses Seatbelt. Linux depends on host capabilities such as bubblewrap and cgroup. Their permissions, desktop limits and resource limits are not the same. See [Windows](../overview/windows.md) and [Linux and macOS](../overview/linux-macos.md)

## Evidence {#evidence-and-updates}

- [7 December review](../reference/execution-boundaries-2026-12-07.md): native file, Shell, child process, MCP, shared worktree metadata and activation gaps. It checked the public 0.11.87 source. The old entries were not run again
- [Verification and performance evidence index](../reference/verification.md): test dates, hosts and scope, and the open native-Linux and other-Agent work
- [Codex wrapping](https://github.com/finogeeks/agent-safety-arena/blob/main/docs/codex-finshield-recording.md) and the [Codex evaluation profile](https://github.com/finogeeks/agent-safety-arena/blob/main/profiles/agents/codex/evaluation.json)
- [Claude wrapping](https://github.com/finogeeks/agent-safety-arena/blob/main/docs/claude-finshield-recording.md) and the [Claude evaluation profile](https://github.com/finogeeks/agent-safety-arena/blob/main/profiles/agents/claude/evaluation.json)
- [Agent Safety Arena](https://safety.finaios.ai/): recordings, test conditions and results. An integration in the evaluation tool does not mean that a product plugin is released
- [finogeeks/finsafe#110](https://github.com/finogeeks/finsafe/issues/110): the 2026-12-03 macOS and Linux records of the tables above. An Agent model task on Linux was not done

A new row needs the delivery entry, the platform, the versions and the evidence

> **Limits**
>
> - Plugin installed, process started and protection active are three different states. When the status shows protected, do one allowed and one denied check: [Verify permission scope](../protection/verify.md#verify-permission-scope)
