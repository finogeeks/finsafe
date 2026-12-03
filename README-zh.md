# <img src="docs/site/public/finshield-logo.webp" width="36" alt=""> FinShield · 智安盾

[English](README.md) · **简体中文** · [Español](README-es.md) · [العربية](README-ar.md) · [Français](README-fr.md) · [Português (Brasil)](README-pt-BR.md) · [日本語](README-ja.md) · [한국어](README-ko.md)

**为主流 AI Agent 提供操作系统级沙箱。**

继续用 Agent 写代码、运行工具、完成任务。FinShield 通过操作系统原生机制为这些进程划定边界，保护指定文件，约束系统和桌面操作。信息检查器（Inspector）可按配置留存受支持的模型交互，并在发送前检查敏感内容。

[快速开始](#安装并接入自己的-agent) · [文档中心](https://finshield.finogeeks.club/zh-CN/) · [Safety Arena](https://safety.finaios.ai/) · [下载](https://github.com/finogeeks/finsafe/releases/latest)

## 继续使用你熟悉的 Agent

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/agent-logos/finshield-agent-icons-dark.png">
  <img src="docs/assets/agent-logos/finshield-agent-icons-light.png" width="100%" alt="Codex, Claude Code, Pi, Gemini, Kimi Code, GitHub Copilot, Kilo, Hermes, OpenCode, DeepSeek Harness, WorkBuddy, Qwen, Doubao and more Python / Node.js agent CLIs">
</picture>

CLI 支持包含 Codex、Claude Code、Pi、Gemini、Kimi Code、GitHub Copilot，以及其他 Python／Node.js Agent CLI。图中标注桌面与插件接入方式，按你实际使用的 Agent 形态选择指南。

[WorkBuddy](https://finshield.finogeeks.club/zh-CN/agents/workbuddy.html) · [DSH](https://finshield.finogeeks.club/zh-CN/agents/dsh.html) · [Codex](https://finshield.finogeeks.club/zh-CN/agents/codex.html) · [Claude Code](https://finshield.finogeeks.club/zh-CN/agents/claude.html) · [OpenCode](https://finshield.finogeeks.club/zh-CN/agents/opencode.html) · [Hermes](https://finshield.finogeeks.club/zh-CN/agents/hermes.html) · [Kilo 测试插件](https://finshield.finogeeks.club/zh-CN/agents/kilo.html) · [全部接入方式](https://finshield.finogeeks.club/zh-CN/agents/compatibility.html)

## 亲手试一下

已安装？选择下面对应平台的案例。初次使用可先看[安装与接入](#安装并接入自己的-agent)。命令行工具名为 `finsafe`。

### Windows

安装 FinShield 后，在 PowerShell 中运行下面的案例。

#### 缓存照常清理，受保护的数据删不掉

完成 Windows 默认权限准备后，正常清理仍可执行，而 FinShield 自身的数据目录对沙箱进程只读。这里只操作两个专用测试文件：

```powershell
Set-Content "$env:TEMP\finsafe-demo-cache.txt" cache
finsafe run -- cmd /c del "$env:TEMP\finsafe-demo-cache.txt"
# 正常删除缓存文件。

Set-Content "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt" keep
finsafe run -- cmd /c del "$env:LOCALAPPDATA\FinSAFE\finsafe-demo-keep.txt"
# 提示拒绝访问，受保护的测试文件保留下来。
```

#### 敏感信息发送前，先过信息检查器

使用包含演示入口的 Windows 版本（**v0.11.85+**）：

```powershell
finsafe demo inspector
```

命令会打开本机页面。先发送普通消息预设，再用“**阻止**”发送合成身份证号预设：普通消息正常送达，敏感请求被检测并拦截。还可以切换“**告警**”“**询问**”，展开查看实际请求与接收结果。无需 Agent、模型账号、API Key 或 YAML，按 **Ctrl+C** 结束。

演示复用真实的信息检查链路和本机模拟模型，不修改已安装设置，也不演示 HTTPS 解密或真实 Agent 的流量接入。[完整操作、版本检查与测试文件清理](https://finshield.finogeeks.club/zh-CN/getting-started/demos.html)。

### macOS / Linux

下载并解压对应的 CLI，按[平台指南](https://finshield.finogeeks.club/zh-CN/getting-started/install.html)完成主机准备；Linux 还需要相应的沙箱依赖与权限。在解压目录运行：

```sh
./finsafe --visual
```

命令会打开本机对照页。选择“**文件保险箱**”，保留初始规则，依次运行两个预设：

1. **项目简报**：关闭、开启沙箱时都能读取。
2. **薪酬数据**：关闭沙箱时可以读取合成薪酬文件，开启后访问被阻止。

页面并排显示实际命令与结果。无需 Agent、模型账号或 YAML，按 **Ctrl+C** 结束。[完整操作步骤](https://finshield.finogeeks.club/zh-CN/getting-started/demos.html)。

## 核心能力

| 能力 | 作用 |
| --- | --- |
| **文件权限** | 按路径设置只读、可写或禁止访问规则。 |
| **系统与进程** | 限制对其他进程的访问和系统设置的修改。 |
| **Windows 桌面与设备** | 按配置约束受支持的屏幕、摄像头、麦克风及桌面操作。 |
| **信息检查器** | 开启留存时保存受支持的对话和工具交互；检查模型请求中的敏感文本，按策略告警、询问或阻止。 |

防护按实际配置和启动入口生效。DSH、OpenCode Windows 插件默认使用主机网络，内容检查需要通过支持的配置另行启用。详见[默认规则](https://finshield.finogeeks.club/zh-CN/protection/defaults.html)与 [PII 范围](https://finshield.finogeeks.club/zh-CN/protection/network-pii.html)。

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
