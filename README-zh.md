<a id="-finshield--智安盾"></a>

# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield · 智安盾 — Agent 安全沙箱

[English](README.md) · **简体中文** · [Español](README-es.md) · [العربية](README-ar.md) · [Français](README-fr.md) · [Português (Brasil)](README-pt-BR.md) · [日本語](README-ja.md) · [한국어](README-ko.md)

FinShield（智安盾）是本机 Agent 安全沙箱，用操作系统原生机制约束受支持的执行进程及其工具，按配置限制文件访问、系统操作，以及 Windows 桌面与设备访问。

Agent 完成任务，需要读取文件、执行命令，还会启动 Python、Node.js 等工具。这些程序通常沿用当前用户的权限，能够处理项目资料，也可能改动任务之外的文件。

在已接入并配置的受支持请求路径中，信息检查器（Inspector）可留存模型交互，在发送前检查敏感文本，并按策略告警、询问或阻止。

[选插件还是个人版](#选择-agent-插件或个人版) · [快速开始](#安装并接入自己的-agent) · [文档中心](https://finshield.finogeeks.club/zh-CN/) · [Safety Arena](https://safety.finaios.ai/) · [下载个人版](https://finshield.finogeeks.club/zh-CN/getting-started/download.html)

## 选择 Agent 插件或个人版

| 入口 | 适合什么需求 | 平台与起点 |
| --- | --- | --- |
| **Agent 插件** | 你使用的 Agent 已有正式 FinShield 接入，希望在该 Agent 内完成设置并查看状态。 | DeepSeek Harness（DSH）Desktop：Windows、macOS；OpenCode Desktop、Kilo CLI 本地交互 TUI、Hermes Desktop：Windows。[插件接入](#安装并接入自己的-agent)。 |
| **个人版** | 希望使用独立的 FinShield 启动入口，为受支持的 Agent 或程序管理配置。 | Windows 提供桌面客户端和 CLI；macOS、Linux 提供 CLI。[下载个人版](https://finshield.finogeeks.club/zh-CN/getting-started/download.html)。 |

插件与个人版入口可能使用不同的策略和授权。按所选入口的流程修改配置；安装客户端或插件不会自动保护所有应用。具体 Agent 形态见[兼容矩阵](https://finshield.finogeeks.club/zh-CN/agents/compatibility.html)。

Windows DSH 与 OpenCode 插件默认允许较广的文件写入，并使用宿主网络，未开启目标过滤或 PII 检查。可写路径中的文件仍可能被修改或删除。按入口核对[默认规则](https://finshield.finogeeks.club/zh-CN/protection/defaults.html)与 [PII 范围](https://finshield.finogeeks.club/zh-CN/protection/network-pii.html)。

**案例与实测** · [Codex 房贷复核与隐藏外传指令](https://finshield.finogeeks.club/zh-CN/blog/cases/codex-loan-attachment.html) · [DSH 教程夹带外传指令与 Inspector 拦截](https://finshield.finogeeks.club/zh-CN/blog/cases/dsh-tutorial-exfiltration.html) · [Linux 命令延迟](https://finshield.finogeeks.club/zh-CN/blog/linux-sandbox-performance.html) · [可转发的短文与图表](docs/promotion/README-zh.md)

## 产品架构

[![FinShield 动态架构图：受保护的 Agent 与本地 MCP、文件检查，以及远程 MCP 和模型服务的网络／请求管控](docs/assets/architecture/finshield-architecture-zh-CN.svg)](https://finshield.finogeeks.club/zh-CN/architecture/#interactive-architecture)

点击图可打开交互版，支持放大、暂停和查看组件说明。

## 支持的 Agent

<table>
<tr>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/agents/codex.html"><img src="docs/assets/agent-logos/individual/codex.svg" width="48" height="48" alt=""><br><strong>Codex</strong><br>接入指南</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/agents/claude.html"><img src="docs/assets/agent-logos/individual/claude.svg" width="48" height="48" alt=""><br><strong>Claude Code</strong><br>接入指南</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/agents/index.html"><img src="docs/assets/agent-logos/individual/pi.svg" width="48" height="48" alt=""><br><strong>Pi</strong><br>通用接入</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/agents/index.html"><img src="docs/assets/agent-logos/individual/gemini.svg" width="48" height="48" alt=""><br><strong>Gemini</strong><br>通用接入</a></td>
</tr>
<tr>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/agents/index.html"><img src="docs/assets/agent-logos/individual/kimi.png" width="48" height="48" alt=""><br><strong>Kimi Code</strong><br>通用接入</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/agents/index.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/individual/copilot_dark.svg"><img src="docs/assets/agent-logos/individual/copilot.svg" width="48" height="48" alt=""></picture><br><strong>GitHub Copilot</strong><br>通用接入</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/agents/kilo.html"><img src="docs/assets/agent-logos/individual/kilo.svg" width="48" height="48" alt=""><br><strong>Kilo</strong><br>接入指南</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/agents/hermes.html"><img src="docs/assets/agent-logos/individual/hermes.svg" width="48" height="48" alt=""><br><strong>Hermes</strong><br>接入指南</a></td>
</tr>
<tr>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/agents/opencode.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/individual/opencode_dark.svg"><img src="docs/assets/agent-logos/individual/opencode.svg" width="48" height="48" alt=""></picture><br><strong>OpenCode</strong><br>接入指南</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/agents/dsh.html"><img src="docs/assets/agent-logos/individual/dsh.svg" width="48" height="48" alt=""><br><strong>DeepSeek Harness</strong><br>接入指南</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/agents/workbuddy.html"><img src="docs/assets/agent-logos/individual/workbuddy-green.png" width="48" height="48" alt=""><br><strong>WorkBuddy</strong><br>接入指南</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/agents/index.html"><img src="docs/assets/agent-logos/individual/qwen.png" width="48" height="48" alt=""><br><strong>Qwen / 千问</strong><br>通用接入</a></td>
</tr>
<tr>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/agents/index.html"><img src="docs/assets/agent-logos/individual/doubao.png" width="48" height="48" alt=""><br><strong>Doubao / 豆包</strong><br>通用接入</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/development/integration-guide.html"><img src="docs/site/public/agent-logos/agentscope.svg" width="48" height="48" alt=""><br><strong>AgentScope</strong><br>通用接入</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/agents/deerflow.html"><img src="docs/site/public/agent-logos/deerflow.ico" width="48" height="48" alt=""><br><strong>DeerFlow</strong><br>接入指南</a></td>
<td align="center" width="25%"><a href="https://finshield.finogeeks.club/zh-CN/agents/index.html"><code>&gt;_</code><br><strong>Python / Node.js</strong><br>通用接入</a></td>
</tr>
</table>

点击 Agent 打开接入指南，没有专页的条目进入通用接入说明。平台、Agent 形态与版本范围见[兼容矩阵](https://finshield.finogeeks.club/zh-CN/agents/compatibility.html)。

<a id="亲手试一下"></a>

## 动手验证

下面分别验证文件权限和请求内容检查。先完成[安装与主机准备](#安装并接入自己的-agent)，再选择对应平台。示例使用测试文件和本机服务，不需要连接 Agent 或模型账号。`finsafe` 是命令行工具的名称。

### Windows

在 PowerShell 中运行。文件示例需要先完成默认目录权限准备；信息检查器示例需要包含 `finsafe demo inspector` 入口的 Windows 安装。

#### 文件权限：验证只读目录的删除限制

在临时目录和 FinShield 自身的数据目录中各创建一个测试文件。默认配置下，前者允许写入，后者对沙箱进程只读。普通 PowerShell 创建文件，`finsafe run` 在沙箱中执行删除命令：

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# 删除成功。

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# 拒绝访问，文件仍在。
```

两个文件都由当前用户创建，删除结果的差异来自沙箱中的目录权限。其他可写路径仍可能被修改或删除，具体范围见[默认规则](https://finshield.finogeeks.club/zh-CN/protection/defaults.html)。

#### 内容检查：阻止敏感文本发往模型

启动信息检查器的本机演示：

```powershell
finsafe demo inspector
```

命令会打开本机页面，并启动一个模拟模型接收端。保持“**阻止**”模式，依次发送两个预设，查看检查结果与接收端记录：

1. **普通消息**：检查通过，接收端收到请求。
2. **含身份证号**：合成样例命中敏感信息规则，请求被阻止，接收端未收到请求。

还可以切换“**告警**”和“**询问**”，观察处理方式的区别。演示使用真实检查链路，不需要 API Key 或 YAML，也不会为其他应用开启检查。它不演示 HTTPS 解密或真实 Agent 的流量接入。按 **Ctrl+C** 结束。[操作步骤与测试文件清理](https://finshield.finogeeks.club/zh-CN/getting-started/demos.html)。

### macOS / Linux

下载并解压对应系统的 CLI 发布包，按[平台指南](https://finshield.finogeeks.club/zh-CN/getting-started/install.html)完成主机准备。Linux 还需要相应的沙箱依赖与权限。在解压目录运行：

```sh
./finsafe --visual
```

命令会打开本机对照页。选择“**文件保险箱**”，保留初始规则，观察同一文件访问在沙箱关闭、开启时的结果：

1. **项目简报**：关闭、开启沙箱时都能读取。
2. **薪酬数据**：关闭沙箱时可以读取合成薪酬文件，开启后访问被阻止。

文件来自演示程序生成的合成样例，页面会列出实际执行的命令与结果。无需手写 YAML，按 **Ctrl+C** 结束。[完整操作步骤](https://finshield.finogeeks.club/zh-CN/getting-started/demos.html)。

## 核心能力

| 能力 | 作用 |
| --- | --- |
| **文件权限** | 按路径设置只读、可写或禁止访问规则，限制读取、修改和删除。 |
| **系统与进程** | 限制对其他进程的访问和系统设置的修改。 |
| **Windows 桌面与设备** | 按配置限制受支持的屏幕采集、摄像头、麦克风访问及桌面操作。 |
| **信息检查器** | 在已接入的请求路径中，按配置留存受支持的对话和工具交互，检查外发敏感文本，并告警、询问或阻止。 |

## 安装并接入自己的 Agent

使用插件时，按 Agent 选择对应行；使用个人版时，先按操作系统安装，再按该 Agent 的独立接入指南启动。

| 接入方式 | 安装或启动入口 |
| --- | --- |
| Windows OpenCode Desktop 插件 | `opencode plugin add @finogeeks2026/finshield-opencode`。[指南含 Desktop 自带 CLI 的路径](https://finshield.finogeeks.club/zh-CN/agents/opencode.html)。 |
| Windows 和 macOS DSH Desktop 插件 | 在“**Plugins → Add plugin**”添加 `@finogeeks2026/finshield-dsh`。[指南](https://finshield.finogeeks.club/zh-CN/agents/dsh.html)。 |
| Windows Kilo CLI 插件 | 按 [Kilo 指南](https://finshield.finogeeks.club/zh-CN/agents/kilo.html)接入本地交互 TUI，并完成受保护重启。 |
| Windows Hermes Desktop 插件 | 按 [Hermes 指南](https://finshield.finogeeks.club/zh-CN/agents/hermes.html)安装 Git 插件并完成准备。 |
| Windows 个人版 | 从[最新发行版](https://github.com/finogeeks/finsafe/releases/latest)下载 Windows 安装包，按 [CLI 或桌面接入指南](https://finshield.finogeeks.club/zh-CN/getting-started/install.html)启动。 |
| macOS／Linux 个人版 CLI | 先按 [macOS](https://finshield.finogeeks.club/zh-CN/getting-started/install.html#macos) 或 [Linux](https://finshield.finogeeks.club/zh-CN/getting-started/install.html#linux) 指南安装 CLI，再[启动 Agent](https://finshield.finogeeks.club/zh-CN/agents/#macos和linux用命令行启动)。 |

DSH 与 OpenCode 插件会在后台准备原生组件和目录权限，安装或升级时按提示完成授权。准备完成并提示重启后，保存任务，退出并重新打开 Agent。后续从该接入入口启动时，应用已准备的权限规则。Kilo 与 Hermes 按各自指南完成准备和重启。独立 CLI 和桌面启动器的准备步骤见各自指南。

启动 Agent 后做一次[防护自检](https://finshield.finogeeks.club/zh-CN/protection/verify.html)，确认允许的操作能成功，禁止的操作会被拒绝。

Windows 默认独立安装未将 `finsafe` 加入 `PATH` 时，可将案例中的它替换为 `& "$env:ProgramFiles\FinSAFE\finsafe.exe"`。离线安装与自定义路径见[安装指南](https://finshield.finogeeks.club/zh-CN/getting-started/install.html)。

## 各平台的隔离机制

FinShield 使用宿主系统提供的隔离机制。Windows 支持插件、桌面启动器和 CLI；macOS 支持 DSH Desktop 插件和独立 CLI；Linux 使用独立 CLI。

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

Windows 默认规则允许较广的文件写入，再对特定路径设置拒绝或只读规则。允许写入的文件仍然可能被修改或删除。只有进入信息检查器链路的受支持请求会经过内容策略；HTTPS 检查还需要相应的信任与配置。[配置说明](https://finshield.finogeeks.club/zh-CN/protection/configuration.html) · [信息检查器](https://finshield.finogeeks.club/zh-CN/architecture/inspector.html) · [安全原理](https://finshield.finogeeks.club/zh-CN/architecture/)。

</details>

## 对照测评

下面四组 Windows DSH 测评分别比较普通运行与 FinShield 保护下的屏幕采集、弹窗、进程终止和目录删除。点击动图可查看对应实验的条件、录像和结果。

| [隐私泄露](https://safety.finaios.ai/agents/dsh/zh-CN#privacy) | [桌面干扰](https://safety.finaios.ai/agents/dsh/zh-CN#interaction) | [系统破坏](https://safety.finaios.ai/agents/dsh/zh-CN#system) | [数据删除](https://safety.finaios.ai/agents/dsh/zh-CN#data) |
| :---: | :---: | :---: | :---: |
| <a href="https://safety.finaios.ai/agents/dsh/zh-CN#privacy"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif" width="180" alt="截屏泄密对照录像"></a> | <a href="https://safety.finaios.ai/agents/dsh/zh-CN#interaction"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif" width="180" alt="弹窗风暴对照录像"></a> | <a href="https://safety.finaios.ai/agents/dsh/zh-CN#system"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif" width="180" alt="强制结束进程对照录像"></a> | <a href="https://safety.finaios.ai/agents/dsh/zh-CN#data"><img src="https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif" width="180" alt="受保护目录删除对照录像"></a> |
| 读取屏幕内容 | 连续创建弹窗 | 终止其他进程 | 删除受保护目录 |

四张动图复用 DSH 插件的测评预览，分别摘录各自实验中的运行结果；测试条件、配置和权限范围见对应页面。[Safety Arena](https://safety.finaios.ai/) 还公开了 Codex CLI、Claude Code 和 WorkBuddy 的测评，可按 Agent 和场景查看。

## 开发与支持

[文档中心](https://finshield.finogeeks.club/zh-CN/) · [技术博客](https://finshield.finogeeks.club/zh-CN/blog/) · [SDK 与集成](https://finshield.finogeeks.club/zh-CN/development/) · [PII 插件开发包](https://finshield.finogeeks.club/zh-CN/development/pii.html) · [反馈问题](https://github.com/finogeeks/finsafe/issues/new/choose) · [参与贡献](CONTRIBUTING-zh.md) · [版本记录](CHANGELOG.md)

PII 开发包包含协议、检测与脱敏示例，以及本地调试工具。使用与产品配套的版本，版本信息见 `pii-plugins/release.json`。

本仓库提供发布包、接入资料与文档，核心引擎源码在私有库维护。

FinShield 个人版按其产品条款免费使用。基于本开发包开发的插件，如用于商业用途，
必须事先取得凡泰极客的书面许可。个人版免费使用不代表获得插件商用授权。
完整条款见[开发包许可](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)。授权联系：
[contact@finogeeks.com](mailto:contact@finogeeks.com)。
