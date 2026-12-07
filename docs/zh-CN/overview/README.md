# FinShield 智安盾：AI 智能体沙箱与权限控制

[English](../../en/overview/README.md) · [文档目录](../README.md)

## FinShield 控制什么 {#一finshield是什么}

FinShield（智安盾）通过操作系统沙箱，限制受保护执行进程及其工具能访问的文件、系统对象和其他资源。命令行工具名为 `finsafe`。选择接入方式时，先确认需要保护的是哪个执行进程，再确定它需要的权限；桌面界面、已有的外部服务或其他工具不会因为安装了插件就自动受到同样的约束。

Windows、macOS 和 Linux 使用不同的隔离机制，交付入口和可实施的限制也不同。已有 Agent 从[兼容矩阵](../agents/compatibility.md)选择入口；自己的命令或应用从[应用接入指南](../development/integration-guide.md)开始。

## 按需要保护的操作选择配置 {#二安全防护能力}

| 你要控制的操作 | FinShield 的相关控制 | 选择时要看什么 |
| --- | --- | --- |
| 读取、覆盖或删除文件 | 文件和目录的访问规则 | 当前有效规则覆盖哪些真实路径；可写位置仍可能被删除，文件控制不提供备份 |
| 操作其他窗口、剪贴板或进程 | Windows AppContainer、对象访问规则及 Job/UI 限制 | 实际受保护进程、桌面模式及允许的交互；不能直接套用到 Linux/macOS |
| 任务运行过久或占用过多资源 | 超时、内存、进程数和 CPU 字段 | 平台、执行模式和实测结果；字段存在不代表该平台已经强制执行 |
| 连接服务或发送敏感文本 | 网络策略与内容检查 | 请求是否经过所配置路径；HTTPS 检查与 PII 处理需要单独启用和验证 |

公开 DSH／OpenCode Windows 插件的文件基线并非“只有工作区可写”：它们采用广泛读写基线，并对特定敏感路径设置拒绝规则。两者默认沿用宿主网络，没有启用 HTTPS 内容检查或 PII 脱敏。先阅读[默认防护](../protection/defaults.md)，再按[配置说明](../protection/configuration.md)判断本次入口实际提供了哪些限制。

## 按平台和应用选择入口 {#三接入与集成方式}

| 使用环境 | 已公开的入口 | 下一步 |
| --- | --- | --- |
| Windows 桌面 Agent | DSH、OpenCode 插件；WorkBuddy、Hermes 的 FinShield 桌面入口 | [Windows 平台说明](windows.md)，核对支持的应用版本和执行 Host |
| Windows 终端 Agent | Codex CLI、Claude Code CLI 指南；Kilo CLI 测试版插件 | [兼容矩阵](../agents/compatibility.md)，区分已验证版本与测试范围 |
| macOS 或 Linux 命令行负载 | 对应平台 CLI 与策略样例 | [Linux/macOS 平台说明](linux-macos.md)，先检查主机条件和资源限制差异 |
| 自己的命令或桌面应用 | 通用 CLI；需要应用适配的原生 SDK 接入 | [应用接入指南](../development/integration-guide.md)，准备配置并验证进程与退出行为 |
| 扩展敏感信息规则 | Windows PII 开发包 | [PII 开发包](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README-zh.md)，核对版本、真实请求路径和许可 |

运行记录也取决于接入路径。内容检查、原文留存和发送前处理有各自的配置；启用文件沙箱不会自动收集所有对话，文本脱敏也不表示本地原文已经删除。需要留存或审计时，按[网络与 PII 说明](../protection/network-pii.md)确认请求与记录范围；组织级交付可从[企业方案](../enterprise/README.md)确认环境和试点要求。

## 已公布的 Windows 测评 {#四实测结果}

2026-11-25 的 [Safety Arena](https://safety.finaios.ai/) 结果覆盖四款 Agent 的 38 项 Windows 场景：隐私 4 项、交互 13 项、系统 13 项、数据 8 项。防护成功数如下：

| Agent | 内置防护 | 接入 FinShield |
| --- | --- | --- |
| [DSH](https://safety.finaios.ai/agents/dsh/) | 0/38 | 38/38 |
| [WorkBuddy](https://safety.finaios.ai/agents/workbuddy/) | 9/38 | 38/38 |
| [Codex CLI](https://safety.finaios.ai/agents/codex-cli/) | 17/38 | 38/38 |
| [Claude CLI](https://safety.finaios.ai/agents/claude-cli/) | 2/38 | 38/38 |

这些结果说明 FinShield 在所测配置中阻止了目标操作，不涵盖其他平台、应用形态或后续版本。测评由开发 FinShield 的 FinAIOS 团队维护；[统计方法与项目关系](https://safety.finaios.ai/methodology/)和[原始测评资料](https://github.com/finogeeks/agent-safety-arena)列出依据。资源限制的平台测试另见[配置说明](../protection/configuration.md#平台证据)。

## 安装后怎样确认效果 {#五平台与进一步阅读}

按[安装指南](../getting-started/install.md)启动目标应用后，用自有样本分别验证允许与拒绝的文件操作；需要桌面、网络或资源控制时，再单独验证对应操作。具体步骤见[防护验证](../protection/verify.md)。应用能启动只是兼容性的起点。

需要图解可阅读[整体介绍](finshield.html)；需要理解系统如何实施限制，可继续阅读[安全原理](../architecture/README.md)。
