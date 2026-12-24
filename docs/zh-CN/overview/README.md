---
pageType: capability
---

<a id="为什么用finshield智安盾"></a>

# Agent 运行时安全：FinShield 能限制哪些操作？

[English](../../en/overview/README.md) · [文档目录](../README.md)

FinShield（智安盾）通过操作系统沙箱和你选定的策略，限制运行受支持 Agent 工具的进程。Windows、macOS 和 Linux 的控制能力不同；未通过 FinShield 启动的应用和远端服务，要各自设置权限与控制。

**零信任 · 零侵入 · 低延迟**

## 不加限制，Agent能做什么

- 改掉或删掉你只想让它读的文件，读取你没打算给它看的私有文件
- 读取密钥和浏览器资料，例如`.ssh`、`.aws`，以及Chrome、Edge的用户资料目录
- 把带身份证号的消息发给模型，往别的网站上传文件、提交数据
- 在Windows上读写剪贴板、操作其他窗口
- 长时间运行，启动很多进程，占用很多内存

## FinShield怎样拦住

FinShield从受支持的入口启动Agent的执行进程，把它放进操作系统沙箱，权限按你选的策略给。命令行工具叫`finsafe`

- 文件：策略决定哪些路径能读、哪些能写
- 其他窗口和剪贴板：在Windows上按Job、UI规则限制
- 运行时间和资源：给任务设时限和资源上限
- 网络：断网，或只放行你指定的目标
- 敏感文本：消息发给模型之前先检查内容

具体控制取决于平台、入口和生效策略。公开的 DSH、OpenCode Windows 插件默认使用 host 网络，目标过滤和 PII 检查没有开启。使用前先查[各平台对照表](#finshield-控制哪些操作)。

## 零信任、零侵入与低延迟

- **零信任**：在操作系统边界落实配置的权限，不依赖Agent自觉遵守指令。
- **零侵入**：通过插件、启动入口或CLI接入受支持的Agent，无需修改其源码。
- **低延迟**：沿用本机执行与平台原生安全机制，保持轻量的沙箱执行路径。实际开销取决于平台、任务以及启用的检查和记录功能。

关于三层防护和人工审批的局限，见[应该如何设计 Agent 权限](../blog/agent-permissions-design.md)。

## 平时的用法不用改

还是原来的Agent和账号。在允许的范围内，读写文件、跑命令、调模型都照旧。变的只有启动方式：改用插件、FinShield桌面入口或`finsafe`命令启动，见[接入你的Agent](../agents/README.md)和[安装FinShield](../getting-started/install.md)

[先看效果](../getting-started/demos.md)里有一组对照：同样两份文件，开沙箱以后，项目简报照常能读，薪酬数据读不到

## 测评结果

2026-11-25的[Safety Arena](https://safety.finaios.ai/)结果覆盖38项Windows场景，测评由开发FinShield的团队维护

表中数字是目标操作被阻止的场景数。结果适用于被测Agent版本和配置

| Agent | 内置防护 | 接入FinShield |
| --- | --- | --- |
| [DSH](https://safety.finaios.ai/agents/dsh/) | 0/38 | 38/38 |
| [WorkBuddy](https://safety.finaios.ai/agents/workbuddy/) | 9/38 | 38/38 |
| [Codex CLI](https://safety.finaios.ai/agents/codex-cli/) | 17/38 | 38/38 |
| [Claude CLI](https://safety.finaios.ai/agents/claude-cli/) | 2/38 | 38/38 |

macOS和Linux没有公开测评。组件和接入检查见[macOS记录](../reference/macos-verification-2026-12-03.md)和[Linux记录](../reference/linux-verification-2026-12-03.md)

另见[统计方法与项目关系](https://safety.finaios.ai/methodology/)和[原始测评资料](https://github.com/finogeeks/agent-safety-arena)

## 适合谁，和别的工具怎么选

开发者用它划定编程工作区的文件和资源边界。桌面用户用它限制受支持的桌面Agent能做什么。管理员看[团队怎么评估FinShield](../enterprise/README.md)

内置沙箱、Docker和模型网关管的事情各不相同。要限制Agent执行进程在这台电脑上能用的文件和资源，用FinShield，其余几种见[怎么选](selection-guide.md)

FinShield能和Agent自己的审批、沙箱一起用，见[各层怎么配合](../reference/faq.md#finshield)

## 各平台给你什么

使用[最新稳定版](https://github.com/finogeeks/finsafe/releases/latest)，按平台和Agent选择接入方式。

| 平台 | 安装包 | 如何启动Agent | 隔离机制 | 从这里开始 |
| --- | --- | --- | --- | --- |
| Windows x64 | 安装程序，含桌面Widget和Console | DSH Desktop、OpenCode Desktop用插件。WorkBuddy、Hermes Desktop用桌面启动入口。Codex CLI、Claude Code CLI按指南用命令行启动 | AppContainer及Job、UI限制 | [Windows指南](windows.md) |
| macOS（Apple 芯片、Intel） | DSH插件；CLI可用Homebrew或归档包安装 | [DSH Desktop插件](https://finshield.finogeeks.club/zh-CN/agents/dsh.html)；其他Agent指定策略后用`finsafe run`启动 | Seatbelt | [Linux、macOS指南](linux-macos.md) |
| Linux（x86_64 GNU） | CLI及配套辅助程序归档包 | 指定策略后用`finsafe run`启动 | bubblewrap、命名空间、Landlock、seccomp和cgroup，取决于主机支持 | [Linux、macOS指南](linux-macos.md) |

macOS和Linux的独立CLI包不包含Windows桌面Widget。macOS另有DSH插件；接入要求见[Agent兼容矩阵](../agents/compatibility.md)。

### 各平台管到哪一步 {#finshield-控制哪些操作}

下表适用于从受支持的FinShield入口、用你选的策略启动的执行进程

| 操作 | Windows | macOS | Linux |
| --- | --- | --- | --- |
| 读取、修改或删除文件 | 策略限制读写。插件基线允许广泛写入，列出的路径除外 | 按策略限制读写 | 按策略限制写入。要挡住策略没列出的路径的读取，主机要有Landlock |
| 操作其他窗口或剪贴板 | 按Job、UI规则限制 | 不提供 | 不提供 |
| 长时间运行或占用资源 | 限制要另外设置，公开插件默认不设限。设了数值后，时限、内存和进程数在[独立CLI记录](../reference/windows-verification-2026-12-03.md#资源限制)里生效，CPU限制在该记录里没有执行 | `run`只执行时限，不执行内存和进程数限制 | 能限制运行时间、内存、进程数和CPU。资源配额要cgroup v2和控制器委派 |
| 连接网络目标 | 配好代理后，能按目标限制 | `network: none`阻止连接。端口规则限制相应流量 | `network: none`阻止连接。[按目标限制](../protection/network-pii.md#先选择平台与入口)没有实测结果 |
| 向模型发送敏感文本 | 走已支持且已配置的路径时，能检查内容 | 没有能用的Agent检查路径记录。`finsafe codex`出现TLS错误 | 没有能用的Agent检查路径记录。没有测试Agent请求 |

配置见[文件规则](../protection/file-access.md)、[资源限制](../protection/resource-limits.md)和[网络与PII](../protection/network-pii.md)

## 哪些范围不受保护

- 桌面界面和没通过FinShield启动的应用不在执行边界内
- 外部MCP服务器、浏览器和远端服务要各自的权限和控制
- 允许写入的目录里的文件仍会被修改或删除，FinShield不做备份
- 公开的DSH和OpenCode Windows插件默认用宿主网络，不启用HTTPS检查或PII脱敏
- 文件隔离不会自动记下对话，也不会删掉已经留存的原文

> **限制**
>
> - Windows上，受保护进程仍能读取同一桌面的屏幕，见[桌面防护限制](../protection/windows-security.md)
>
> 测试详情：[Windows](../reference/windows-verification-2026-12-03.md)、[macOS](../reference/macos-verification-2026-12-03.md)、[Linux](../reference/linux-verification-2026-12-03.md)

## 下一步

- [安装FinShield](../getting-started/install.md)
- [动手体验防护](../getting-started/demos.md)
- [和内置沙箱、Docker、模型网关怎么选](selection-guide.md)
- [接入自己的命令或应用](../development/integration-guide.md)
- [了解安全原理](../architecture/README.md)

图解见[整体介绍](finshield.html)
