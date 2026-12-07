---
aside: false
---

# FinShield 文档中心

[English](../en/README.md) · [产品 GitHub](https://github.com/finogeeks/finsafe) · [最新下载](https://github.com/finogeeks/finsafe/releases/latest)

FinShield（智安盾）通过操作系统沙箱控制 AI 智能体执行进程的访问权限。Windows 接入可为受支持的 Agent 增加文件、系统与桌面操作控制；macOS 和 Linux 使用各自的接入方式。命令行工具名为 `finsafe`。

<span id="pii-插件开发"></span>
<span id="企业方案与深入阅读"></span>
<span id="按主题浏览"></span>

## 从你的目标开始

| 你想完成什么 | 从这里开始 |
| --- | --- |
| 判断 FinShield 是否适合自己的工作 | [产品介绍](overview/README.md)与[防护范围](protection/README.md) |
| 安装并使用现有 Agent | 在下表选择 Agent；[兼容矩阵](agents/compatibility.md)列出支持的平台、形态和版本 |
| 为自己的应用接入保护 | [开发与集成](development/README.md)与[接入示例](development/integration-guide.md) |
| 增加敏感信息检测或脱敏规则 | [PII 开发包](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README-zh.md)与[调试指南](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/debugging-zh.md) |
| 评估企业部署或讨论试点 | [企业方案](enterprise/README.md) |

<span id="快速开始"></span>
<span id="agent-接入指南"></span>

### 安装、启动并检查结果

Windows 用户按 Agent 选择指南。其他平台从 [macOS 安装](getting-started/install.md#macos)或 [Linux 安装](getting-started/install.md#linux)开始，再查阅[兼容范围](agents/compatibility.md)。

| Agent（Windows） | 安装与启动指南 |
| --- | --- |
| OpenCode Desktop | [已发布插件](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md)，包名 `@finogeeks2026/finshield-opencode`；也可使用 FinShield 桌面入口 |
| DSH Desktop | [已发布插件](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md)，包名 `@finogeeks2026/finshield-dsh` |
| WorkBuddy | [FinShield 桌面启动](agents/workbuddy.md) |
| Hermes Desktop | [FinShield 桌面启动](getting-started/install.md#hermes-desktop) |
| Codex CLI | [命令行接入](agents/codex.md) |
| Claude Code CLI | [命令行接入](agents/claude.md) |
| Kilo CLI | [测试版插件](getting-started/install.md#kilo-cli)，仅限所列版本的本地交互 TUI |

按指南完成安装和受保护启动后，先在空的测试工作区完成一次文件创建与读取，再按[防护自检](protection/verify.md)检查允许和拒绝的操作。[插件默认防护](protection/defaults.md)说明哪些目录已覆盖；默认的 DSH／OpenCode Windows 插件使用宿主网络，PII 检测与脱敏需要另外配置支持内容检查的接入。

其他接入方式见 [Agent 接入目录](agents/README.md)，更新和卸载见[安装指南](getting-started/install.md#升级与卸载)。

## 技术博客

<div class="blog-section-lead"><p>通过代码、错误与对照结果，了解 Agent 工具链的 Windows 沙箱兼容问题。</p><a href="/zh-CN/blog/">博客目录</a></div>

<div class="blog-feature-wrap">
<a class="blog-feature" href="/zh-CN/blog/appcontainer-child-processes.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测文章 · 执行隔离</p><h3>AppContainer 中的 Agent 工具链：兼容性实测</h3><p>对照原生 AC、MXC 1.0.1 与 FinShield 0.11.72，检查 Python、Node.js 子进程及六个实际 Agent 执行入口。</p><span class="blog-read">阅读全文</span></div>
  <div class="blog-path" aria-hidden="true"><span class="blog-path-label">PROCESS &amp; CHANNELS</span><span class="blog-path-node">受保护 Agent</span><span>↓</span><span class="blog-path-node blog-path-boundary">Python / Node.js</span><span>↓</span><span class="blog-path-node">工具子进程</span><span class="blog-path-caption">PIPE / IPC / stdio</span></div>
</a>
</div>

<span id="深入了解安全机制"></span>
<span id="认识-finshield-与防护配置"></span>
<span id="架构与图示"></span>

## 配置与安全机制

| 你要了解什么 | 阅读入口 |
| --- | --- |
| 文件、网络、PII 与资源配置的作用 | [防护与配置](protection/README.md)、[CLI 参考](reference/cli-configuration.md) |
| Windows 设备、桌面和系统操作限制 | [Windows 防护说明](protection/windows-security.md)、[Job UI 原理](architecture/windows-job-ui.md) |
| 网络连接怎样受限，请求怎样进入内容检查 | [WFP 网络隔离](architecture/windows-network.md)、[Inspector](architecture/inspector.md) |
| 不同平台的能力与图解 | [Windows](overview/windows.md)、[Linux/macOS](overview/linux-macos.md)、[整体图解](overview/finshield.html)、[安全原理目录](architecture/README.md) |

PII 插件用于扩展敏感信息处理规则，与 Agent 接入插件用途不同；商用须事先取得书面许可，见[开发包许可](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)。

<span id="企业-ai-安全治理白皮书"></span>

## 白皮书与测评资料

- [《Agent时代 企业信息安全治理白皮书》](resources/agent-security-governance.md)：2026 年 11 月版，提供原版 PDF 与 HTML 全文，讨论企业风险、分层安全架构和建设路径。
- [Agent Safety Arena](https://safety.finaios.ai/)：对照录像、测试条件和结果；另见[测评实现与复现材料](https://github.com/finogeeks/agent-safety-arena)。
- [验证证据索引](reference/verification.md)：已有记录、适用条件及待补测试。[历史机制与测评资料](reference/whitepaper.md)保存该版 Windows 38 项场景及统计方法。
- [常见问题](reference/faq.md)：产品问答与安全概念背景阅读。

<span id="参考与支持"></span>

## 获取帮助

使用中遇到问题，先看 [Codex 排障](agents/codex.md#常见问题)、[Claude 排障](agents/claude.md#常见问题)或对应 Agent 指南，再按[获取帮助](getting-started/install.md#获取帮助)准备版本、步骤和错误信息。

[版本记录](https://github.com/finogeeks/finsafe/blob/main/CHANGELOG.md) · [问题反馈](https://github.com/finogeeks/finsafe/issues/new/choose) · [用 Agent 提报](https://github.com/finogeeks/finsafe/blob/main/CONTRIBUTING-zh.md) · [参考资料](reference/README.md) · [企业联系](mailto:contact@finogeeks.com)
