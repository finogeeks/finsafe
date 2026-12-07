# FinShield 智安盾：AI 智能体沙箱与权限控制

[English](../../en/overview/README.md) · [文档目录](../README.md)

## FinShield 控制什么 {#一finshield是什么}

FinShield（智安盾）通过操作系统沙箱，限制受保护执行进程及其工具能访问的文件、系统对象和其他资源。命令行工具名为 `finsafe`。选择接入方式时，先确认需要保护的是哪个执行进程，再确定它需要的权限；桌面界面、已有的外部服务或其他工具不会因为安装了插件就自动受到同样的约束。

Windows、macOS 和 Linux 使用不同的隔离机制，交付入口和可实施的限制也不同。已有 Agent 从[兼容矩阵](../agents/compatibility.md)选择入口；自己的命令或应用从[应用接入指南](../development/integration-guide.md)开始。

## 适合哪些人和任务？

当受支持的本地 Agent 需要运行工具，同时需要明确文件、桌面资源或系统操作的访问边界时，可以选择 FinShield。开发者可保护编程工作区，桌面用户可约束受支持的 Agent 执行，管理员可评估实际交付的托管接入。先查[平台与入口矩阵](../agents/compatibility.md)，再核对[有效默认值](../protection/defaults.md)。桌面窗口、CLI 和 IDE 扩展是不同入口。

Windows 使用 AppContainer 和适用的 Job/UI 控制；macOS 使用 Seatbelt；Linux 依赖可用的命名空间、bubblewrap、Landlock、seccomp 和 cgroup 支持。[平台对照](../protection/README.md#按平台查看防护范围)保留 12 月 3 日的独立记录：Windows 插件配置 0.11.85，macOS/Linux 归档 v0.11.85 中的可执行程序 0.11.48，以及单独的 Linux aarch64 CLI 0.9.105。这些记录有明确范围，不能证明所有平台的全部控制均有效。

FinShield 可与 Agent 自身的审批和沙箱配合。评估时仍需考虑 Agent 检查、操作系统权限和远端服务权限，它们分别决定不同操作。容器可提供独立执行环境，模型网关处理经其路由的模型请求；仅有这种部署关系，不能证明外部浏览器或 MCP 服务受到保护。选择组合前，先沿[执行链与数据路径](../architecture/README.md#execution-boundaries)确认边界。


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

## 按任务选择控制方案 {#choose-controls}

本地编程先确认 Agent 内置边界是否覆盖任务使用的全部工具；需要 FinShield 的本地控制时，再选择受支持的接入。可复现的服务器作业应评估容器或虚拟机及其挂载、权限和出口。需要观察模型请求时，在执行控制之外评估模型网关。访问远程仓库或邮件时，无论是否使用本地沙箱，都需配置服务身份和权限。

本节是选择指南，不是产品排名或新基准测试。**产品文档／配置**说明交付与默认值，**实测记录**证明指定结果，**厂商文档**解释其他系统，**设计判断**指出待评估的工作。下表中的运行成本是规划因素，不是实测价格或性能。

| 方案与来源类型 | 范围、网络与凭据 | 兼容性、审计与运维工作 |
| --- | --- | --- |
| FinShield 本地入口——[产品配置与实测记录](../protection/README.md) | 受保护执行及已配置资源；DSH/OpenCode Windows 默认使用宿主网络。凭据路径拒绝、凭据注入和服务授权是不同控制。 | 核对具体 Agent／平台入口。[记录](../protection/records.md)取决于启用的数据源。需安排配置生效、兼容检查和升级验证；没有跨平台成本排名。 |
| Agent 内置沙箱——需按厂商／版本评估；Windows 观察见本页实测结果 | 覆盖 Agent 文档规定的执行路径；需核对工具、网络和秘密数据的范围，审批是另一项决定。 | 核对已装 Agent 的文档和实际子进程／MCP 路径，保留自身日志并在升级后重测。逐 Agent 配置的工作量是设计考虑，不代表所有产品都有同一能力缺口。 |
| Docker Engine 容器——[厂商文档](https://docs.docker.com/engine/security/) | 命名空间和 cgroup 约束容器进程；挂载、权限和 daemon 访问影响隔离，出口与凭据需单独配置。本行不是 Docker Sandboxes 微虚拟机验收。 | 核对依赖与宿主集成，安排镜像／运行时维护和日志收集；容器日志不能证明模型载荷已被检查。 |
| 操作系统对象权限——[Microsoft 文档](https://learn.microsoft.com/en-us/windows/security/identity-protection/access-control/access-control) | Windows ACL 按身份控制对象访问，不分类模型文本，也不定义远端 API 权限。 | 可作为相关进程的基础控制；对象审计需配置。安排身份与权限维护；这些 Windows 细节不是 macOS/Linux 操作流程。 |
| 模型网关——[Cloudflare 厂商文档](https://developers.cloudflare.com/ai-gateway/) | 经其路由的模型流量可使用日志、缓存和速率控制；本地文件／进程及绕过网关的请求需另行控制。 | 核对供应商／API 兼容、路由和日志留存，安排网关运维与服务费用；本次没有价格或延迟对比。 |

[Kudelski 沙箱对照](https://kudelskisecurity.com/research/sandboxing-coding-agents)提供网络、凭据和资源限制等评估维度。作者描述的是短期 Linux 使用，明确未做逃逸测试或安全审计；其评分不是 FinShield 证据。[Cloudflare Sandbox auth 文章](https://blog.cloudflare.com/sandbox-auth/)展示按目标注入凭据、按身份决策和动态调整出口规则。本节将其作为**参考设计**，不视为已交付的 FinShield 配置选项。现有证据见[网络、凭据与服务授权说明](../protection/network-pii.md)。

采用组合前，记录平台、产品与 Agent 版本、启动入口、有效策略、主机前提及要检查的允许／拒绝操作。按[自检指南](../protection/verify.md)区分产品控制效果与完整 Agent 任务覆盖。所需组合尚未验证时，应在选择中保留该缺口，不能用其他平台结果代替。


需要图解可阅读[整体介绍](finshield.html)；需要理解系统如何实施限制，可继续阅读[安全原理](../architecture/README.md)。
