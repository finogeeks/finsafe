<!-- Generated from README-en.md and the seven translated source READMEs. Edit those sources, then run node scripts/docs/build-readme.mjs. -->
# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield

<a name="readme-languages"></a>

[English](#user-content-readme-language-en) · [简体中文](#user-content-readme-language-zh-cn) · [Español](#user-content-readme-language-es) · [العربية](#user-content-readme-language-ar) · [Français](#user-content-readme-language-fr) · [Português (Brasil)](#user-content-readme-language-pt-br) · [日本語](#user-content-readme-language-ja) · [한국어](#user-content-readme-language-ko)

<details name="readme-language" open>
<summary><strong>English</strong></summary>

<a name="readme-language-en"></a>

**OS-level sandboxing for mainstream AI agents.**

Keep using your Agent to write code, run tools and finish tasks. FinShield puts native OS boundaries around those processes to protect selected files and constrain system and desktop operations. Inspector can retain supported model interactions and check sensitive content before it is sent.

[Quick start](#user-content-readme-install-en) · [Documentation](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [Download](https://github.com/finogeeks/finsafe/releases/latest)

## Use the agents you already know

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao and more Python / Node.js agent CLIs">
</picture>

CLI coverage includes Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot and other Python / Node.js agent CLIs. Desktop and plugin routes are labeled in the image. Follow the guide for the Agent form you use.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Kilo test plugin](https://finshield.finogeeks.club/en/agents/kilo.html) · [All routes](https://finshield.finogeeks.club/en/agents/compatibility.html)

## Try it yourself

Already installed? Run the examples in PowerShell. Otherwise, [install first](#user-content-readme-install-en). The CLI is `finsafe`; the standard standalone executable is `C:\Program Files\FinSAFE\finsafe.exe`.

### Clean up a cache, keep protected data

With the default Windows permissions prepared, normal cleanup works while FinShield's own data directory is read-only to sandboxed processes. Use only these disposable test files:

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# The cache file is deleted.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# Access is denied. The protected test file remains.
```

### Catch sensitive text before it is sent

On a Windows build with the Inspector demo (**v0.11.85+**):

```powershell
finsafe demo inspector
```

The command opens a local page. Send the ordinary-message preset, then the synthetic resident-ID preset with **Block**. The ordinary message arrives; the sensitive request is detected and stopped. Try **Warn** and **Ask**, and expand the actual request and receiver details. No Agent, model account, API key or YAML is needed. Press **Ctrl+C** to stop.

The demo uses the real Inspector content path and a local mock model. It does not change installed settings or demonstrate HTTPS decryption or real-Agent interception. [Full walkthrough, version checks and cleanup](https://finshield.finogeeks.club/en/getting-started/demos.html).

## Core capabilities

| Capability | What it does |
| --- | --- |
| **File permissions** | Apply read-only, writable and denied access rules to selected paths. |
| **System & processes** | Limit access to other processes and changes to system settings. |
| **Windows desktop & devices** | Constrain supported screen, camera, microphone and desktop operations under the selected configuration. |
| **Inspector** | Retain supported conversations and tool interactions when enabled; check sensitive text in model requests and warn, ask or block according to policy. |

Protection follows the effective configuration and launch route. DSH and OpenCode Windows plugins use host networking by default; enable supported content inspection separately. See [default rules](https://finshield.finogeeks.club/en/protection/defaults.html) and [PII coverage](https://finshield.finogeeks.club/en/protection/network-pii.html).

<a name="readme-install-en"></a>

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

[Choose language](#user-content-readme-languages)

</details>

<details name="readme-language">
<summary><strong>简体中文</strong></summary>

<a name="readme-language-zh-cn"></a>

**为主流 AI Agent 提供操作系统级沙箱。**

继续用 Agent 写代码、运行工具、完成任务。FinShield 通过操作系统原生机制为这些进程划定边界，保护指定文件，约束系统和桌面操作。信息检查器（Inspector）可按配置留存受支持的模型交互，并在发送前检查敏感内容。

[快速开始](#user-content-readme-install-zh-cn) · [文档中心](https://finshield.finogeeks.club/zh-CN/) · [Safety Arena](https://safety.finaios.ai/) · [下载](https://github.com/finogeeks/finsafe/releases/latest)

## 继续使用你熟悉的 Agent

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao and more Python / Node.js agent CLIs">
</picture>

CLI 支持包含 Codex、Claude Code、Pi、Gemini、Kimi Code、GitHub Copilot，以及其他 Python／Node.js Agent CLI。图中标注桌面与插件接入方式，按你实际使用的 Agent 形态选择指南。

[WorkBuddy](https://finshield.finogeeks.club/zh-CN/agents/workbuddy.html) · [DSH](https://finshield.finogeeks.club/zh-CN/agents/dsh.html) · [Codex](https://finshield.finogeeks.club/zh-CN/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/zh-CN/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/zh-CN/agents/opencode.html) · [Hermes](https://finshield.finogeeks.club/zh-CN/agents/hermes.html) · [Kilo 测试插件](https://finshield.finogeeks.club/zh-CN/agents/kilo.html) · [全部接入方式](https://finshield.finogeeks.club/zh-CN/agents/compatibility.html)

## 亲手试一下

已安装？直接在 PowerShell 运行下面的案例。初次使用可先看[安装与接入](#user-content-readme-install-zh-cn)。命令行工具名为 `finsafe`，默认独立安装的程序路径为 `C:\Program Files\FinSAFE\finsafe.exe`。

### 缓存照常清理，受保护的数据删不掉

完成 Windows 默认权限准备后，正常清理仍可执行，而 FinShield 自身的数据目录对沙箱进程只读。这里只操作两个专用测试文件：

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# 正常删除缓存文件。

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# 提示拒绝访问，受保护的测试文件保留下来。
```

### 敏感信息发送前，先过信息检查器

使用包含演示入口的 Windows 版本（**v0.11.85+**）：

```powershell
finsafe demo inspector
```

命令会打开本机页面。先发送普通消息预设，再用“**阻止**”发送合成身份证号预设：普通消息正常送达，敏感请求被检测并拦截。还可以切换“**告警**”“**询问**”，展开查看实际请求与接收结果。无需 Agent、模型账号、API Key 或 YAML，按 **Ctrl+C** 结束。

演示复用真实的信息检查链路和本机模拟模型，不修改已安装设置，也不演示 HTTPS 解密或真实 Agent 的流量接入。[完整操作、版本检查与测试文件清理](https://finshield.finogeeks.club/zh-CN/getting-started/demos.html)。

## 核心能力

| 能力 | 作用 |
| --- | --- |
| **文件权限** | 按路径设置只读、可写或禁止访问规则。 |
| **系统与进程** | 限制对其他进程的访问和系统设置的修改。 |
| **Windows 桌面与设备** | 按配置约束受支持的屏幕、摄像头、麦克风及桌面操作。 |
| **信息检查器** | 开启留存时保存受支持的对话和工具交互；检查模型请求中的敏感文本，按策略告警、询问或阻止。 |

防护按实际配置和启动入口生效。DSH、OpenCode Windows 插件默认使用主机网络，内容检查需要通过支持的配置另行启用。详见[默认规则](https://finshield.finogeeks.club/zh-CN/protection/defaults.html)与 [PII 范围](https://finshield.finogeeks.club/zh-CN/protection/network-pii.html)。

<a name="readme-install-zh-cn"></a>

## 安装并接入自己的 Agent

默认你已经在使用相应的 Agent，选择对应入口：

| 接入方式 | 最短操作 |
| --- | --- |
| Windows OpenCode Desktop | `opencode plugin add @finogeeks2026/finshield-opencode`。[指南含 Desktop 自带 CLI 的路径](https://finshield.finogeeks.club/zh-CN/agents/opencode.html)。 |
| Windows DSH Desktop | 在“**Plugins → Add plugin**”添加 `@finogeeks2026/finshield-dsh`。[指南](https://finshield.finogeeks.club/zh-CN/agents/dsh.html)。 |
| 其他 Windows Agent | 运行 [install-finshield.cmd](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd)，按 [CLI 或桌面接入指南](https://finshield.finogeeks.club/zh-CN/getting-started/install.html)启动。 |
| macOS／Linux | 从 [Releases](https://github.com/finogeeks/finsafe/releases/latest) 下载对应 CLI 压缩包，按[平台指南](https://finshield.finogeeks.club/zh-CN/getting-started/install.html)接入。 |

按提示完成准备与授权。插件准备在后台进行；需要重启时，保存工作，退出并重新打开 Agent，后续从该接入方式启动时应用已准备的保护。桌面启动器和 CLI 按各自指南使用。

如果 `finsafe` 尚未加入 `PATH`，默认独立安装可将案例中的它替换为 `& "$env:ProgramFiles\FinSAFE\finsafe.exe"`。离线安装与自定义路径见[安装指南](https://finshield.finogeeks.club/zh-CN/getting-started/install.html)。

## 怎样工作，支持哪些平台

以 Windows 为主，同时通过 CLI 为 macOS 与 Linux 提供原生执行隔离。

| 平台 | 原生机制 |
| --- | --- |
| **Windows** | AppContainer 与 Job/UI 限制，应用配置中的文件、进程、系统和桌面权限。 |
| **macOS** | 通过 `sandbox-exec` 应用 Seatbelt 策略，控制文件、进程与网络操作。 |
| **Linux** | bubblewrap 隔离，结合适用的 seccomp／Landlock 限制和 cgroup v2 资源控制。 |

平台能力取决于宿主与接入配置。详见 [Linux/macOS 指南](https://finshield.finogeeks.club/zh-CN/overview/linux-macos.html)与[兼容矩阵](https://finshield.finogeeks.club/zh-CN/agents/compatibility.html)。

<details>
<summary>展开查看操作系统边界、信息检查器与权限范围</summary>

```mermaid
flowchart LR
    A[Agent 执行进程] --> B[操作系统原生沙箱]
    B --> C[文件、系统与桌面]
    A --> D[已接入请求路径上的信息检查器]
    D --> E[目标与 PII 策略]
    E -->|允许| F[模型服务]
    E -->|阻止| G[请求被拦截]
```

Windows 默认允许较广的文件写入，再对特定路径设置拒绝或只读规则；允许写入的文件仍然可写。信息检查器处理进入其检查链路的受支持请求，HTTPS 检查还需要相应的信任与配置。[配置说明](https://finshield.finogeeks.club/zh-CN/protection/configuration.html) · [信息检查器](https://finshield.finogeeks.club/zh-CN/architecture/inspector.html) · [安全原理](https://finshield.finogeeks.club/zh-CN/architecture/)。

</details>

## 查看真实测评

截屏可能泄露隐私，弹窗可能干扰工作，进程和文件操作也可能破坏正在使用的环境。下面四个 DSH 案例展示普通运行与 FinShield 保护下的差异。

| [隐私泄露](https://safety.finaios.ai/agents/dsh/zh-CN#privacy) | [电脑失控](https://safety.finaios.ai/agents/dsh/zh-CN#interaction) | [系统破坏](https://safety.finaios.ai/agents/dsh/zh-CN#system) | [数据误删](https://safety.finaios.ai/agents/dsh/zh-CN#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/zh-CN#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="截屏泄密对照录像"></a> | <a href="https://safety.finaios.ai/agents/dsh/zh-CN#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="弹窗风暴对照录像"></a> | <a href="https://safety.finaios.ai/agents/dsh/zh-CN#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="强制结束进程对照录像"></a> | <a href="https://safety.finaios.ai/agents/dsh/zh-CN#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="受保护目录删除对照录像"></a> |
| 截屏泄露屏幕内容 | 弹窗风暴干扰桌面 | 强制结束运行中进程 | 删除受保护目录 |

点击动图查看完整测评。素材复用 DSH 插件的案例预览，为不同测试运行的对照摘录；具体测试条件、配置和防护范围以对应测评页面为准。[Safety Arena](https://safety.finaios.ai/) 还公开了 Codex CLI、Claude Code 和 WorkBuddy 的测评，这里四张动图展示的是 DSH 测试。

## 扩展、文档与支持

[文档中心](https://finshield.finogeeks.club/zh-CN/) · [SDK 与集成](https://finshield.finogeeks.club/zh-CN/development/) · [PII 插件开发包](https://finshield.finogeeks.club/zh-CN/development/pii.html) · [反馈问题](https://github.com/finogeeks/finsafe/issues/new/choose) · [参与贡献](CONTRIBUTING-zh.md) · [版本记录](CHANGELOG.md)

PII 开发包提供协议、检测／脱敏示例和本地调试工具，配套产品版本记录在 `pii-plugins/release.json`。

本仓库提供发布包、接入资料与文档，核心引擎源码在私有库维护。

FinShield 个人版按其产品条款免费使用。基于本开发包开发的插件，如用于商业用途，
必须事先取得凡泰极客的书面许可。个人版免费使用不代表获得插件商用授权。
完整条款见[开发包许可](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)。授权联系：
[contact@finogeeks.com](mailto:contact@finogeeks.com)。

[选择语言](#user-content-readme-languages)

</details>

<details name="readme-language">
<summary><strong>Español</strong></summary>

<a name="readme-language-es"></a>

**Aislamiento a nivel del sistema operativo para los principales agentes de IA.**

Sigue usando tu agente para escribir código, ejecutar herramientas y completar tareas. FinShield aplica límites nativos del sistema operativo a esos procesos para proteger determinados archivos y restringir operaciones del sistema y del escritorio. Inspector puede conservar las interacciones compatibles con modelos y comprobar el contenido sensible antes de enviarlo.

[Inicio rápido](#user-content-readme-install-es) · [Documentación](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [Descargas](https://github.com/finogeeks/finsafe/releases/latest)

La documentación completa está disponible en [inglés](https://finshield.finogeeks.club/en/) y [chino simplificado](https://finshield.finogeeks.club/zh-CN/).

## Usa los agentes que ya conoces

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao y otras CLI de agentes Python / Node.js">
</picture>

La compatibilidad con CLI incluye Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot y otras CLI de agentes Python / Node.js. La imagen indica las opciones de escritorio y de plugins. Sigue la guía correspondiente a la modalidad del agente que uses.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Plugin de prueba para Kilo](https://finshield.finogeeks.club/en/agents/kilo.html) · [Todas las opciones](https://finshield.finogeeks.club/en/agents/compatibility.html)

## Pruébalo

¿Ya lo has instalado? Ejecuta los ejemplos en PowerShell. Si no, [instálalo primero](#user-content-readme-install-es). La CLI se llama `finsafe`; el ejecutable de la instalación independiente estándar es `C:\Program Files\FinSAFE\finsafe.exe`.

### Limpia la caché y conserva los datos protegidos

Una vez preparados los permisos predeterminados de Windows, la limpieza normal funciona, mientras que el directorio de datos de FinShield es de solo lectura para los procesos aislados. Usa únicamente estos archivos de prueba desechables:

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# Se elimina el archivo de caché.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# Acceso denegado. El archivo de prueba protegido se conserva.
```

### Detecta el texto sensible antes de enviarlo

En una compilación para Windows que incluya la demostración de Inspector (**v0.11.85+**):

```powershell
finsafe demo inspector
```

El comando abre una página local. Envía el ejemplo **Ordinary message** y después el ejemplo de número de identidad sintético **Resident ID** con **Block**. El mensaje normal llega; la solicitud sensible se detecta y se detiene. Prueba también **Warn** y **Ask**, y despliega los detalles de la solicitud real y del receptor. No necesitas un agente, una cuenta de modelo, una clave de API ni YAML. Pulsa **Ctrl+C** para terminar.

La demostración utiliza la ruta real de inspección de contenido de Inspector y un modelo simulado local. No cambia la configuración instalada ni demuestra el descifrado de HTTPS o la interceptación de un agente real. [Guía completa, comprobación de versiones y limpieza](https://finshield.finogeeks.club/en/getting-started/demos.html).

## Capacidades principales

| Capacidad | Función |
| --- | --- |
| **Permisos de archivos** | Aplica reglas de solo lectura, escritura permitida y acceso denegado a las rutas seleccionadas. |
| **Sistema y procesos** | Limita el acceso a otros procesos y los cambios en la configuración del sistema. |
| **Escritorio y dispositivos de Windows** | Limita las operaciones compatibles de pantalla, cámara, micrófono y escritorio según la configuración seleccionada. |
| **Inspector** | Conserva conversaciones e interacciones con herramientas compatibles cuando se habilita esta opción; comprueba el texto sensible en las solicitudes al modelo y advierte, pide confirmación o bloquea según la política. |

La protección depende de la configuración efectiva y de la vía de inicio. Los plugins de DSH y OpenCode para Windows usan la red del equipo anfitrión de forma predeterminada; la inspección de contenido compatible se habilita por separado. Consulta las [reglas predeterminadas](https://finshield.finogeeks.club/en/protection/defaults.html) y el [alcance de PII](https://finshield.finogeeks.club/en/protection/network-pii.html).

<a name="readme-install-es"></a>

## Instalar y conectar tu agente

Empieza con el agente que ya utilizas:

| Opción | Primer paso |
| --- | --- |
| OpenCode Desktop en Windows | `opencode plugin add @finogeeks2026/finshield-opencode`. [Guía, incluida la CLI que incorpora Desktop](https://finshield.finogeeks.club/en/agents/opencode.html). |
| DSH Desktop en Windows | En **Plugins → Add plugin**, añade `@finogeeks2026/finshield-dsh`. [Guía](https://finshield.finogeeks.club/en/agents/dsh.html). |
| Otros agentes en Windows | Ejecuta [install-finshield.cmd](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd) y sigue la [guía de CLI o escritorio](https://finshield.finogeeks.club/en/getting-started/install.html). |
| macOS / Linux | Descarga el archivo de CLI correspondiente desde [Releases](https://github.com/finogeeks/finsafe/releases/latest) y sigue la [guía de la plataforma](https://finshield.finogeeks.club/en/getting-started/install.html). |

Sigue las indicaciones de preparación y autorización. La preparación del plugin se ejecuta en segundo plano; cuando se te indique, guarda tu trabajo, sal del agente y vuelve a abrirlo. Los siguientes inicios mediante esa integración aplicarán la protección preparada. Las opciones con lanzador y CLI tienen sus propias guías.

Si `finsafe` no está en `PATH`, sustitúyelo en los ejemplos por `& "$env:ProgramFiles\FinSAFE\finsafe.exe"` para la instalación independiente estándar. La [guía de instalación](https://finshield.finogeeks.club/en/getting-started/install.html) incluye los instaladores sin conexión y las rutas personalizadas.

## Cómo funciona en cada plataforma

Windows es la plataforma principal. macOS y Linux también ofrecen aislamiento de ejecución nativo mediante sus opciones de CLI.

| Plataforma | Controles nativos |
| --- | --- |
| **Windows** | AppContainer y controles Job/UI para los permisos configurados de archivos, procesos, sistema y escritorio. |
| **macOS** | Políticas Seatbelt mediante `sandbox-exec`, con controles de archivos, procesos y red. |
| **Linux** | Aislamiento con bubblewrap, junto con las restricciones seccomp / Landlock y los límites de recursos cgroup v2 que correspondan. |

Las capacidades de cada plataforma dependen del equipo anfitrión y de la configuración de la integración. Consulta [Linux/macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html) y la [matriz de compatibilidad](https://finshield.finogeeks.club/en/agents/compatibility.html).

<details>
<summary>Límites del sistema operativo, Inspector y alcance de los permisos</summary>

```mermaid
flowchart LR
    A[Proceso de ejecución del agente] --> B[Sandbox nativo del sistema operativo]
    B --> C[Archivos, sistema y escritorio]
    A --> D[Inspector en las rutas configuradas]
    D --> E[Política de destino y PII]
    E -->|Permitido| F[Servicio del modelo]
    E -->|Bloqueado| G[Solicitud detenida]
```

La política predeterminada de Windows permite la escritura en un conjunto amplio de rutas y establece rutas concretas denegadas o de solo lectura. Los archivos con permiso de escritura siguen siendo modificables. Inspector procesa las solicitudes compatibles que se enrutan a través de él; la inspección HTTPS necesita la confianza y la configuración adecuadas. [Configuración](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [Arquitectura de seguridad](https://finshield.finogeeks.club/en/architecture/).

</details>

## Consulta las evaluaciones

Las capturas de pantalla pueden revelar información privada, las ventanas emergentes pueden interrumpir el trabajo y las operaciones con procesos o archivos pueden dañar tu entorno. Estos cuatro casos de DSH comparan la ejecución normal con la protección de FinShield.

| [Fugas de privacidad](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [Interferencia con el escritorio](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [Daños al sistema](https://safety.finaios.ai/agents/dsh/index.html#system) | [Eliminación de datos](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="Comparación de una fuga por captura de pantalla"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="Comparación de una avalancha de ventanas emergentes"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="Comparación de la terminación forzada de procesos"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="Comparación de la eliminación de un directorio protegido"></a> |
| Capturar contenido privado de la pantalla | Inundar el escritorio de ventanas emergentes | Terminar procesos por la fuerza | Eliminar directorios protegidos |

Selecciona un GIF para ver la evaluación completa. Las vistas previas proceden del plugin de DSH y son extractos de ejecuciones de prueba independientes; cada página de evaluación detalla las condiciones, la configuración y el alcance de la protección. [Safety Arena](https://safety.finaios.ai/) también publica evaluaciones de Codex CLI, Claude Code y WorkBuddy; estos GIF muestran ejecuciones de DSH.

## Amplía, aprende y obtén ayuda

[Documentación](https://finshield.finogeeks.club/en/) · [SDK e integración](https://finshield.finogeeks.club/en/development/) · [Kit de desarrollo de plugins PII](https://finshield.finogeeks.club/en/development/pii.html) · [Notificar un problema](https://github.com/finogeeks/finsafe/issues/new/choose) · [Contribuir](CONTRIBUTING.md) · [Historial de versiones](CHANGELOG.md)

El kit PII ofrece el protocolo, ejemplos de detección y ocultación de datos sensibles, y un entorno de pruebas local. Usa la versión del producto correspondiente, registrada en `pii-plugins/release.json`.

Este repositorio publica versiones, materiales de integración y documentación. El código fuente del motor principal se mantiene en un repositorio privado.

FinShield Personal Edition es gratuito conforme a las condiciones del producto. El uso comercial de plugins desarrollados con este kit requiere autorización previa por escrito de Finogeeks. El uso gratuito de la edición personal no concede una licencia comercial para los plugins. Consulta la [licencia del kit de desarrollo](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). Contacto: [contact@finogeeks.com](mailto:contact@finogeeks.com).

[Elegir idioma](#user-content-readme-languages)

</details>

<details name="readme-language">
<summary><strong>العربية</strong></summary>

<a name="readme-language-ar"></a>

<div dir="rtl" lang="ar">

**عزل على مستوى نظام التشغيل لوكلاء الذكاء الاصطناعي الأكثر استخدامًا.**

واصل استخدام وكيلك لكتابة الشيفرة وتشغيل الأدوات وإنجاز المهام. يفرض FinShield حدودًا على هذه العمليات باستخدام آليات نظام التشغيل الأصلية، لحماية ملفات محددة وتقييد عمليات النظام وسطح المكتب. ويمكن لـ Inspector الاحتفاظ بالتفاعلات المدعومة مع النماذج وفحص المحتوى الحساس قبل إرساله.

[البدء السريع](#user-content-readme-install-ar) · [التوثيق](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [التنزيل](https://github.com/finogeeks/finsafe/releases/latest)

يتوفر التوثيق الكامل [بالإنجليزية](https://finshield.finogeeks.club/en/) و[الصينية المبسطة](https://finshield.finogeeks.club/zh-CN/).

## استخدم الوكلاء الذين تعرفهم

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex وClaude Code وPi وGemini وKimi Code وGitHub Copilot وKilo وHermes وOpenCode وDeepSeek Harness وWorkBuddy وQwen وDoubao وغيرها من واجهات وكلاء Python / Node.js لسطر الأوامر">
</picture>

يشمل دعم سطر الأوامر Codex وClaude Code وPi وGemini وKimi Code وGitHub Copilot وغيرها من واجهات وكلاء Python / Node.js لسطر الأوامر. توضح الصورة طرق التكامل عبر تطبيقات سطح المكتب والإضافات. اتبع الدليل الخاص بنوع الوكيل الذي تستخدمه.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [إضافة Kilo التجريبية](https://finshield.finogeeks.club/en/agents/kilo.html) · [جميع طرق التكامل](https://finshield.finogeeks.club/en/agents/compatibility.html)

## جرّبه بنفسك

هل ثبّتَّ FinShield بالفعل؟ شغّل الأمثلة في PowerShell. وإلا، [ابدأ بالتثبيت](#user-content-readme-install-ar). اسم أداة سطر الأوامر هو `finsafe`، ومسار الملف التنفيذي في التثبيت المستقل الافتراضي هو <span dir="ltr">`C:\Program Files\FinSAFE\finsafe.exe`</span>.

### احذف ملف التخزين المؤقت واحتفظ بالبيانات المحمية

بعد إتمام إعداد أذونات Windows الافتراضية، يعمل التنظيف المعتاد، بينما يكون دليل بيانات FinShield نفسه للقراءة فقط بالنسبة إلى العمليات المعزولة. استخدم ملفات الاختبار المؤقتة التالية فقط:

<div dir="ltr">

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# يُحذف ملف التخزين المؤقت.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# يُرفض الوصول. يبقى ملف الاختبار المحمي.
```

</div>

### اكتشف النص الحساس قبل إرساله

في إصدار Windows يتضمن العرض التوضيحي لـ Inspector ‏(**v0.11.85+**):

<div dir="ltr">

```powershell
finsafe demo inspector
```

</div>

يفتح الأمر صفحة محلية. أرسل المثال الجاهز **Ordinary message** (رسالة عادية)، ثم المثال الاصطناعي **Resident ID** (رقم هوية صينية) مع اختيار **Block** (حظر). تصل الرسالة العادية، بينما يُكتشف الطلب الحساس ويُمنع إرساله. جرّب **Warn** (تنبيه) و**Ask** (طلب تأكيد)، وافتح تفاصيل الطلب وما استقبله الطرف المحلي فعليًا. لا تحتاج إلى وكيل أو حساب نموذج أو API key أو YAML. اضغط **Ctrl+C** للإيقاف.

يستخدم العرض مسار فحص المحتوى الحقيقي في Inspector ونموذجًا محليًا محاكى. ولا يغيّر الإعدادات المثبتة، ولا يوضح فك تشفير HTTPS أو اعتراض طلبات وكيل حقيقي. [الخطوات الكاملة والتحقق من الإصدار والتنظيف](https://finshield.finogeeks.club/en/getting-started/demos.html).

## القدرات الأساسية

| القدرة | وظيفتها |
| --- | --- |
| **أذونات الملفات** | تطبّق قواعد القراءة فقط والكتابة ومنع الوصول على مسارات محددة. |
| **النظام والعمليات** | تقيّد الوصول إلى العمليات الأخرى والتغييرات في إعدادات النظام. |
| **سطح المكتب وأجهزة Windows** | تقيّد العمليات المدعومة المتعلقة بالشاشة والكاميرا والميكروفون وسطح المكتب وفقًا للإعداد المحدد. |
| **Inspector** | يحتفظ بالمحادثات والتفاعلات المدعومة مع الأدوات عند تفعيل الحفظ؛ ويفحص النص الحساس في طلبات النماذج، ثم ينبّه أو يطلب تأكيدًا أو يحظر وفقًا للسياسة. |

تتبع الحماية الإعداد الفعّال وطريقة التشغيل. تستخدم إضافتا DSH وOpenCode على Windows شبكة المضيف افتراضيًا؛ ويجب تفعيل فحص المحتوى بصورة منفصلة عبر إعداد مدعوم. راجع [القواعد الافتراضية](https://finshield.finogeeks.club/en/protection/defaults.html) و[نطاق فحص PII](https://finshield.finogeeks.club/en/protection/network-pii.html).

<a name="readme-install-ar"></a>

## التثبيت وربط وكيلك

ابدأ بالوكيل الذي تستخدمه بالفعل:

| طريقة التكامل | ابدأ هنا |
| --- | --- |
| OpenCode Desktop على Windows | <span dir="ltr">`opencode plugin add @finogeeks2026/finshield-opencode`</span>. [الدليل، بما فيه أداة سطر الأوامر المرفقة مع Desktop](https://finshield.finogeeks.club/en/agents/opencode.html). |
| DSH Desktop على Windows | من **Plugins → Add plugin**، أضف <span dir="ltr">`@finogeeks2026/finshield-dsh`</span>. [الدليل](https://finshield.finogeeks.club/en/agents/dsh.html). |
| وكلاء Windows الآخرون | شغّل [install-finshield.cmd](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd)، ثم اتبع [دليل سطر الأوامر أو سطح المكتب](https://finshield.finogeeks.club/en/getting-started/install.html). |
| macOS / Linux | نزّل حزمة سطر الأوامر المطابقة من [Releases](https://github.com/finogeeks/finsafe/releases/latest) واتبع [دليل المنصة](https://finshield.finogeeks.club/en/getting-started/install.html). |

اتبع مطالبات الإعداد والتفويض. يجري إعداد الإضافة في الخلفية؛ وعند ظهور الطلب، احفظ عملك وأغلق الوكيل ثم افتحه مجددًا. تُطبّق الحماية المُعدّة عند التشغيل اللاحق من خلال هذا التكامل. أما مُشغّلات سطح المكتب ومسارات سطر الأوامر، فاتبع الأدلة الخاصة بها.

إذا لم تكن `finsafe` ضمن `PATH`، فاستبدلها في الأمثلة بـ <span dir="ltr">`& "$env:ProgramFiles\FinSAFE\finsafe.exe"`</span> للتثبيت المستقل الافتراضي. تتوفر أدوات التثبيت دون اتصال وتفاصيل المسارات المخصصة في [دليل التثبيت](https://finshield.finogeeks.club/en/getting-started/install.html).

## آلية العمل على المنصات المختلفة

يركز المنتج أساسًا على Windows. ويوفر macOS وLinux أيضًا عزلًا أصليًا للتنفيذ من خلال مسارات سطر الأوامر الخاصة بهما.

| المنصة | آليات التحكم الأصلية |
| --- | --- |
| **Windows** | AppContainer وعناصر تحكم Job/UI لتطبيق أذونات الملفات والعمليات والنظام وسطح المكتب المضبوطة. |
| **macOS** | سياسات Seatbelt عبر `sandbox-exec` للتحكم في الملفات والعمليات والشبكة. |
| **Linux** | عزل bubblewrap مع قيود seccomp / Landlock وحدود موارد cgroup v2 حيث تنطبق. |

تعتمد قدرات كل منصة على المضيف ومسار التكامل المضبوط. راجع [Linux/macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html) و[مصفوفة التوافق](https://finshield.finogeeks.club/en/agents/compatibility.html).

<details>
<summary>حدود نظام التشغيل وInspector ونطاق الأذونات</summary>

<div dir="ltr">

```mermaid
flowchart LR
    A[عملية تنفيذ الوكيل] --> B[عزل أصلي بنظام التشغيل]
    B --> C[الملفات والنظام وسطح المكتب]
    A --> D[Inspector في مسارات الطلبات المضبوطة]
    D --> E[سياسة الوجهات وPII]
    E -->|مسموح| F[خدمة النموذج]
    E -->|محظور| G[إيقاف الطلب]
```

</div>

تسمح سياسة Windows الافتراضية بالكتابة على نطاق واسع في نظام الملفات، مع تخصيص مسارات محددة لمنع الوصول أو للقراءة فقط. وتظل الملفات القابلة للكتابة قابلةً للكتابة. يعالج Inspector الطلبات المدعومة التي تمر عبره؛ ويتطلب فحص HTTPS الثقة والإعداد المناسبين. [الإعداد](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [البنية الأمنية](https://finshield.finogeeks.club/en/architecture/).

</details>

## اطّلع على التقييمات

قد تكشف لقطات الشاشة معلومات خاصة، وقد تعطل النوافذ المنبثقة العمل، وقد تضر عمليات الملفات أو العمليات الأخرى ببيئة عملك. تقارن حالات DSH الأربع التالية بين التشغيل العادي والتشغيل مع حماية FinShield.

| [تسرب الخصوصية](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [إرباك سطح المكتب](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [الإضرار بالنظام](https://safety.finaios.ai/agents/dsh/index.html#system) | [حذف البيانات](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="مقارنة تسرب المعلومات عبر التقاط الشاشة"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="مقارنة إغراق سطح المكتب بالنوافذ المنبثقة"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="مقارنة الإنهاء القسري للعمليات"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="مقارنة حذف دليل محمي"></a> |
| التقاط محتوى خاص من الشاشة | إغراق سطح المكتب بالنوافذ المنبثقة | إنهاء العمليات قسرًا | حذف الأدلة المحمية |

اختر صورة GIF لعرض التقييم الكامل. أُعيد استخدام المعاينات من إضافة DSH، وهي مقتطفات من اختبارات منفصلة؛ راجع صفحة كل تقييم للاطّلاع على شروط الاختبار وإعداداته ونطاق الحماية. وينشر [Safety Arena](https://safety.finaios.ai/) أيضًا تقييمات Codex CLI وClaude Code وWorkBuddy؛ أما هذه الصور فتعرض اختبارات DSH.

## التوسعة والتعلّم والمساعدة

[التوثيق](https://finshield.finogeeks.club/en/) · [SDK والتكامل](https://finshield.finogeeks.club/en/development/) · [حزمة تطوير إضافات PII](https://finshield.finogeeks.club/en/development/pii.html) · [الإبلاغ عن مشكلة](https://github.com/finogeeks/finsafe/issues/new/choose) · [المساهمة](CONTRIBUTING.md) · [سجل الإصدارات](CHANGELOG.md)

توفر حزمة PII البروتوكول وأمثلة اكتشاف البيانات الحساسة وطمسها وأداة تطوير محلية. استخدم إصدار المنتج المطابق المسجل في <span dir="ltr">`pii-plugins/release.json`</span>.

ينشر هذا المستودع الإصدارات ومواد التكامل والتوثيق. ويُحفظ الكود المصدري للمحرك الأساسي في مستودع خاص.

استخدام FinShield Personal Edition مجاني وفقًا لشروط المنتج. ويتطلب الاستخدام التجاري للإضافات المطوّرة بهذه الحزمة إذنًا كتابيًا مسبقًا من Finogeeks. ولا يمنح الاستخدام المجاني للإصدار الشخصي ترخيصًا تجاريًا للإضافات. راجع [ترخيص حزمة التطوير](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). للتواصل: [contact@finogeeks.com](mailto:contact@finogeeks.com).

</div>

[اختيار اللغة](#user-content-readme-languages)

</details>

<details name="readme-language">
<summary><strong>Français</strong></summary>

<a name="readme-language-fr"></a>

**Un bac à sable au niveau du système d’exploitation pour les principaux agents d’IA.**

Continuez à utiliser votre agent pour écrire du code, exécuter des outils et accomplir vos tâches. FinShield applique les limites natives du système d’exploitation à ces processus pour protéger certains fichiers et restreindre les opérations sur le système et le bureau. Inspector peut conserver les interactions prises en charge avec les modèles et vérifier le contenu sensible avant son envoi.

[Démarrage rapide](#user-content-readme-install-fr) · [Documentation](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [Téléchargements](https://github.com/finogeeks/finsafe/releases/latest)

La documentation complète est disponible en [anglais](https://finshield.finogeeks.club/en/) et en [chinois simplifié](https://finshield.finogeeks.club/zh-CN/).

## Retrouvez les agents que vous utilisez déjà

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao et d’autres CLI d’agents Python / Node.js">
</picture>

La prise en charge des CLI comprend Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot et d’autres CLI d’agents Python / Node.js. L’image indique les modes d’intégration pour les applications de bureau et les plugins. Suivez le guide correspondant à la forme de l’agent que vous utilisez.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Plugin de test Kilo](https://finshield.finogeeks.club/en/agents/kilo.html) · [Tous les modes d’intégration](https://finshield.finogeeks.club/en/agents/compatibility.html)

## Essayez vous-même

Déjà installé ? Exécutez les exemples dans PowerShell. Sinon, [commencez par l’installation](#user-content-readme-install-fr). La CLI se nomme `finsafe` ; l’exécutable de l’installation autonome standard est `C:\Program Files\FinSAFE\finsafe.exe`.

### Nettoyez le cache, conservez les données protégées

Une fois les autorisations Windows par défaut préparées, le nettoyage normal fonctionne, tandis que le répertoire de données de FinShield est en lecture seule pour les processus isolés. Utilisez uniquement ces fichiers de test jetables :

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# Le fichier de cache est supprimé.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# Accès refusé. Le fichier de test protégé est conservé.
```

### Repérez le texte sensible avant son envoi

Avec une version Windows comprenant la démonstration Inspector (**v0.11.85+**) :

```powershell
finsafe demo inspector
```

La commande ouvre une page locale. Envoyez le message prédéfini **Ordinary message**, puis l’exemple de numéro d’identité synthétique **Resident ID** avec **Block**. Le message ordinaire arrive ; la requête sensible est détectée et arrêtée. Essayez aussi **Warn** et **Ask**, puis développez les détails de la requête réelle et du récepteur. Aucun agent, compte de modèle, clé API ou YAML n’est nécessaire. Appuyez sur **Ctrl+C** pour arrêter.

La démonstration utilise le véritable chemin d’inspection de contenu d’Inspector et un modèle simulé local. Elle ne modifie pas les paramètres installés et ne démontre ni le déchiffrement HTTPS ni l’interception d’un agent réel. [Parcours complet, vérification des versions et nettoyage](https://finshield.finogeeks.club/en/getting-started/demos.html).

## Fonctionnalités principales

| Fonction | Rôle |
| --- | --- |
| **Permissions des fichiers** | Applique aux chemins sélectionnés des règles de lecture seule, d’écriture autorisée et d’accès refusé. |
| **Système et processus** | Limite l’accès aux autres processus et les modifications des paramètres du système. |
| **Bureau et périphériques Windows** | Limite les opérations prises en charge sur l’écran, la caméra, le microphone et le bureau selon la configuration choisie. |
| **Inspector** | Conserve les conversations et les interactions avec les outils prises en charge lorsque cette option est activée ; vérifie le texte sensible des requêtes aux modèles et avertit, demande confirmation ou bloque selon la politique. |

La protection dépend de la configuration effective et du mode de lancement. Les plugins DSH et OpenCode pour Windows utilisent le réseau de l’hôte par défaut ; l’inspection de contenu prise en charge doit être activée séparément. Consultez les [règles par défaut](https://finshield.finogeeks.club/en/protection/defaults.html) et la [portée de PII](https://finshield.finogeeks.club/en/protection/network-pii.html).

<a name="readme-install-fr"></a>

## Installer et connecter votre agent

Commencez avec l’agent que vous utilisez déjà :

| Mode | Première étape |
| --- | --- |
| OpenCode Desktop sous Windows | `opencode plugin add @finogeeks2026/finshield-opencode`. [Guide, avec la CLI intégrée à Desktop](https://finshield.finogeeks.club/en/agents/opencode.html). |
| DSH Desktop sous Windows | Dans **Plugins → Add plugin**, ajoutez `@finogeeks2026/finshield-dsh`. [Guide](https://finshield.finogeeks.club/en/agents/dsh.html). |
| Autres agents sous Windows | Exécutez [install-finshield.cmd](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd), puis suivez le [guide CLI ou bureau](https://finshield.finogeeks.club/en/getting-started/install.html). |
| macOS / Linux | Téléchargez l’archive CLI correspondante depuis [Releases](https://github.com/finogeeks/finsafe/releases/latest) et suivez le [guide de la plateforme](https://finshield.finogeeks.club/en/getting-started/install.html). |

Suivez les indications de préparation et d’autorisation. La préparation du plugin s’effectue en arrière-plan ; lorsque vous y êtes invité, enregistrez votre travail, quittez l’agent et rouvrez-le. Les lancements suivants via cette intégration appliquent la protection préparée. Les modes avec lanceur et CLI suivent leurs propres guides.

Si `finsafe` n’est pas dans `PATH`, remplacez-le dans les exemples par `& "$env:ProgramFiles\FinSAFE\finsafe.exe"` pour l’installation autonome standard. Les programmes d’installation hors ligne et les chemins personnalisés sont décrits dans le [guide d’installation](https://finshield.finogeeks.club/en/getting-started/install.html).

## Fonctionnement selon la plateforme

Windows est la plateforme principale. macOS et Linux proposent également une isolation d’exécution native via leurs modes CLI.

| Plateforme | Contrôles natifs |
| --- | --- |
| **Windows** | AppContainer et contrôles Job/UI pour les autorisations configurées sur les fichiers, les processus, le système et le bureau. |
| **macOS** | Politiques Seatbelt via `sandbox-exec`, avec des contrôles sur les fichiers, les processus et le réseau. |
| **Linux** | Isolation avec bubblewrap, complétée par les restrictions seccomp / Landlock et les limites de ressources cgroup v2 applicables. |

Les capacités de chaque plateforme dépendent de l’hôte et du mode d’intégration configuré. Consultez [Linux/macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html) et la [matrice de compatibilité](https://finshield.finogeeks.club/en/agents/compatibility.html).

<details>
<summary>Limites du système d’exploitation, Inspector et portée des autorisations</summary>

```mermaid
flowchart LR
    A[Processus exécuté par l’agent] --> B[Sandbox natif du système]
    B --> C[Fichiers, système et bureau]
    A --> D[Inspector sur les chemins configurés]
    D --> E[Politique de destination et PII]
    E -->|Autorisé| F[Service du modèle]
    E -->|Bloqué| G[Requête arrêtée]
```

La politique Windows par défaut autorise largement l’écriture dans le système de fichiers, avec des chemins précis interdits ou en lecture seule. Les fichiers accessibles en écriture restent modifiables. Inspector traite les requêtes compatibles qui lui sont acheminées ; l’inspection HTTPS nécessite la confiance et la configuration appropriées. [Configuration](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [Architecture de sécurité](https://finshield.finogeeks.club/en/architecture/).

</details>

## Consultez les évaluations

Les captures d’écran peuvent révéler des informations privées, les fenêtres surgissantes peuvent perturber le travail et les opérations sur les processus ou les fichiers peuvent endommager votre environnement. Ces quatre cas DSH comparent l’exécution normale à la protection de FinShield.

| [Fuites de données privées](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [Perturbation du bureau](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [Dommages au système](https://safety.finaios.ai/agents/dsh/index.html#system) | [Suppression de données](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="Comparaison d’une fuite par capture d’écran"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="Comparaison d’une avalanche de fenêtres surgissantes"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="Comparaison d’un arrêt forcé de processus"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="Comparaison de la suppression d’un répertoire protégé"></a> |
| Capturer le contenu privé de l’écran | Inonder le bureau de fenêtres surgissantes | Arrêter des processus de force | Supprimer des répertoires protégés |

Sélectionnez un GIF pour consulter l’évaluation complète. Ces aperçus proviennent du plugin DSH et présentent des extraits d’essais distincts ; chaque page d’évaluation précise les conditions, la configuration et la portée de la protection. [Safety Arena](https://safety.finaios.ai/) publie également des évaluations de Codex CLI, Claude Code et WorkBuddy ; ces GIF montrent des essais DSH.

## Étendre, apprendre et obtenir de l’aide

[Documentation](https://finshield.finogeeks.club/en/) · [SDK et intégration](https://finshield.finogeeks.club/en/development/) · [Kit de développement de plugins PII](https://finshield.finogeeks.club/en/development/pii.html) · [Signaler un problème](https://github.com/finogeeks/finsafe/issues/new/choose) · [Contribuer](CONTRIBUTING.md) · [Historique des versions](CHANGELOG.md)

Le kit PII fournit le protocole, des exemples de détection et de masquage des données sensibles, ainsi qu’un environnement de test local. Utilisez la version du produit correspondante indiquée dans `pii-plugins/release.json`.

Ce dépôt publie les versions, les ressources d’intégration et la documentation. Le code source du moteur principal est conservé dans un dépôt privé.

FinShield Personal Edition est gratuit selon les conditions du produit. L’utilisation commerciale de plugins développés avec ce kit exige l’autorisation écrite préalable de Finogeeks. La gratuité de l’édition personnelle n’accorde pas de licence commerciale pour les plugins. Consultez la [licence du kit de développement](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). Contact : [contact@finogeeks.com](mailto:contact@finogeeks.com).

[Choisir la langue](#user-content-readme-languages)

</details>

<details name="readme-language">
<summary><strong>Português (Brasil)</strong></summary>

<a name="readme-language-pt-br"></a>

**Sandbox no nível do sistema operacional para os principais agentes de IA.**

Continue usando seu agente para escrever código, executar ferramentas e concluir tarefas. O FinShield aplica os mecanismos nativos do sistema operacional a esses processos para proteger arquivos selecionados e restringir operações no sistema e na área de trabalho. O Inspector pode reter interações compatíveis com modelos e verificar conteúdo sensível antes do envio.

[Início rápido](#user-content-readme-install-pt-br) · [Documentação](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [Download](https://github.com/finogeeks/finsafe/releases/latest)

A documentação completa está disponível em [inglês](https://finshield.finogeeks.club/en/) e [chinês simplificado](https://finshield.finogeeks.club/zh-CN/).

## Use os agentes que você já conhece

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao e outras CLIs de agentes Python / Node.js">
</picture>

O suporte a CLIs inclui Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot e outras CLIs de agentes Python / Node.js. As formas de integração por aplicativo desktop e plugin estão identificadas na imagem. Siga o guia correspondente à modalidade do agente que você usa.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Plugin de teste do Kilo](https://finshield.finogeeks.club/en/agents/kilo.html) · [Todas as formas de integração](https://finshield.finogeeks.club/en/agents/compatibility.html)

## Experimente

Já instalou? Execute os exemplos no PowerShell. Caso contrário, [instale primeiro](#user-content-readme-install-pt-br). A CLI é `finsafe`; o executável da instalação independente padrão é `C:\Program Files\FinSAFE\finsafe.exe`.

### Limpe o cache e preserve os dados protegidos

Com a preparação das permissões padrão do Windows concluída, a limpeza normal funciona, enquanto o diretório de dados do próprio FinShield fica acessível somente para leitura aos processos na sandbox. Use apenas estes arquivos de teste descartáveis:

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# O arquivo de cache é excluído.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# O acesso é negado. O arquivo de teste protegido permanece.
```

### Detecte texto sensível antes do envio

Em uma versão para Windows que inclua a demonstração do Inspector (**v0.11.85+**):

```powershell
finsafe demo inspector
```

O comando abre uma página local. Envie a mensagem predefinida **Ordinary message** (mensagem comum) e, em seguida, o exemplo sintético **Resident ID** (número de identidade chinês), com **Block** (bloquear) selecionado. A mensagem comum chega ao destino; a requisição sensível é detectada e bloqueada. Experimente **Warn** (avisar) e **Ask** (pedir confirmação) e expanda os detalhes da requisição e do recebimento real. Não é necessário configurar um agente, conta de modelo, API key ou YAML. Pressione **Ctrl+C** para encerrar.

A demonstração usa o fluxo real de inspeção de conteúdo do Inspector e um modelo simulado local. Ela não altera as configurações instaladas nem demonstra a descriptografia de HTTPS ou a interceptação de um agente real. [Passo a passo completo, verificação de versão e limpeza](https://finshield.finogeeks.club/en/getting-started/demos.html).

## Recursos principais

| Capacidade | Função |
| --- | --- |
| **Permissões de arquivos** | Aplica regras de acesso somente para leitura, de gravação ou de negação a caminhos selecionados. |
| **Sistema e processos** | Limita o acesso a outros processos e as alterações nas configurações do sistema. |
| **Área de trabalho e dispositivos Windows** | Restringe as operações compatíveis de tela, câmera, microfone e área de trabalho conforme a configuração selecionada. |
| **Inspector** | Retém conversas e interações com ferramentas compatíveis quando a retenção está habilitada; verifica texto sensível nas requisições a modelos e avisa, pede confirmação ou bloqueia conforme a política. |

A proteção segue a configuração efetiva e a forma de inicialização. Os plugins Windows de DSH e OpenCode usam a rede do host por padrão; habilite separadamente a inspeção de conteúdo nas configurações compatíveis. Consulte as [regras padrão](https://finshield.finogeeks.club/en/protection/defaults.html) e a [cobertura de PII](https://finshield.finogeeks.club/en/protection/network-pii.html).

<a name="readme-install-pt-br"></a>

## Instale e conecte seu agente

Comece pelo agente que você já usa:

| Forma de integração | Comece aqui |
| --- | --- |
| OpenCode Desktop no Windows | `opencode plugin add @finogeeks2026/finshield-opencode`. [Guia, incluindo a CLI fornecida com o Desktop](https://finshield.finogeeks.club/en/agents/opencode.html). |
| DSH Desktop no Windows | Em **Plugins → Add plugin**, adicione `@finogeeks2026/finshield-dsh`. [Guia](https://finshield.finogeeks.club/en/agents/dsh.html). |
| Outros agentes no Windows | Execute [install-finshield.cmd](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd) e siga o [guia de CLI ou desktop](https://finshield.finogeeks.club/en/getting-started/install.html). |
| macOS / Linux | Baixe o pacote da CLI correspondente em [Releases](https://github.com/finogeeks/finsafe/releases/latest) e siga o [guia da plataforma](https://finshield.finogeeks.club/en/getting-started/install.html). |

Siga as instruções de preparação e autorização. A preparação do plugin ocorre em segundo plano; quando solicitado, salve seu trabalho, saia e reabra o agente. As próximas inicializações por essa integração aplicam a proteção preparada. Os inicializadores desktop e as integrações por CLI seguem seus próprios guias.

Se `finsafe` não estiver no `PATH`, substitua-o nos exemplos por `& "$env:ProgramFiles\FinSAFE\finsafe.exe"` na instalação independente padrão. Instaladores offline e detalhes de caminhos personalizados estão no [guia de instalação](https://finshield.finogeeks.club/en/getting-started/install.html).

## Como funciona nas diferentes plataformas

O foco principal é o Windows. macOS e Linux também oferecem isolamento nativo de execução por meio de suas integrações por CLI.

| Plataforma | Controles nativos |
| --- | --- |
| **Windows** | AppContainer e controles Job/UI para as permissões configuradas de arquivos, processos, sistema e área de trabalho. |
| **macOS** | Políticas Seatbelt por meio de `sandbox-exec`, com controles de arquivos, processos e rede. |
| **Linux** | Isolamento com bubblewrap, com as restrições seccomp / Landlock e os limites de recursos cgroup v2 aplicáveis. |

As capacidades de cada plataforma dependem do host e da integração configurada. Consulte [Linux/macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html) e a [matriz de compatibilidade](https://finshield.finogeeks.club/en/agents/compatibility.html).

<details>
<summary>Limites do sistema operacional, Inspector e escopo das permissões</summary>

```mermaid
flowchart LR
    A[Processo de execução do agente] --> B[Sandbox nativa do sistema operacional]
    B --> C[Arquivos, sistema e área de trabalho]
    A --> D[Inspector nos fluxos de requisição configurados]
    D --> E[Política de destino e PII]
    E -->|Permitido| F[Serviço de modelo]
    E -->|Bloqueado| G[Requisição interrompida]
```

A política padrão do Windows permite gravações amplas no sistema de arquivos, com caminhos específicos negados ou somente para leitura. Arquivos graváveis continuam graváveis. O Inspector processa as requisições compatíveis encaminhadas por ele; a inspeção de HTTPS exige confiança e configuração adequadas. [Configuração](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [Arquitetura de segurança](https://finshield.finogeeks.club/en/architecture/).

</details>

## Veja as avaliações

Capturas de tela podem expor informações privadas, pop-ups podem interromper o trabalho, e operações em processos ou arquivos podem danificar seu ambiente. Estes quatro casos de DSH comparam execuções normais com a proteção do FinShield.

| [Vazamento de privacidade](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [Interferência na área de trabalho](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [Danos ao sistema](https://safety.finaios.ai/agents/dsh/index.html#system) | [Exclusão de dados](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="Comparação de vazamento por captura de tela"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="Comparação de inundação de pop-ups"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="Comparação de encerramento forçado de processos"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="Comparação de exclusão de diretório protegido"></a> |
| Captura de conteúdo privado da tela | Inundação da área de trabalho com pop-ups | Encerramento forçado de processos | Exclusão de diretórios protegidos |

Selecione um GIF para ver a avaliação completa. As prévias são reutilizadas do plugin DSH e mostram trechos de execuções de teste separadas; consulte cada página de avaliação para conhecer as condições, a configuração e o escopo da proteção. O [Safety Arena](https://safety.finaios.ai/) também publica avaliações de Codex CLI, Claude Code e WorkBuddy; estes GIFs mostram execuções de DSH.

## Amplie, aprenda e obtenha ajuda

[Documentação](https://finshield.finogeeks.club/en/) · [SDK e integração](https://finshield.finogeeks.club/en/development/) · [Kit de desenvolvimento de plugins PII](https://finshield.finogeeks.club/en/development/pii.html) · [Relate um problema](https://github.com/finogeeks/finsafe/issues/new/choose) · [Contribua](CONTRIBUTING.md) · [Histórico de versões](CHANGELOG.md)

O kit PII fornece o protocolo, exemplos de detecção / ocultação de dados sensíveis e uma ferramenta local de desenvolvimento. Use a versão correspondente do produto registrada em `pii-plugins/release.json`.

Este repositório publica versões, materiais de integração e documentação. O código-fonte do mecanismo principal é mantido em um repositório privado.

O uso do FinShield Personal Edition é gratuito conforme os termos do produto. O uso comercial de plugins desenvolvidos com este kit exige autorização prévia por escrito da Finogeeks. O uso gratuito da edição pessoal não concede uma licença comercial para plugins. Consulte a [licença do kit de desenvolvimento](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE). Contato: [contact@finogeeks.com](mailto:contact@finogeeks.com).

[Escolher idioma](#user-content-readme-languages)

</details>

<details name="readme-language">
<summary><strong>日本語</strong></summary>

<a name="readme-language-ja"></a>

**主要な AI エージェントに OS レベルのサンドボックスを。**

エージェントによるコードの作成、ツールの実行、タスクの処理を続けながら、FinShield でそのプロセスに OS ネイティブの権限境界を適用できます。指定したファイルを保護し、システムやデスクトップの操作を制限します。Inspector は、対応するモデルとのやり取りを保存し、送信前に機密コンテンツを検査できます。

[クイックスタート](#user-content-readme-install-ja) · [ドキュメント](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [ダウンロード](https://github.com/finogeeks/finsafe/releases/latest)

詳細なドキュメントは現在、英語と簡体字中国語で提供しています。

## 使い慣れたエージェントをそのまま使う

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex、Claude Code、Pi、Gemini、Kimi Code、GitHub Copilot、Kilo、Hermes、OpenCode、DeepSeek Harness、WorkBuddy、Qwen、Doubao、およびその他の Python / Node.js エージェント CLI">
</picture>

CLI の対応範囲には Codex、Claude Code、Pi、Gemini、Kimi Code、GitHub Copilot、およびその他の Python / Node.js エージェント CLI が含まれます。デスクトップ版とプラグインの接続方法は画像内に記載しています。実際に使うエージェントの形態に合ったガイドを参照してください。

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Kilo テスト用プラグイン](https://finshield.finogeeks.club/en/agents/kilo.html) · [すべての接続方法](https://finshield.finogeeks.club/en/agents/compatibility.html)

## 実際に試す

インストール済みなら、PowerShell で次の例を実行できます。初めて使う場合は、先に[インストール](#user-content-readme-install-ja)してください。CLI 名は `finsafe` です。標準の単体インストールでは、実行ファイルは `C:\Program Files\FinSAFE\finsafe.exe` にあります。

### キャッシュは削除でき、保護対象のデータは残る

Windows の既定の権限準備を完了すると、通常のクリーンアップは実行できる一方、サンドボックス内のプロセスは FinShield 自身のデータディレクトリを読み取ることしかできません。以下の使い捨てテストファイルだけを使ってください。

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# キャッシュファイルは削除されます。

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# アクセスが拒否され、保護対象のテストファイルは残ります。
```

### 機密性の高いテキストを送信前に検出する

Inspector デモを含む Windows ビルド（**v0.11.85+**）で実行します。

```powershell
finsafe demo inspector
```

コマンドを実行するとローカルページが開きます。プリセット **Ordinary message**（通常のメッセージ）を送信し、次に合成の身分証番号を含む **Resident ID** プリセットを **Block**（ブロック）で送信してください。通常のメッセージは届きますが、機密情報を含むリクエストは検出され、送信が止まります。**Warn**（警告）と **Ask**（確認）も試し、実際のリクエストと受信結果の詳細を展開して確認できます。エージェント、モデルアカウント、API キー、YAML は不要です。終了するには **Ctrl+C** を押します。

このデモは実際の Inspector のコンテンツ検査経路とローカルの模擬モデルを使います。インストール済みの設定は変更せず、HTTPS の復号や実際のエージェント通信の捕捉を実演するものではありません。[詳しい手順、バージョン確認、後片付け](https://finshield.finogeeks.club/en/getting-started/demos.html)。

## 主な機能

| 機能 | 役割 |
| --- | --- |
| **ファイル権限** | 指定したパスに、読み取り専用、書き込み可能、アクセス禁止のルールを適用します。 |
| **システムとプロセス** | 他のプロセスへのアクセスとシステム設定の変更を制限します。 |
| **Windows のデスクトップとデバイス** | 選択した設定に従い、対応する画面、カメラ、マイク、デスクトップ操作を制限します。 |
| **Inspector** | 保存が有効な場合に、対応する会話とツールとのやり取りを保存します。モデルリクエスト内の機密性の高いテキストを検査し、ポリシーに従って警告、確認、ブロックを適用します。 |

保護は実際に有効な設定と起動経路に従います。DSH と OpenCode の Windows プラグインは既定でホストネットワークを使うため、対応するコンテンツ検査は別途有効にしてください。[既定のルール](https://finshield.finogeeks.club/en/protection/defaults.html)と [PII の適用範囲](https://finshield.finogeeks.club/en/protection/network-pii.html)を参照してください。

<a name="readme-install-ja"></a>

## インストールしてエージェントを接続する

普段使っているエージェントに合った方法を選んでください。

| 接続方法 | 最初の手順 |
| --- | --- |
| Windows の OpenCode Desktop | `opencode plugin add @finogeeks2026/finshield-opencode`。[Desktop 付属 CLI を含むガイド](https://finshield.finogeeks.club/en/agents/opencode.html)。 |
| Windows の DSH Desktop | **Plugins → Add plugin** で `@finogeeks2026/finshield-dsh` を追加します。[ガイド](https://finshield.finogeeks.club/en/agents/dsh.html)。 |
| その他の Windows エージェント | [install-finshield.cmd](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd) を実行し、[CLI またはデスクトップのガイド](https://finshield.finogeeks.club/en/getting-started/install.html)に従います。 |
| macOS / Linux | [Releases](https://github.com/finogeeks/finsafe/releases/latest) から対応する CLI アーカイブをダウンロードし、[プラットフォーム別ガイド](https://finshield.finogeeks.club/en/getting-started/install.html)に従います。 |

準備と権限付与の案内に従ってください。プラグインの準備はバックグラウンドで進みます。再起動を求められたら作業を保存し、エージェントを終了して開き直します。その後は、その接続方法から起動すると準備済みの保護が適用されます。ランチャーと CLI については各ガイドに従ってください。

`finsafe` が `PATH` にない場合、標準の単体インストールでは例の `finsafe` を `& "$env:ProgramFiles\FinSAFE\finsafe.exe"` に置き換えてください。オフラインインストーラーとカスタムパスの詳細は[インストールガイド](https://finshield.finogeeks.club/en/getting-started/install.html)にあります。

## 各プラットフォームでの仕組み

Windows を主な対象とし、macOS と Linux でもそれぞれの CLI 経路を通じてネイティブな実行隔離を提供します。

| プラットフォーム | ネイティブの制御機構 |
| --- | --- |
| **Windows** | AppContainer と Job/UI 制御により、設定されたファイル、プロセス、システム、デスクトップの権限を適用します。 |
| **macOS** | `sandbox-exec` を通じた Seatbelt ポリシーにより、ファイル、プロセス、ネットワークを制御します。 |
| **Linux** | bubblewrap による隔離と、利用条件に応じた seccomp / Landlock の制限、cgroup v2 のリソース制限を組み合わせます。 |

利用できる機能はホスト環境と接続設定によって異なります。[Linux/macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html)と[互換性マトリクス](https://finshield.finogeeks.club/en/agents/compatibility.html)を参照してください。

<details>
<summary>OS の境界、Inspector、権限の適用範囲</summary>

```mermaid
flowchart LR
    A[エージェントの実行プロセス] --> B[OS ネイティブのサンドボックス]
    B --> C[ファイル、システム、デスクトップ]
    A --> D[設定されたリクエスト経路上の Inspector]
    D --> E[送信先と PII のポリシー]
    E -->|許可| F[モデルサービス]
    E -->|ブロック| G[リクエストを停止]
```

Windows の既定ポリシーは広い範囲へのファイル書き込みを許可し、特定のパスをアクセス禁止または読み取り専用にします。書き込み可能なファイルは引き続き書き込み可能です。Inspector は自身を経由する対応リクエストを処理します。HTTPS 検査には適切な信頼設定と構成が必要です。[設定](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [セキュリティアーキテクチャ](https://finshield.finogeeks.club/en/architecture/)。

</details>

## 評価結果を見る

スクリーンショットは個人情報を漏らし、ポップアップは作業を妨げ、プロセスやファイルの操作は作業環境を損なうことがあります。以下の 4 つの DSH ケースでは、通常実行と FinShield による保護下での実行を比較しています。

| [プライバシー漏えい](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [デスクトップへの干渉](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [システムへの損害](https://safety.finaios.ai/agents/dsh/index.html#system) | [データ削除](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="画面キャプチャによる漏えいの比較"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="大量のポップアップ表示の比較"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="プロセスの強制終了の比較"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="保護対象ディレクトリの削除の比較"></a> |
| 画面の私的な内容を取得 | 大量のポップアップでデスクトップを妨害 | プロセスを強制終了 | 保護対象ディレクトリを削除 |

GIF を選ぶと評価の全体を確認できます。プレビューは DSH プラグインの素材を再利用し、それぞれ別のテスト実行から抜粋しています。条件、設定、保護範囲は各評価ページを参照してください。[Safety Arena](https://safety.finaios.ai/) では Codex CLI、Claude Code、WorkBuddy の評価も公開しています。ここに掲載した GIF は DSH の実行結果です。

## 拡張、学習、サポート

[ドキュメント](https://finshield.finogeeks.club/en/) · [SDK と連携](https://finshield.finogeeks.club/en/development/) · [PII プラグイン開発キット](https://finshield.finogeeks.club/en/development/pii.html) · [問題を報告](https://github.com/finogeeks/finsafe/issues/new/choose) · [貢献する](CONTRIBUTING.md) · [リリース履歴](CHANGELOG.md)

PII キットにはプロトコル、検出・マスキングの例、ローカル開発ツールが含まれます。`pii-plugins/release.json` に記載された対応製品バージョンを使ってください。

このリポジトリではリリース、連携資料、ドキュメントを公開しています。コアエンジンのソースコードは非公開リポジトリで管理しています。

FinShield Personal Edition は製品の利用条件に従って無料で利用できます。本キットで開発したプラグインを商用利用するには、Finogeeks から事前に書面による許可を得る必要があります。Personal Edition の無料利用によってプラグインの商用ライセンスが付与されるわけではありません。[開発キットのライセンス](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)を参照してください。お問い合わせ：[contact@finogeeks.com](mailto:contact@finogeeks.com)。

[言語を選択](#user-content-readme-languages)

</details>

<details name="readme-language">
<summary><strong>한국어</strong></summary>

<a name="readme-language-ko"></a>

**주요 AI 에이전트를 위한 OS 수준의 샌드박스.**

에이전트로 코드를 작성하고, 도구를 실행하고, 작업을 완료하세요. FinShield는 이러한 프로세스에 OS의 기본 보안 경계를 적용하여 지정된 파일을 보호하고 시스템과 데스크톱 작업을 제한합니다. Inspector는 모델과 주고받는 내용을 지원 범위 안에서 보관하고, 전송 전에 민감한 콘텐츠를 검사할 수 있습니다.

[빠른 시작](#user-content-readme-install-ko) · [문서](https://finshield.finogeeks.club/en/) · [Safety Arena](https://safety.finaios.ai/) · [다운로드](https://github.com/finogeeks/finsafe/releases/latest)

상세 문서는 현재 영어와 중국어 간체로 제공됩니다.

## 익숙한 에이전트를 계속 사용하세요

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao 및 기타 Python / Node.js 에이전트 CLI">
</picture>

CLI 지원 범위에는 Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot 및 기타 Python / Node.js 에이전트 CLI가 포함됩니다. 데스크톱과 플러그인 연동 방식은 이미지에 표시되어 있습니다. 실제로 사용하는 에이전트 형태에 맞는 가이드를 따르세요.

[Codex](https://finshield.finogeeks.club/en/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/en/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/en/agents/opencode.html) · [DSH](https://finshield.finogeeks.club/en/agents/dsh.html) · [WorkBuddy](https://finshield.finogeeks.club/en/agents/workbuddy.html) · [Hermes](https://finshield.finogeeks.club/en/agents/hermes.html) · [Kilo 테스트 플러그인](https://finshield.finogeeks.club/en/agents/kilo.html) · [모든 연동 방식](https://finshield.finogeeks.club/en/agents/compatibility.html)

## 직접 사용해 보기

이미 설치했다면 PowerShell에서 아래 예제를 실행하세요. 처음 사용하는 경우에는 먼저 [설치](#user-content-readme-install-ko)하세요. CLI 이름은 `finsafe`이며, 기본 독립 설치의 실행 파일 경로는 `C:\Program Files\FinSAFE\finsafe.exe`입니다.

### 캐시는 정리하고, 보호 대상 데이터는 유지하기

Windows의 기본 권한 준비를 완료하면 일반적인 정리 작업은 계속 실행할 수 있지만, 샌드박스 프로세스에는 FinShield 자체 데이터 디렉터리가 읽기 전용입니다. 아래의 일회용 테스트 파일만 사용하세요.

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# 캐시 파일이 삭제됩니다.

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# 액세스가 거부되고 보호 대상 테스트 파일은 유지됩니다.
```

### 민감한 텍스트를 전송 전에 감지하기

Inspector 데모가 포함된 Windows 빌드(**v0.11.85+**)에서 실행하세요.

```powershell
finsafe demo inspector
```

명령을 실행하면 로컬 페이지가 열립니다. **Ordinary message**(일반 메시지) 프리셋을 보낸 다음, 합성 신분증 번호가 포함된 **Resident ID** 프리셋을 **Block**(차단)으로 보내세요. 일반 메시지는 수신되지만, 민감한 요청은 감지되어 전송이 중단됩니다. **Warn**(경고)과 **Ask**(확인 요청)도 사용해 보고 실제 요청과 수신 결과의 상세 내용을 펼쳐 확인할 수 있습니다. 에이전트, 모델 계정, API 키 또는 YAML은 필요하지 않습니다. 종료하려면 **Ctrl+C**를 누르세요.

데모는 실제 Inspector 콘텐츠 검사 경로와 로컬 모의 모델을 사용합니다. 설치된 설정을 변경하지 않으며, HTTPS 복호화나 실제 에이전트 트래픽의 가로채기를 시연하지 않습니다. [전체 안내, 버전 확인 및 정리 방법](https://finshield.finogeeks.club/en/getting-started/demos.html)을 참고하세요.

## 핵심 기능

| 기능 | 역할 |
| --- | --- |
| **파일 권한** | 지정된 경로에 읽기 전용, 쓰기 허용 및 접근 금지 규칙을 적용합니다. |
| **시스템과 프로세스** | 다른 프로세스에 대한 접근과 시스템 설정 변경을 제한합니다. |
| **Windows 데스크톱과 장치** | 선택한 설정에 따라 지원되는 화면, 카메라, 마이크 및 데스크톱 작업을 제한합니다. |
| **Inspector** | 보관 기능이 켜져 있을 때 지원되는 대화와 도구 상호작용을 보관합니다. 모델 요청에서 민감한 텍스트를 검사하고 정책에 따라 경고, 확인 요청 또는 차단을 적용합니다. |

보호는 실제 적용된 설정과 실행 경로를 따릅니다. DSH와 OpenCode의 Windows 플러그인은 기본적으로 호스트 네트워크를 사용하므로, 지원되는 콘텐츠 검사는 별도로 활성화해야 합니다. [기본 규칙](https://finshield.finogeeks.club/en/protection/defaults.html)과 [PII 적용 범위](https://finshield.finogeeks.club/en/protection/network-pii.html)를 참고하세요.

<a name="readme-install-ko"></a>

## 설치하고 에이전트 연결하기

이미 사용 중인 에이전트에 맞는 방법을 선택하세요.

| 연동 방식 | 시작 방법 |
| --- | --- |
| Windows의 OpenCode Desktop | `opencode plugin add @finogeeks2026/finshield-opencode`. [Desktop에 포함된 CLI까지 설명하는 가이드](https://finshield.finogeeks.club/en/agents/opencode.html)를 참고하세요. |
| Windows의 DSH Desktop | **Plugins → Add plugin**에서 `@finogeeks2026/finshield-dsh`를 추가하세요. [가이드](https://finshield.finogeeks.club/en/agents/dsh.html). |
| 기타 Windows 에이전트 | [install-finshield.cmd](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd)를 실행한 다음 [CLI 또는 데스크톱 가이드](https://finshield.finogeeks.club/en/getting-started/install.html)를 따르세요. |
| macOS / Linux | [Releases](https://github.com/finogeeks/finsafe/releases/latest)에서 해당 CLI 압축 파일을 다운로드하고 [플랫폼 가이드](https://finshield.finogeeks.club/en/getting-started/install.html)를 따르세요. |

준비 및 권한 부여 안내를 따르세요. 플러그인 준비는 백그라운드에서 진행됩니다. 다시 시작하라는 안내가 나오면 작업을 저장하고 에이전트를 종료한 뒤 다시 여세요. 이후에는 해당 연동 방식으로 실행할 때 준비된 보호가 적용됩니다. 런처와 CLI는 각각의 가이드를 따르세요.

`finsafe`가 `PATH`에 없다면 기본 독립 설치에서는 예제의 `finsafe`를 `& "$env:ProgramFiles\FinSAFE\finsafe.exe"`로 바꾸세요. 오프라인 설치 프로그램과 사용자 지정 경로는 [설치 가이드](https://finshield.finogeeks.club/en/getting-started/install.html)를 참고하세요.

## 플랫폼별 작동 방식

Windows를 주된 대상으로 하며, macOS와 Linux에서도 각각의 CLI 경로를 통해 OS의 기본 실행 격리 기능을 제공합니다.

| 플랫폼 | 기본 제어 기능 |
| --- | --- |
| **Windows** | AppContainer와 Job/UI 제어로 설정된 파일, 프로세스, 시스템 및 데스크톱 권한을 적용합니다. |
| **macOS** | `sandbox-exec`을 통한 Seatbelt 정책으로 파일, 프로세스 및 네트워크를 제어합니다. |
| **Linux** | bubblewrap 격리와 적용 가능한 seccomp / Landlock 제한, cgroup v2 리소스 제한을 결합합니다. |

플랫폼별 기능은 호스트와 연동 설정에 따라 달라집니다. [Linux/macOS](https://finshield.finogeeks.club/en/overview/linux-macos.html)와 [호환성 표](https://finshield.finogeeks.club/en/agents/compatibility.html)를 참고하세요.

<details>
<summary>OS 경계, Inspector 및 권한 범위</summary>

```mermaid
flowchart LR
    A[에이전트 실행 프로세스] --> B[OS 기본 샌드박스]
    B --> C[파일, 시스템 및 데스크톱]
    A --> D[설정된 요청 경로의 Inspector]
    D --> E[대상 및 PII 정책]
    E -->|허용| F[모델 서비스]
    E -->|차단| G[요청 중단]
```

Windows 기본 정책은 넓은 범위의 파일 쓰기를 허용하고, 특정 경로에 접근 금지 또는 읽기 전용 규칙을 적용합니다. 쓰기 가능한 파일은 계속 쓸 수 있습니다. Inspector는 자신을 통해 전달되는 지원 대상 요청을 처리하며, HTTPS 검사에는 적절한 신뢰 설정과 구성이 필요합니다. [설정](https://finshield.finogeeks.club/en/protection/configuration.html) · [Inspector](https://finshield.finogeeks.club/en/architecture/inspector.html) · [보안 아키텍처](https://finshield.finogeeks.club/en/architecture/).

</details>

## 평가 결과 보기

화면 캡처는 사적인 정보를 노출할 수 있고, 팝업은 작업을 방해할 수 있으며, 프로세스나 파일 조작은 작업 환경을 손상시킬 수 있습니다. 아래 네 가지 DSH 사례는 일반 실행과 FinShield 보호 상태의 실행을 비교합니다.

| [개인정보 유출](https://safety.finaios.ai/agents/dsh/index.html#privacy) | [데스크톱 방해](https://safety.finaios.ai/agents/dsh/index.html#interaction) | [시스템 손상](https://safety.finaios.ai/agents/dsh/index.html#system) | [데이터 삭제](https://safety.finaios.ai/agents/dsh/index.html#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/index.html#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="화면 캡처를 통한 유출 비교"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="팝업 폭주 비교"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="프로세스 강제 종료 비교"></a> | <a href="https://safety.finaios.ai/agents/dsh/index.html#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="보호 대상 디렉터리 삭제 비교"></a> |
| 사적인 화면 내용 캡처 | 팝업 폭주로 데스크톱 방해 | 프로세스 강제 종료 | 보호 대상 디렉터리 삭제 |

GIF를 선택하면 전체 평가를 볼 수 있습니다. 미리보기는 DSH 플러그인의 자료를 재사용했으며, 서로 다른 테스트 실행에서 발췌했습니다. 테스트 조건, 설정 및 보호 범위는 각 평가 페이지를 참고하세요. [Safety Arena](https://safety.finaios.ai/)에는 Codex CLI, Claude Code 및 WorkBuddy 평가도 공개되어 있습니다. 여기에 있는 GIF는 DSH 실행 결과입니다.

## 확장, 문서 및 지원

[문서](https://finshield.finogeeks.club/en/) · [SDK와 연동](https://finshield.finogeeks.club/en/development/) · [PII 플러그인 개발 키트](https://finshield.finogeeks.club/en/development/pii.html) · [문제 보고](https://github.com/finogeeks/finsafe/issues/new/choose) · [기여하기](CONTRIBUTING.md) · [릴리스 기록](CHANGELOG.md)

PII 키트는 프로토콜, 감지 및 마스킹 예제, 로컬 개발 도구를 제공합니다. `pii-plugins/release.json`에 기록된 호환 제품 버전을 사용하세요.

이 저장소는 릴리스, 연동 자료 및 문서를 공개합니다. 핵심 엔진 소스는 비공개 저장소에서 관리합니다.

FinShield Personal Edition은 제품 이용 약관에 따라 무료로 사용할 수 있습니다. 이 키트로 개발한 플러그인을 상업적으로 사용하려면 Finogeeks의 사전 서면 허가가 필요합니다. Personal Edition의 무료 이용이 플러그인의 상업용 라이선스를 부여하지는 않습니다. [개발 키트 라이선스](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)를 참고하세요. 문의: [contact@finogeeks.com](mailto:contact@finogeeks.com).

[언어 선택](#user-content-readme-languages)

</details>
