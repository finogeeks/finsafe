# 安全原理与架构

[English](../../en/architecture/README.md) · [文档首页](../README.md)

从具体问题理解安全机制，再回到配置和操作指南。机制说明、已发布入口和某次实测结果各有范围，阅读时核对所用平台、版本与接入方式。

## 沿执行链确认边界 {#execution-boundaries}

接收任务的 UI、执行任务的 Host 和授权远端操作的服务，可能使用不同进程与身份。下图说明已文档化的 Windows DSH/OpenCode 插件模型中的边界，不是新的 SDK 契约，也不代表每条箭头均已实测。下文链接的公开插件设计说明 Host/Main 分离；[插件默认值](../protection/defaults.md)与[兼容记录](../agents/compatibility.md)说明版本和配置限制。

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 15, 'rankSpacing': 25, 'padding': 8, 'wrappingWidth': 110}}}%%
flowchart TD
    UI[桌面 UI / Main] -->|任务| H
    subgraph P[选定的受保护执行边界]
        H[Agent 执行 Host] --> T[本地工具]
        T --> C[子进程及后代进程]
        H --> LM[在此边界内启动的本地 MCP]
    end
    T -->|文件与系统操作| OS[操作系统执行有效策略]
    C --> OS
    LM --> OS
    H -->|IPC 或请求| EXT[独立 MCP / 浏览器 / 宿主服务]
    EXT -->|自身身份与权限| S[外部服务]
    H --> N[选定的网络路径]
    C --> N
    LM --> N
    N -->|插件默认：宿主网络| S
    N -.->|单独受支持的配置| I[代理 / Inspector]
    I --> S
    S --> AUTH[服务端授权]
```

方框表示通过选定保护入口进入的执行范围。需检查实际工具及其后代是否保留该边界，进程名或父 PID 本身不是验收证据。本地 MCP 服务只有在边界内启动并验证后，才属于方框内部。已运行的 MCP 服务、外部浏览器或远端工具保留自身权限。受保护客户端仍可能请求这些服务执行操作，客户端边界并不约束服务本身。方框之外的更新器或桌面 Main，不由 Host 的受保护状态覆盖。

| 边界 | 负责检查的组件与要核对的证据 |
| --- | --- |
| UI 到执行 Host | 接入的启动与保护状态，再检查实际允许／拒绝的工具操作。Agent 工具确认与 FinShield／操作系统授权是不同决定。 |
| Host、工具及后代访问本地资源 | 操作系统按有效文件、系统和资源策略执行限制。核对[配置生效](../protection/configuration.md)、[文件规则](../protection/file-access.md)及[Windows 桌面限制](../protection/windows-security.md)。可写目标仍可写。 |
| 进程到网络 | 选定网络模式及适用的平台控制。Windows 插件默认使用宿主网络；可选的 [WFP／代理路径](windows-network.md)需单独配置并验证实际流量。 |
| 请求到内容检查 | [Inspector](inspector.md)、支持的 TLS／协议解析及选定检测器；仅实际经过该路径的请求受到检查。 |
| 独立工具或远端 API | 其运营方与服务授权；需单独核对服务身份、令牌权限及操作结果，不能由本地保护推断。 |

macOS CLI 对应选定的 Seatbelt 启动；Linux CLI 对应可用的 bubblewrap／命名空间，以及依赖主机条件的 Landlock／seccomp／cgroup 控制。图示不表示各平台的子进程、UI、网络或记录行为相同。[平台记录](../protection/README.md#按平台查看防护范围)保留 macOS 可执行程序 0.11.48 与公开 Linux x64 0.11.48 的 Docker 结果，包括 Landlock 缺失及 Agent 验收不完整的限制。托管／SaaS 边界需依据实际交付的部署契约。

## 追踪数据、凭据与留存状态 {#data-flows}

下图描述可能的数据移动，不是始终启用的检查流水线。可选 Inspector 分支要求[网络与 PII](../protection/network-pii.md)中受支持的入口和配置；默认宿主网络插件不走该分支。

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 15, 'rankSpacing': 25, 'padding': 8, 'wrappingWidth': 110}}}%%
flowchart TD
    U[用户输入] --> A[Agent 上下文]
    F[文件] -->|获准读取| T[工具结果]
    X[独立 MCP / 浏览器结果] --> T
    T --> A
    A --> Q[模型请求]
    K[凭据 / 会话令牌] -->|客户端可用时| Q
    Q -->|宿主网络或其他未检查路径| M[模型 / 外部服务]
    Q -.->|已配置检查路径| I[Inspector 与选定检测器]
    I -->|获准发送原文或有效改写| M
    M --> R[响应]
    R --> A
    A -->|应用持久化| ST[Agent 会话 / 工作区]
    I -.->|启用留存时| L[本地请求 / 内容记录]
    T -.->|可用事件源| D[执行诊断]
```

| 数据或状态 | 谁负责检查，边界在哪里结束 |
| --- | --- |
| 手动输入 | 应用直接接收；文件拒绝规则不会清理输入。只有在被覆盖的模型外发请求上，选定当前文本才可能受到检查。 |
| 文件内容与工具结果 | 操作系统文件规则决定本地读取。可读内容进入工具结果或上下文后，发送行为需由外发策略处理。独立 MCP／浏览器内容不继承客户端文件策略。 |
| 模型请求 | 网络控制决定可达目标；Inspector 与选定检测器检查支持的当前文本。[文本协议](../protection/network-pii.md)不普遍覆盖早期历史、图片、不透明块和任意上传。 |
| 模型响应 | 供应商将内容返回客户端与上下文。外发 PII 流程不能证明所有响应均被清理或提示注入均被阻止；后续工具操作仍需自身执行边界。 |
| 凭据与已认证会话 | 文件策略可拒绝凭据路径，但不会移除已通过环境变量、输入、上下文或服务会话传入的秘密。远端服务检查令牌／账户权限；这些本地入口尚无通用凭据注入配置依据。 |
| Agent 会话与工作区 | Agent／应用负责持久化，获准的文件写入仍可执行。[停止执行](../protection/lifecycle.md)不会删除全部文件，也不会撤销第三方会话／令牌。 |
| 日志与留存内容 | 启用的数据源决定记录范围。Inspector 留存可能在外发脱敏后仍保留原文，操作方需控制记录访问与留存。CLI 诊断不是完整对话记录，见[记录与证据限制](../protection/records.md)。 |

在工作负载外注入凭据、按身份决定请求和动态调整出口策略，是有用的[参考设计](https://blog.cloudflare.com/sandbox-auth/)。它们不能证明 FinShield 已交付凭据代理、租户隔离或方法／路径权限接口。验证真实流向时，用合成数据记录发出请求的进程、入口／版本、有效配置、选定路径和接收端结果；缺少覆盖证据的部分仍标为未验证。

## 安全原理

| 主题 | 要回答的问题 |
| --- | --- |
| [Windows 网络隔离与 WFP](windows-network.md) | 谁的连接受限制，WFP 与代理分别做什么，如何验证？ |
| [Windows 桌面交互与 Job UI](windows-job-ui.md) | 哪些交互受限，兼容性选择改变什么，如何检查有效值？ |
| [Inspector 网络与内容检查](inspector.md) | 哪些请求被检查，证书和原文如何处理，失败时发生什么？ |

使用效果见[Windows 系统与桌面防护](../protection/windows-security.md)、[网络访问与 PII](../protection/network-pii.md)。操作入口见[开发与集成](../development/README.md)和[高级配置与 CLI 参考](../reference/cli-configuration.md)。

## 插件架构

以下设计来自公开集成包，保留各页记录的版本范围和验收限制。它们用于解释现有插件，不自动构成通用宿主 SDK 的完整接入契约。

- [DSH 插件架构](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/DESIGN.md)
- [OpenCode 插件架构](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/DESIGN.md)

## 产品图解与平台边界

- [Windows](../overview/windows.html)
- [Linux / macOS](../overview/linux-macos.html)
- [FinShield](../overview/finshield.html)
- [产品机制与测评资料（历史）](../reference/whitepaper.md)

## 插件协议与集成

- [PII 插件协议](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md)
- [PII 插件集成](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/integration.md)
