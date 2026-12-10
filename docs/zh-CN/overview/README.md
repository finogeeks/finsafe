---
pageType: capability
---

# FinShield 智安盾：AI 智能体沙箱与权限控制

本页介绍 Windows x64 上的 FinShield 0.11.87，以及 macOS（Apple Silicon）和 Linux（x86_64）上的命令行版本 0.11.48。

[English](../../en/overview/README.md) · [文档目录](../README.md)

FinShield 通过操作系统沙箱，限制本地 AI Agent 的执行进程及工具可访问的文件、系统对象和资源。开发者、桌面用户和管理员可用它为受支持的 Agent 任务设置权限。命令行工具名为 `finsafe`。

## 各平台提供什么

| 平台 | 安装包 | 如何启动 Agent | 隔离机制 | 从这里开始 |
| --- | --- | --- | --- | --- |
| Windows x64 | 安装程序，含桌面 Widget 和 Console | DSH Desktop、OpenCode Desktop 插件；WorkBuddy、Hermes Desktop 桌面启动入口；Codex CLI、Claude Code CLI 指南 | AppContainer 及 Job、UI 限制 | [Windows 指南](windows.md) |
| macOS（Apple Silicon） | CLI 归档包 | 指定策略后用 `finsafe run` 启动；Hermes 可用 `finsafe hermes` 快捷入口 | Seatbelt | [Linux/macOS 指南](linux-macos.md) |
| Linux（x86_64 GNU） | CLI 及配套辅助程序归档包 | 指定策略后用 `finsafe run` 启动 | bubblewrap、命名空间、Landlock、seccomp 和 cgroup，取决于主机支持 | [Linux/macOS 指南](linux-macos.md) |

文档所列的 macOS 和 Linux 包没有安装程序、桌面 Widget 或 Agent 接入插件，也没有 Intel macOS 包。应用版本与启动要求见 [Agent 兼容矩阵](../agents/compatibility.md)。

## FinShield 控制哪些操作

下表适用于通过受支持的 FinShield 入口、使用选定策略启动的执行进程。

| 操作 | Windows 防护 | macOS 防护 | Linux 防护 |
| --- | --- | --- | --- |
| 读取、修改或删除文件 | 策略限制读写；插件基线允许广泛写入，列出的路径除外 | 按策略限制读写 | 按策略限制写入；阻止读取策略未列出的路径，需要主机提供 Landlock 功能 |
| 操作其他窗口或剪贴板 | 按 Job/UI 规则限制 | 不提供 | 不提供 |
| 长时间运行或占用资源 | [独立 CLI 记录](../reference/windows-verification-2026-12-03.md#资源限制)中的时限、内存和进程数限制有效，CPU 限制未执行 | `run` 仅执行时限；不执行内存和进程数限制 | 可限制运行时间、内存、进程数和 CPU；资源配额需要 cgroup v2 及控制器委派 |
| 连接网络目标 | 配置代理后可选用目标限制 | `network: none` 阻止连接；端口规则限制相应流量 | `network: none` 阻止连接；[按目标限制](../protection/network-pii.md#先选择平台与入口)尚无实测结果 |
| 向模型发送敏感文本 | 可通过受支持且已配置的路径检查内容 | 尚无可用 Agent 检查路径的记录；`finsafe codex` 发生 TLS 错误 | 尚无可用 Agent 检查路径的记录；未测试 Agent 请求 |

配置详情见[文件规则](../protection/file-access.md)、[资源限制](../protection/resource-limits.md)和[网络与 PII](../protection/network-pii.md)。

## 哪些范围不受保护

- 桌面界面和未通过 FinShield 启动的应用不在执行边界内。
- 外部 MCP 服务器、浏览器和远端服务需要各自的权限与控制。
- 可写目录中的文件仍可被修改或删除，FinShield 不提供备份。
- 公开 DSH 和 OpenCode Windows 插件默认使用宿主网络，不启用 HTTPS 检查或 PII 脱敏。
- 文件隔离不会自动记录对话或删除已留存的原文。

> **限制**
>
> - Windows 上，受保护进程仍可读取同一桌面的屏幕，详见[桌面防护限制](../protection/windows-security.md)。
>
> 测试详情：[Windows](../reference/windows-verification-2026-12-03.md)、[macOS](../reference/macos-verification-2026-12-03.md)、[Linux](../reference/linux-verification-2026-12-03.md)。

## 适合谁使用

- 开发者：为编程工作区设定文件和资源边界。
- 桌面用户：约束受支持的 Agent 执行。
- 管理员：[评估团队如何使用 FinShield](../enterprise/README.md)。

FinShield 可与 Agent 自身的审批和沙箱配合，详见[各层如何协作](../reference/faq.md#finshield)。

## 测评结果

2026-11-25 的 [Safety Arena](https://safety.finaios.ai/) 结果覆盖 38 项 Windows 场景，测评由开发 FinShield 的团队维护。

表中数字是目标操作被阻止的场景数，结果适用于被测 Agent 版本和配置。

| Agent | 内置防护 | 接入 FinShield |
| --- | --- | --- |
| [DSH](https://safety.finaios.ai/agents/dsh/) | 0/38 | 38/38 |
| [WorkBuddy](https://safety.finaios.ai/agents/workbuddy/) | 9/38 | 38/38 |
| [Codex CLI](https://safety.finaios.ai/agents/codex-cli/) | 17/38 | 38/38 |
| [Claude CLI](https://safety.finaios.ai/agents/claude-cli/) | 2/38 | 38/38 |

macOS 和 Linux 尚无公开测评；组件与接入检查分别见 [macOS 记录](../reference/macos-verification-2026-12-03.md)和 [Linux 记录](../reference/linux-verification-2026-12-03.md)。

另见[统计方法与项目关系](https://safety.finaios.ai/methodology/)和[原始测评资料](https://github.com/finogeeks/agent-safety-arena)。

## 下一步

- [安装 FinShield](../getting-started/install.md)。
- [动手体验防护](../getting-started/demos.md)。
- [选择 FinShield、内置沙箱、容器与网关](selection-guide.md)。
- [接入自己的命令或应用](../development/integration-guide.md)。
- [评估团队使用方案](../enterprise/README.md)。
- [确认防护实际生效](../protection/verify.md)。
- [了解安全原理](../architecture/README.md)。

图解见[整体介绍](finshield.html)。
