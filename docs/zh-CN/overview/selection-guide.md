# 如何选择 FinShield、内置沙箱、容器与网关

[English](../../en/overview/selection-guide.md) · [产品概览](README.md) · [Windows 测评](README.md#测评结果)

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
