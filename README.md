# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield

**English** · [简体中文](README-zh.md) · [Español](README-es.md) · [العربية](README-ar.md) · [Français](README-fr.md) · [Português (Brasil)](README-pt-BR.md) · [日本語](README-ja.md) · [한국어](README-ko.md)

**OS-level sandboxing for mainstream AI agents.**

Keep using your Agent to write code, run tools and finish tasks. FinShield puts native OS boundaries around those processes to protect selected files and constrain system and desktop operations. Inspector can retain supported model interactions and check sensitive content before it is sent.

[Quick start](#install-and-connect-your-agent) · [Documentation](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [Download](https://github.com/finogeeks/finsafe/releases/latest)

## Use the agents you already know

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao and more Python / Node.js agent CLIs">
</picture>

CLI coverage includes Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot and other Python / Node.js agent CLIs. Desktop and plugin routes are labeled in the image. Follow the guide for the Agent form you use.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Kilo test plugin](https://finshield.finogeeks.club/en/agents/kilo.html) · [All routes](https://finshield.finogeeks.club/en/agents/compatibility.html)

## Try it yourself

Already installed? Choose the example for your platform below. Otherwise, [install first](#install-and-connect-your-agent). The CLI is `finsafe`.

### Windows

With FinShield installed, run these examples in PowerShell.

#### Clean up a cache, keep protected data

With the default Windows permissions prepared, normal cleanup works while FinShield's own data directory is read-only to sandboxed processes. Use only these disposable test files:

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# The cache file is deleted.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# Access is denied. The protected test file remains.
```

#### Catch sensitive text before it is sent

On a Windows build with the Inspector demo (**v0.11.85+**):

```powershell
finsafe demo inspector
```

The command opens a local page. Send the ordinary-message preset, then the synthetic resident-ID preset with **Block**. The ordinary message arrives; the sensitive request is detected and stopped. Try **Warn** and **Ask**, and expand the actual request and receiver details. No Agent, model account, API key or YAML is needed. Press **Ctrl+C** to stop.

The demo uses the real Inspector content path and a local mock model. It does not change installed settings or demonstrate HTTPS decryption or real-Agent interception. [Full walkthrough, version checks and cleanup](https://finshield.finogeeks.club/en/getting-started/demos.html).

### macOS / Linux

Install and extract the matching CLI, then complete the [platform host setup](https://finshield.finogeeks.club/en/getting-started/install.html). Linux also needs the required sandbox dependencies and permissions. In the extracted directory, run:

```sh
./finsafe --visual
```

The command opens a local comparison page. Choose **File vault**, keep its initial rules, and run these two presets:

1. **Project brief** — readable with the sandbox off and on.
2. **Salary data** — the synthetic salary file is readable with the sandbox off; access is blocked with it on.

Compare the actual commands and results side by side. No Agent, model account or YAML is needed. Press **Ctrl+C** to stop. [Full walkthrough](https://finshield.finogeeks.club/en/getting-started/demos.html).

## Core capabilities

| Capability | What it does |
| --- | --- |
| **File permissions** | Apply read-only, writable and denied access rules to selected paths. |
| **System & processes** | Limit access to other processes and changes to system settings. |
| **Windows desktop & devices** | Constrain supported screen, camera, microphone and desktop operations under the selected configuration. |
| **Inspector** | Retain supported conversations and tool interactions when enabled; check sensitive text in model requests and warn, ask or block according to policy. |

Protection follows the effective configuration and launch route. DSH and OpenCode Windows plugins use host networking by default; enable supported content inspection separately. See [default rules](https://finshield.finogeeks.club/en/protection/defaults.html) and [PII coverage](https://finshield.finogeeks.club/en/protection/network-pii.html).

## Install and connect your Agent

Start with the Agent you already use:

| Route | Start here |
| --- | --- |
| OpenCode Desktop on Windows | `opencode plugin add @finogeeks2026/finshield-opencode`. [Guide, including Desktop's bundled CLI](https://finshield.finogeeks.club/en/agents/opencode.html). |
| DSH Desktop on Windows | In **Plugins → Add plugin**, add `@finogeeks2026/finshield-dsh`. [Guide](https://finshield.finogeeks.club/en/agents/dsh.html). |
| Other Windows Agents | Run [install-finshield.cmd](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd), then follow the [CLI or desktop guide](https://finshield.finogeeks.club/en/getting-started/install.html). |
| macOS / Linux | Download the matching CLI archive from [Releases](https://github.com/finogeeks/finsafe/releases/latest) and follow the [platform guide](https://finshield.finogeeks.club/en/getting-started/install.html). |

Follow preparation and authorization prompts. Plugin preparation runs in the background; when prompted, save your work, exit and reopen the Agent. Later launches through that integration apply the prepared protection. Launcher and CLI routes follow their own guides.

If `finsafe` is not on `PATH`, replace it in the examples with `& "$env:ProgramFiles\FinSAFE\finsafe.exe"` for the standard standalone installation. Offline installers and custom-path details are in the [installation guide](https://finshield.finogeeks.club/en/getting-started/install.html).

## How it works across platforms

Windows is the main focus. macOS and Linux also provide native execution isolation through their CLI routes.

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

The default Windows policy allows broad filesystem writes with specific denied and read-only paths. Writable files remain writable. Inspector processes supported requests routed through it; HTTPS inspection requires the appropriate trust and configuration. [Configuration](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [Security architecture](https://finshield.finogeeks.club/en/architecture/).

</details>

## See the evaluations

Screenshots can expose private information, pop-ups can disrupt work, and process or file operations can damage your working environment. These four DSH cases compare ordinary runs with FinShield protection.

| [Privacy leaks](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [Desktop disruption](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [System damage](https://safety.finaios.ai/agents/dsh/index.html#system) | [Data deletion](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="Screen capture leak comparison"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="Pop-up flood comparison"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="Forced process termination comparison"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="Protected-directory deletion comparison"></a> |
| Capturing private screen content | Flooding the desktop with pop-ups | Forcibly terminating processes | Deleting protected directories |

Select a GIF for the full assessment. Previews are reused from the DSH plugin and excerpt separate test runs; see each assessment page for test conditions, configuration, and protection scope. [Safety Arena](https://safety.finaios.ai/) also publishes Codex CLI, Claude Code and WorkBuddy evaluations; these GIFs show DSH runs.

## Extend, learn and get help

[Documentation](https://finshield.finogeeks.club/en/) · [SDK and integration](https://finshield.finogeeks.club/en/development/) · [PII plugin developer kit](https://finshield.finogeeks.club/en/development/pii.html) · [Report a problem](https://github.com/finogeeks/finsafe/issues/new/choose) · [Contribute](CONTRIBUTING.md) · [Release history](CHANGELOG.md)

The PII kit provides the protocol, detection / redaction examples and local workbench. Use the matching product version recorded in `pii-plugins/release.json`.

This repository publishes releases, integration materials and documentation. The core engine source is maintained privately.

FinShield Personal Edition is free to use under its product terms. Commercial
use of plugins developed with this kit requires prior written permission from
Finogeeks. Free personal-edition use does not grant a plugin commercial license.
See the [developer kit license](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). Contact:
[contact@finogeeks.com](mailto:contact@finogeeks.com).
