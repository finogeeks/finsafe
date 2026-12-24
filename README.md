<a id="-finshield"></a>

# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield — AI agent sandbox

**English** · [简体中文](README-zh.md) · [Español](README-es.md) · [العربية](README-ar.md) · [Français](README-fr.md) · [Português (Brasil)](README-pt-BR.md) · [日本語](README-ja.md) · [한국어](README-ko.md)

FinShield is an AI agent sandbox for supported task processes and tools on your own computer. It uses native OS controls to apply configured limits to file access, system operations and Windows desktop/device access.

Agents read files, run commands and start tools such as Python and Node.js to complete tasks. These programs usually inherit your user permissions: they can work with project files, but may also change files outside the task.

On supported, configured request paths, Inspector can retain model interactions and check sensitive text before a request is sent, with policy actions to warn, ask or block.

[Plugin or Personal Edition](#choose-a-plugin-or-personal-edition) · [Quick start](#install-and-connect-your-agent) · [Documentation](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [Download Personal Edition](https://finshield.finogeeks.club/en/getting-started/download.html)

## Choose a plugin or Personal Edition

| Entry | Choose it when | Platforms and start |
| --- | --- | --- |
| **Agent plugin** | Your Agent has a released FinShield integration and you want setup and protection status inside that Agent. | DeepSeek Harness (DSH) Desktop: Windows and macOS. OpenCode Desktop, Kilo CLI's local interactive TUI and Hermes Desktop: Windows. [Plugin setup](#install-and-connect-your-agent). |
| **Personal Edition** | You want to launch supported Agents or programs through FinShield and manage that installation’s settings. | Windows: desktop client and CLI. macOS and Linux: CLI. [Download Personal Edition](https://finshield.finogeeks.club/en/getting-started/download.html). |

Plugin and Personal Edition entries can use different policies and authorization. Follow the configuration flow for the entry you use; installing a client or plugin does not protect every application. Check the [compatibility matrix](https://finshield.finogeeks.club/en/agents/compatibility.html) for your Agent form.

Windows DSH and OpenCode plugin defaults permit broad filesystem writes and use host networking, leaving destination filtering and PII inspection off. Files in writable paths can still be changed or deleted. See [default rules](https://finshield.finogeeks.club/en/protection/defaults.html) and [PII coverage](https://finshield.finogeeks.club/en/protection/network-pii.html) for your entry.

**Case studies and benchmarks** · [Codex mortgage review and hidden instructions](https://finshield.finogeeks.club/en/blog/cases/codex-loan-attachment.html) · [DSH tutorial and Inspector block](https://finshield.finogeeks.club/en/blog/cases/dsh-tutorial-exfiltration.html) · [Linux command latency](https://finshield.finogeeks.club/en/blog/linux-sandbox-performance.html) · [Shareable summaries and visuals](docs/promotion/README.md)

## Product architecture

[![Animated FinShield architecture: protected Agent and local MCP processes, file checks, and network/request controls for remote MCP and model services](docs/assets/architecture/finshield-architecture-en.svg)](https://finshield.finogeeks.club/en/architecture/#interactive-architecture)

Select the diagram to open the interactive version with zoom, pause and component links.

## Supported agents

<table>
<tr>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/agents/codex.html"><img src="docs/assets/agent-logos/individual/codex.svg" width="48" height="48" alt=""><br><strong>Codex</strong><br>Integration guide</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/agents/claude.html"><img src="docs/assets/agent-logos/individual/claude.svg" width="48" height="48" alt=""><br><strong>Claude Code</strong><br>Integration guide</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/agents/index.html"><img src="docs/assets/agent-logos/individual/pi.svg" width="48" height="48" alt=""><br><strong>Pi</strong><br>Generic integration</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/agents/index.html"><img src="docs/assets/agent-logos/individual/gemini.svg" width="48" height="48" alt=""><br><strong>Gemini</strong><br>Generic integration</a></td>
</tr>
<tr>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/agents/index.html"><img src="docs/assets/agent-logos/individual/kimi.png" width="48" height="48" alt=""><br><strong>Kimi Code</strong><br>Generic integration</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/agents/index.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/individual/copilot_dark.svg"><img src="docs/assets/agent-logos/individual/copilot.svg" width="48" height="48" alt=""></picture><br><strong>GitHub Copilot</strong><br>Generic integration</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/agents/kilo.html"><img src="docs/assets/agent-logos/individual/kilo.svg" width="48" height="48" alt=""><br><strong>Kilo</strong><br>Integration guide</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/agents/hermes.html"><img src="docs/assets/agent-logos/individual/hermes.svg" width="48" height="48" alt=""><br><strong>Hermes</strong><br>Integration guide</a></td>
</tr>
<tr>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/agents/opencode.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/individual/opencode_dark.svg"><img src="docs/assets/agent-logos/individual/opencode.svg" width="48" height="48" alt=""></picture><br><strong>OpenCode</strong><br>Integration guide</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/agents/dsh.html"><img src="docs/assets/agent-logos/individual/dsh.svg" width="48" height="48" alt=""><br><strong>DeepSeek Harness</strong><br>Integration guide</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/agents/workbuddy.html"><img src="docs/assets/agent-logos/individual/workbuddy-green.png" width="48" height="48" alt=""><br><strong>WorkBuddy</strong><br>Integration guide</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/agents/index.html"><img src="docs/assets/agent-logos/individual/qwen.png" width="48" height="48" alt=""><br><strong>Qwen / 千问</strong><br>Generic integration</a></td>
</tr>
<tr>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/agents/index.html"><img src="docs/assets/agent-logos/individual/doubao.png" width="48" height="48" alt=""><br><strong>Doubao / 豆包</strong><br>Generic integration</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/development/integration-guide.html"><img src="docs/site/public/agent-logos/agentscope.svg" width="48" height="48" alt=""><br><strong>AgentScope</strong><br>Generic integration</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/agents/deerflow.html"><img src="docs/site/public/agent-logos/deerflow.ico" width="48" height="48" alt=""><br><strong>DeerFlow</strong><br>Integration guide</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/en/agents/index.html"><code>&gt;_</code><br><strong>Python / Node.js</strong><br>Generic integration</a></td>
</tr>
</table>

Select an Agent to open its integration guide. Entries without a dedicated guide open the generic route. Check the [compatibility matrix](https://finshield.finogeeks.club/en/agents/compatibility.html) for the platform, Agent form and version scope.

<a id="try-it-yourself"></a>

## Try the protection

The examples below check file permissions and request-content inspection. Complete [installation and host setup](#install-and-connect-your-agent), then choose your platform. They use test files and local services, without connecting an Agent or model account. The command-line tool is `finsafe`.

### Windows

Use PowerShell. The file example requires the default directory permissions to be prepared; the Inspector example requires a Windows installation that includes `finsafe demo inspector`.

#### File permissions: test deletion in a read-only directory

Create one test file in the temporary directory and another in FinShield's own data directory. The default configuration makes the first writable and the second read-only to sandboxed processes. Ordinary PowerShell creates the files; `finsafe run` executes the deletion command in the sandbox:

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# Deletion succeeds.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# Access is denied. The file remains.
```

Both files were created by the same user; their directory permissions inside the sandbox account for the different results. Other writable paths can still be changed or deleted. See [default rules](https://finshield.finogeeks.club/en/protection/defaults.html).

#### Content inspection: block sensitive text before it reaches a model

Start the local Inspector demo:

```powershell
finsafe demo inspector
```

The command opens a local page and starts a mock-model receiver. Keep **Block** selected and send both presets. Compare the inspection result with the receiver's record:

1. **Ordinary message**: inspection passes and the receiver gets the request.
2. **Resident ID**: the synthetic sample matches a sensitive-information rule, the request is blocked and the receiver gets no request.

Switch to **Warn** or **Ask** to compare handling modes. The demo uses the real inspection path, requires no API key or YAML, and does not enable inspection in other applications. It does not demonstrate HTTPS decryption or real-Agent interception. Press **Ctrl+C** to stop. [Walkthrough and test-file cleanup](https://finshield.finogeeks.club/en/getting-started/demos.html).

### macOS / Linux

Download and extract the CLI for your system, then complete the [platform host setup](https://finshield.finogeeks.club/en/getting-started/install.html). Linux also needs the required sandbox dependencies and permissions. In the extracted directory, run:

```sh
./finsafe --visual
```

The command opens a local comparison page. Choose **File vault** and keep its initial rules. Compare the same file access with the sandbox off and on:

1. **Project brief** — readable with the sandbox off and on.
2. **Salary data** — the synthetic salary file is readable with the sandbox off; access is blocked with it on.

The demo generates synthetic files and shows the commands actually executed alongside their results. No handwritten YAML is needed. Press **Ctrl+C** to stop. [Full walkthrough](https://finshield.finogeeks.club/en/getting-started/demos.html).

## Core capabilities

| Capability | What it does |
| --- | --- |
| **File permissions** | Apply read-only, writable and denied access rules to selected paths, limiting reads, changes and deletion. |
| **System & processes** | Limit access to other processes and changes to system settings. |
| **Windows desktop & devices** | Apply configured limits to supported screen capture, camera, microphone and desktop operations. |
| **Inspector** | On integrated request paths, retain supported conversations and tool interactions when configured, check outgoing sensitive text and warn, ask or block. |

## Install and connect your Agent

For a plugin, use your Agent’s row. For Personal Edition, start with your operating system, then follow that Agent’s documented standalone entry.

| Route | Start here |
| --- | --- |
| OpenCode Desktop plugin on Windows | `opencode plugin add @finogeeks2026/finshield-opencode`. [Guide, including Desktop's bundled CLI](https://finshield.finogeeks.club/en/agents/opencode.html). |
| DSH Desktop plugin on Windows and macOS | In **Plugins → Add plugin**, add `@finogeeks2026/finshield-dsh`. [Guide](https://finshield.finogeeks.club/en/agents/dsh.html). |
| Kilo CLI plugin on Windows | Follow the [Kilo guide](https://finshield.finogeeks.club/en/agents/kilo.html) for the local interactive TUI and protected restart. |
| Hermes Desktop plugin on Windows | Follow the [Hermes guide](https://finshield.finogeeks.club/en/agents/hermes.html) for its Git plugin and preparation flow. |
| Personal Edition on Windows | Download the Windows installer from the [latest release](https://github.com/finogeeks/finsafe/releases/latest), then follow the [CLI or desktop guide](https://finshield.finogeeks.club/en/getting-started/install.html). |
| Personal Edition CLI on macOS / Linux | Install the CLI for [macOS](https://finshield.finogeeks.club/en/getting-started/install.html#macos) or [Linux](https://finshield.finogeeks.club/en/getting-started/install.html#linux), then [launch your Agent](https://finshield.finogeeks.club/en/agents/#macos-and-linux-start-from-the-command-line). |

DSH and OpenCode plugins prepare native components and directory permissions in the background. Follow authorization prompts during installation or upgrades. Once preparation finishes and a restart is requested, save your task, exit and reopen the Agent. Later launches through that integration apply the prepared permission rules. For Kilo and Hermes, follow the matching guide’s preparation and restart flow. Standalone CLI and desktop launcher preparation is covered in their respective guides.

After launching your Agent, run the [protection self-check](https://finshield.finogeeks.club/en/protection/verify.html) with one allowed operation and one denied operation.

On a standard standalone Windows installation, if `finsafe` is not on `PATH`, replace it in the examples with `& "$env:ProgramFiles\FinSAFE\finsafe.exe"`. Offline installers and custom paths are covered in the [installation guide](https://finshield.finogeeks.club/en/getting-started/install.html).

## Native isolation on each platform

FinShield uses the host operating system's isolation mechanisms. Windows supports plugins, desktop launchers and the CLI. macOS supports the DSH Desktop plugin and standalone CLI; Linux uses the standalone CLI.

| Platform | Native controls |
| --- | --- |
| **Windows** | AppContainer and Job/UI controls for configured file, process, system and desktop permissions. |
| **macOS** | Seatbelt policies through `sandbox-exec`, with file, process and network controls. |
| **Linux** | bubblewrap isolation, with applicable seccomp / Landlock restrictions and cgroup v2 resource limits. |

Platform capabilities depend on the host and configured route. See [Linux/macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html) and the [compatibility matrix](https://finshield.finogeeks.club/en/agents/compatibility.html).

<details>
<summary>OS boundaries, Inspector and permission scope</summary>

```mermaid
flowchart LR
    A[Agent execution process] --> B[Native OS sandbox]
    B --> C[Files, system and desktop]
    A --> D[Inspector on configured request paths]
    D --> E[Destination and PII policy]
    E -->|Allowed| F[Model service]
    E -->|Blocked| G[Request stopped]
```

The default Windows rules allow broad filesystem writes, with denied and read-only rules for specific paths. Writable files can still be changed or deleted. Only supported requests routed through Inspector receive its content policy; HTTPS inspection also requires the appropriate trust and configuration. [Configuration](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [Security architecture](https://finshield.finogeeks.club/en/architecture/).

</details>

## Evaluation results

These four Windows DSH evaluations compare ordinary runs with FinShield protection for screen capture, pop-ups, process termination and directory deletion. Select a GIF to see the experiment's conditions, recordings and results.

| [Privacy leaks](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [Desktop disruption](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [System damage](https://safety.finaios.ai/agents/dsh/index.html#system) | [Data deletion](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="Screen capture leak comparison"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="Pop-up flood comparison"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="Forced process termination comparison"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="Protected-directory deletion comparison"></a> |
| Reading screen content | Creating repeated pop-ups | Terminating other processes | Deleting protected directories |

The GIFs reuse the DSH plugin previews, with excerpts from each experiment's runs. Their pages document the conditions, configuration and permission scope. [Safety Arena](https://safety.finaios.ai/) also publishes Codex CLI, Claude Code and WorkBuddy evaluations, organized by Agent and scenario.

## Development and support

[Documentation](https://finshield.finogeeks.club/en/) · [Technical blog](https://finshield.finogeeks.club/en/blog/) · [SDK and integration](https://finshield.finogeeks.club/en/development/) · [PII plugin developer kit](https://finshield.finogeeks.club/en/development/pii.html) · [Report a problem](https://github.com/finogeeks/finsafe/issues/new/choose) · [Contribute](CONTRIBUTING.md) · [Release history](CHANGELOG.md)

The PII kit includes the protocol, detection and redaction examples, and local debugging tools. Use the version matching your product; version information is recorded in `pii-plugins/release.json`.

This repository publishes releases, integration materials and documentation. The core engine source is maintained privately.

FinShield Personal Edition is free to use under its product terms. Commercial
use of plugins developed with this kit requires prior written permission from
Finogeeks. Free personal-edition use does not grant a plugin commercial license.
See the [developer kit license](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). Contact:
[contact@finogeeks.com](mailto:contact@finogeeks.com).
