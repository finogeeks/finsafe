---
pageType: capability
aside: false
pageClass: fs-architecture-page
---

# Agent 沙箱原理：FinShield 安全机制与架构

<a id="安全原理与架构"></a>

FinShield通过操作系统机制限制Agent执行进程的资源访问；文件权限、网络连接和请求内容检查各有自己的生效条件。这里覆盖Windows x64版（0.11.87），以及macOS arm64和Linux x86_64命令行版（0.11.48）。架构图标出受保护的进程、请求路径与外部服务边界。

[English](../../en/architecture/README.md) · [文档首页](../README.md)

## 交互式产品架构图 {#interactive-architecture}

图中同时展示执行边界、文件检查和网络路径，光点沿请求方向流动。点击组件可打开对应说明，也可放大查看。

<ProductArchitecture />

## 各平台如何执行策略

| 平台 | 机制 | 限制哪些操作 | 生效条件 |
| --- | --- | --- | --- |
| Windows | [AppContainer](../protection/windows-security.md) | 限制对文件、注册表项和其他进程的访问 | Windows 根据 AppContainer 令牌和目标对象的访问规则判断权限 |
| Windows | [Job 对象与 UI 限制](windows-job-ui.md) | 限制剪贴板和窗口操作，也可限制内存和进程数 | 进程加入 Job，启用对应的 UI 限制或设置资源配额 |
| Windows | [WFP 与代理](windows-network.md) | WFP 限制直连，代理检查请求的目的地 | AppContainer 网络规则已获授权，并启用代理模式；插件默认使用宿主网络 |
| macOS | [Seatbelt](../overview/linux-macos.md) | 限制文件、进程和网络操作 | 系统通过 `sandbox-exec` 应用所选策略 |
| Linux | [bubblewrap 与命名空间](../overview/linux-macos.md) | 隔离文件系统挂载视图，选用 `network: none` 时也隔离网络 | bubblewrap 可用，主机允许使用命名空间，辅助程序与版本匹配 |
| Linux | [Landlock](../overview/linux-macos.md) | 阻止读取策略许可范围以外的文件 | 内核支持 Landlock，且配有版本匹配的 Landlock 辅助程序 |
| Linux | [seccomp](../overview/linux-macos.html) | 过滤特定的系统调用 | 内核支持 seccomp 过滤 |
| Linux | [cgroup v2](../protection/resource-limits.md) | 限制内存用量、任务数和 CPU 时间 | 已设置配额，且主机已委派相应的 cgroup v2 控制器 |

## 执行边界 {#execution-boundaries}

下图是 Windows 上 DSH 和 OpenCode 插件的执行模型。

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

方框内是受保护的执行进程（Host），以及在同一沙箱内运行的工具、后代进程和本地 MCP 服务。已经在运行的 MCP 服务、浏览器或远程工具仍使用自己的权限。桌面主进程（Main）和更新程序在沙箱外运行。

在 macOS 和 Linux 上，用户从终端调用 `finsafe run`，按所选策略启动命令。

```mermaid
%%{init: {'flowchart': {'nodeSpacing': 15, 'rankSpacing': 25, 'padding': 8, 'wrappingWidth': 110}}}%%
flowchart TD
    T[终端] --> R[finsafe run]
    R --> C[沙箱中的命令]
    C --> P[子进程]
    R -->|应用| OS[操作系统策略]
    OS -->|约束| C
    OS -->|选择网络模式| N[网络路径]
    C --> N
    P --> N
```

| 边界 | 谁来检查 |
| --- | --- |
| 桌面 UI 向 Host 交付任务 | 插件报告 [Host 的保护状态](../protection/defaults.md)。工具实际获准或被拒绝的操作能反映其权限。 |
| Host、工具及后代进程访问本地资源 | 操作系统按[已生效的策略](../protection/configuration.md)检查访问权限。 |
| 进程连接网络 | 连接受所选网络模式控制。Windows 插件默认使用[宿主网络](windows-network.md)。 |
| 请求进入内容检查 | [Inspector](inspector.md) 把支持的请求文本交给选定的检测器。检查 HTTPS 还需要客户端信任检查证书。 |
| 调用独立工具或远程 API | 独立工具以自己的权限执行操作。[远程服务](../protection/network-pii.md#凭据与服务端授权)根据已认证账户的权限决定是否放行。 |

## 数据、凭据与记录 {#data-flows}

内容检查是可选的请求路径，Windows 上的 DSH 和 OpenCode 插件默认关闭这项检查。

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

| 数据或状态 | 谁负责检查，检查到哪一步 |
| --- | --- |
| 手动输入的文字 | 应用直接接收用户输入。手动输入不经过文件读取检查，只有请求进入外发检查路径，检测器才会检查选中的文本。 |
| 文件内容与工具结果 | 工具读取文件时，操作系统检查权限。读到的文字进入工具结果后，能否发送取决于外发策略。 |
| 模型请求 | 网络规则控制可连接的目的地。走内容检查路径时，检测器处理本次输入中选定的文本。 |
| 模型响应 | 模型服务将响应返回给应用。外发检查只处理请求；如果响应触发工具调用，执行工具时仍要单独检查权限。 |
| 凭据与已认证会话 | 文件规则决定进程能否读取凭据文件。已有令牌或会话能执行哪些操作，由远程服务决定。 |
| Agent 会话与工作区 | 应用可以在允许写入的位置保存会话数据。[停止执行](../protection/lifecycle.md)后，清理工作区和撤销令牌仍需分别处理。 |
| 日志与留存内容 | [诊断记录](../protection/records.md)中有哪些事件，取决于启用了哪些数据源。启用原文留存时，即使外发文本已脱敏，Inspector 仍可保留原文。 |

在这些入口中，FinShield 可以限制进程读取[凭据文件](../protection/network-pii.md#凭据与服务端授权)，现有文档没有给出替换或注入凭据的配置方式。

> **限制**
>
> - macOS 上的 `run` 能按时终止任务，但受测程序的内存用量和进程数都超过了设定值。如果任务依赖内存或进程数上限，请先用规模可控的负载验证。见 [macOS 验证记录](../reference/macos-verification-2026-12-03.md)。
> - 在缺少 Landlock 的环境中，公开发布的 Linux x64 命令行版读到了策略未列出的凭据文件。依赖读取限制前，先确认 Landlock 可用，再用未列入策略的路径验证。见 [Linux 文件访问记录](../reference/linux-verification-2026-12-03.md)。
> - Linux x64 公开版的记录涵盖 Docker 中的命令行检查，尚无完整的 Agent 任务结果。评估 Agent 时，请在目标主机上验证整个任务。见 [Linux Agent 验证记录](../reference/linux-verification-2026-12-03.md)。

## 延伸阅读

| 主题 | 平台 | 页面 |
| --- | --- | --- |
| 网络连接 | Windows | [Windows 网络隔离与 WFP](windows-network.md) |
| 桌面交互 | Windows | [Job UI 限制](windows-job-ui.md) |
| 内容检查 | Windows | [Inspector 请求处理](inspector.md) |
| 系统访问 | Windows | [系统与桌面防护](../protection/windows-security.md) |
| 外发请求 | 全部平台 | [网络访问与 PII](../protection/network-pii.md) |
| 接入方式 | 全部平台 | [开发与集成](../development/README.md) |
| 命令行设置 | Windows | [高级配置与 CLI 参考](../reference/cli-configuration.md) |
| DSH 桌面插件 | Windows | [DSH 架构设计](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/DESIGN.md) |
| OpenCode 桌面插件 | Windows | [OpenCode 架构设计](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/DESIGN.md) |
| 平台图解 | Windows | [Windows 产品图解](../overview/windows.html) |
| 平台图解 | macOS 和 Linux | [Linux 与 macOS 产品图解](../overview/linux-macos.html) |
| 产品图解 | 全部平台 | [FinShield 产品图解](../overview/finshield.html) |
| 历史测评 | Windows | [产品机制与测评资料](https://github.com/finogeeks/finsafe/blob/f7f9c4194cf0188d8b9e9990551a04f124a62ee1/docs/zh-CN/reference/whitepaper.md) |
| PII 扩展协议 | Windows | [插件协议](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md) |
| PII 扩展验证 | Windows | [插件集成](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/integration.md) |
