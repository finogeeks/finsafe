# FinShield 智安盾：AI 智能体沙箱与权限控制

[English](../../en/overview/README.md) · [文档目录](../README.md)

## 一、FinShield是什么

FinShield（智安盾）是一款面向 AI 智能体（Agent）的操作系统级沙箱与安全防护产品，支持 Windows、macOS 和 Linux，控制受保护执行进程及其工具的访问权限。企业还可使用数据收集能力，留存对话、工具调用和处理结果。命令行工具的名称是 `finsafe`。

FinShield通过各平台的原生安全机制实施隔离与权限控制，围绕隐私、交互、系统和数据安全，约束智能体及其工具的访问与操作，降低越权访问、误操作和任务失控带来的风险。同时，FinShield收集对话、工具调用和处理结果等运行过程数据，保留业务上下文，支持留存与查询追溯，帮助企业积累和管理业务数据资产。

## 适合哪些人和任务？

当受支持的本地 Agent 需要运行工具，同时需要明确文件、桌面资源或系统操作的访问边界时，可以选择 FinShield。开发者可保护编程工作区，桌面用户可约束受支持的 Agent 执行，管理员可评估实际交付的托管接入。先查[平台与入口矩阵](../agents/compatibility.md)，再核对[有效默认值](../protection/defaults.md)。桌面窗口、CLI 和 IDE 扩展是不同入口。

Windows 使用 AppContainer 和适用的 Job/UI 控制；macOS 使用 Seatbelt；Linux 依赖可用的命名空间、bubblewrap、Landlock、seccomp 和 cgroup 支持。[平台对照](../protection/README.md#按平台查看防护范围)保留 12 月 3 日的独立记录：Windows 插件配置 0.11.85，macOS/Linux 归档 v0.11.85 中的可执行程序 0.11.48，以及单独的 Linux aarch64 CLI 0.9.105。这些记录有明确范围，不能证明所有平台的全部控制均有效。

FinShield 可与 Agent 自身的审批和沙箱配合。评估时仍需考虑 Agent 检查、操作系统权限和远端服务权限，它们分别决定不同操作。容器可提供独立执行环境，模型网关处理经其路由的模型请求；仅有这种部署关系，不能证明外部浏览器或 MCP 服务受到保护。选择组合前，先沿[执行链与数据路径](../architecture/README.md#execution-boundaries)确认边界。

## 二、安全防护能力

FinShield围绕隐私、交互、系统和数据建立安全防护。隐私防护约束摄像头、麦克风和屏幕访问，降低隐私泄露风险；交互防护限制或隔离窗口、键鼠和剪贴板操作，减少对用户工作环境的干扰；系统防护限制系统配置修改、跨进程操作和资源使用，降低系统受损与业务中断风险；数据防护控制文件与目录的访问权限，保护业务资料免遭越权读取、修改和删除。

在支持的网络与内容检查配置中，FinShield 可控制智能体访问的域名与 IP，拦截未经授权的网络请求，并对受控请求中的可解析内容进行 PII（个人身份信息）检测，支持告警、阻断和单次审批。已发布的 DSH 和 OpenCode Windows 插件默认使用宿主网络，不启用 HTTPS 内容检查或 PII 脱敏，具体要求见[网络访问与 PII](../protection/network-pii.md)。

## 三、接入与集成方式

FinShield独立于具体Agent和模型供应商，为不同智能体提供统一的安全防护与数据收集能力，支持零侵入纳管和沙箱SDK集成两种接入方式。

- **零侵入纳管**：无需修改 Agent 源码，可通过 Windows 插件接入 [OpenCode Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md) 和 DSH Desktop，通过 FinShield 桌面入口启动 WorkBuddy 或 Hermes Desktop，或按文档使用 Codex、Claude 的 CLI 接入。[兼容矩阵](../agents/compatibility.md)列出实际交付入口、配套版本和测试版范围。
- **沙箱SDK集成**：面向自研Agent与应用开发，开发者可在自身应用中集成沙箱能力，管理Agent及其工具的执行权限和资源访问，将安全防护集成到自有产品与业务流程中。

## 四、实测结果

截至2026年11月25日，Finogeeks的 [Safety Arena](https://safety.finaios.ai/) 已在Windows平台公布四款Agent的38项场景对照测评，覆盖隐私安全4项、交互安全13项、系统安全13项和数据安全8项。各Agent的防护成功数如下：

- **[DSH](https://safety.finaios.ai/agents/dsh/)**：内置防护0/38项；接入FinShield后38/38项。
- **[WorkBuddy](https://safety.finaios.ai/agents/workbuddy/)**：内置防护9/38项；接入FinShield后38/38项。
- **[Codex CLI](https://safety.finaios.ai/agents/codex-cli/)**：内置防护17/38项；接入FinShield后38/38项。
- **[Claude CLI](https://safety.finaios.ai/agents/claude-cli/)**：内置防护2/38项；接入FinShield后38/38项。

测评由开发 FinShield 的 FinAIOS 团队维护。[统计方法与项目关系](https://safety.finaios.ai/methodology/)及[原始测评资料](https://github.com/finogeeks/agent-safety-arena)提供了结果的来源。

测评显示，上述Agent的内置防护在Windows上仍存在安全缺口：文件访问限制未能同时覆盖隐私访问、桌面交互和系统操作，部分高风险操作在用户确认放行后仍可执行。接入FinShield后，四款Agent在本次38项场景中均实现防护，补充了原有安全控制未覆盖的操作边界。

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

## 五、平台与进一步阅读

不同平台的执行边界、桌面能力和记录范围并不相同，按实际工作环境选择：

| 阅读入口 | 了解什么 |
| --- | --- |
| [Windows 能力](windows.md) | Windows 上的交互、系统与资料防护，以及运行记录 |
| [Linux/macOS 能力](linux-macos.md) | 对应平台的原生隔离、接入条件和能力差异 |
| [默认防护与配置](../protection/README.md) | 当前入口默认启用的保护、仍允许的操作及验证方法 |

需要图解可阅读[整体介绍](finshield.html)；技术机制见[安全原理](../architecture/README.md)。实际接入以[兼容矩阵](../agents/compatibility.md)中的平台、形态和版本范围为准。
