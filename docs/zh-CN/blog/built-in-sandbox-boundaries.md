# Agent 已有内置沙箱，还可能需要哪些保护？

[English](../../en/blog/built-in-sandbox-boundaries.md) · [技术博客](README.md)

**当任务使用了内置沙箱实际边界之外的文件、凭据、进程、桌面控制或服务时，额外保护才有具体用处。** 先明确所选 Agent 已约束什么，再补足某项未覆盖的操作；增加第二个产品，本身不能证明完整覆盖或嵌套兼容。

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

## 具体案例：Claude Code 本地 Shell 沙箱

本篇选择**本地 Claude Code CLI**，不讨论 Claude Desktop 或托管云会话。来源为 2026 年 12 月 7 日审阅的官方文档，以及[以 2.1.337 开头的公开 changelog 快照](https://github.com/anthropics/claude-code/blob/2bc9f90a9b120b87be901fc32c371b59728655ce/CHANGELOG.md)。官方文档持续更新，并未把每项设置绑定到该版本。这里比较文档描述的行为，不是安装后对 **2.1.337** 的验收；尤其不能反推旧 FinShield Arena 中 Claude **2.1.314** 或 macOS 记录中 **2.1.212** 的内置设置。

官方[沙箱指南](https://code.claude.com/docs/en/sandboxing)约束 Shell 命令及其子进程；内置文件、网页工具、本地 MCP 服务与 hooks 在该 Shell 边界之外运行。文档列出 macOS、Linux 和 WSL2 支持，原生 Windows 命令则不受此内置沙箱约束。以下是**文档机制示意图**，不是执行观察。

### macOS 本地 CLI

```mermaid
flowchart LR
    A[Shell 边界外的 Claude Code CLI] --> S[Seatbelt 下的 Shell 命令]
    S --> C[被覆盖的命令子进程]
    S --> P[沙箱网络代理]
    A --> F[Shell 边界外的原生文件 / 网页工具]
    A --> M[Shell 边界外的本地 MCP / hooks]
    M -. 外部请求 .-> E[另有权限的浏览器 / 远端服务]
```

### Linux 和 WSL2 本地 CLI

```mermaid
flowchart LR
    A[Shell 边界外的 Claude Code CLI] --> S[bubblewrap 下的 Shell 命令]
    S --> C[被覆盖的命令子进程]
    S --> N[独立网络命名空间]
    N --> P[经本地 socket 到宿主代理]
    A --> F[Shell 边界外的原生文件 / 网页工具]
    A --> M[另行授权的 MCP / hooks / 外部服务]
```

### 原生 Windows 本地 CLI

```mermaid
flowchart LR
    A[原生 Windows 上的 Claude Code CLI] --> S[没有内置 Shell 隔离的命令]
    A --> F[文件工具 / MCP]
    S --> C[子进程]
    F -. 请求 .-> E[外部服务]
```

操作系统机制分别是 macOS 上经 `sandbox-exec` 使用 Seatbelt，以及 Linux/WSL2 上的 bubblewrap 与网络命名空间。Linux/WSL2 需要 `bubblewrap` 和 `socat`；WSL2 不等于原生 Windows 进程入口。独立的公开 [sandbox-runtime 0.0.83 源码](https://github.com/anthropics/sandbox-runtime/tree/0bbebed0aa9a8e628dc4df8bc30293550a1988eb)另有 Windows 本地账号、受限令牌与 WFP 实现说明。该组件机制不能证明 Claude Code 内置入口已交付它。

## 启用、获准与被隔离是不同状态

官方[设置参考](https://code.claude.com/docs/en/settings-reference#sandbox-enabled)列出的默认值是 `sandbox.enabled: false`。在平台可用时，可通过 `/sandbox` 或 `sandbox.enabled: true` 启用。`failIfUnavailable` 默认为 `false`，请求使用沙箱本身不会要求不可用时启动失败。`allowUnsandboxedCommands` 默认为 `true`，允许通过权限流程请求在沙箱外重试；设为 `false` 会移除该重试路径，`excludedCommands` 仍需另行审阅。这些是文档设置，不是对用户机器的有效设置观察。

[设置范围与优先级](https://code.claude.com/docs/en/settings)同样重要，因为托管设置可能优先于项目设置控制会话。审批模式决定提示流程，不是操作系统隔离机制。官方[环境比较](https://code.claude.com/docs/en/sandbox-environments)区分逐命令边界与把整个 Claude 进程放进 runtime、容器或虚拟机。后者也可约束其文件工具、启动的 MCP 服务和 hooks；已经运行的外部服务仍保有自己的权限。

对于已启用的 Shell 沙箱，指南说明默认读取范围较广，允许写工作目录、每用户临时目录和增加的目录，但保留受保护路径例外；网络经代理按域名处理。允许域名初始为空，其他主机如何处理取决于权限模式。环境变量默认继承。当前[凭据设置](https://code.claude.com/docs/en/settings-reference#sandbox-credentials-files)支持显式文件及环境变量 deny、mask 规则，因此“内置沙箱不能保护凭据”并不准确。已配置的 Shell 规则仍不能证明外部文件工具或接收账号被覆盖。

## 根据任务选择还缺什么控制

| 任务边界 | 启用内置沙箱后仍需回答的问题 | 额外保护的具体作用与证据限制 |
| --- | --- | --- |
| 文件与 Git 状态 | 原生文件工具、hook 或 MCP 能否写入 Shell 无权写的位置？能否修改公共 Git 元数据？ | 对实际 I/O 进程施加边界可能有用。FinShield Windows 插件面向执行 Host，但默认可写基线较广；[跨 worktree 隔离仍未验证](worktree-protection-boundaries.md) |
| 网络与内容 | 哪个组件发送请求？获准目标是否也获准接收这些文本？ | 受支持的内容检查路径回答的是域名许可之外的问题。FinShield [插件默认 host 网络](plugin-operation-coverage.md)不会启用它；真实 Agent HTTPS/PII 缺口仍见 [PII 文章](pii-detection-and-delivery.md) |
| 凭据 | 密钥是否能从文件或环境读取、在请求中被遮盖，或由外部工具访问？ | 使用所选 Agent 支持的凭据控制，并限制服务身份权限。FinShield 公开材料没有通用凭据代理验收；PII 修改不等于凭据注入 |
| 进程与资源 | 是否需要限制内存、进程数或时限？退出时如何处理子进程？ | [FinShield 资源证据](../protection/resource-limits.md)包含 Windows 0.11.84 Job 内存、进程数和超时，但 CPU 配额未启用。macOS 0.11.48 超过配置的内存、进程数；Linux 结果依赖记录中的 Docker/cgroup 主机。不能推导通用配额或嵌套结果 |
| 桌面与设备 | 任务是否控制真实浏览器、屏幕、剪贴板或另一个应用？ | 本地 Shell 隔离不能证明已有桌面应用的权限。Windows [AppContainer 与 Job/UI 控制](../protection/windows-security.md)针对被覆盖进程的指定操作；历史效果不能证明所有摄像头、输入或 UI 路径 |
| 外部服务 | 获准的浏览器、MCP、守护进程或 API 能否使用另一身份在别处操作？ | 配置服务端账号、资源及授权。本地进程隔离不会撤销远端权限，也不会约束独立运行的服务 |

**假设示例：** 任务编辑合成报告，再通过 HTTP MCP 服务发布。Shell 沙箱可以约束生成报告的脚本，原生编辑器与远端发布服务则沿各自边界工作。覆盖编辑器的进程边界可以限制本地写入；发布服务仍需限定到预期目标的身份，敏感文本也需要有证据的请求策略。这是任务分析，不是经过测试的叠加配置。

已有[文件与内容文章](file-permissions-and-content-inspection.md)沿本地权限和模型请求追踪同一数据；[网站限制文章](website-restrictions-and-disclosure.md)区分目标访问和接收服务权限。

## 已有 FinShield 记录不能证明组合保护

[#127 边界审阅](../reference/execution-boundaries-2026-12-07.md)没有新增试验。[AppContainer](appcontainer-child-processes.md) 与 [Git Bash](msys-git-bash-compatibility.md)文章保留 FinShield **0.11.72**、组件与完整任务的区别，以及原来的授权、运行时条件；它们没有测试今天的 Claude 内置配置与 FinShield 组合运行。

[macOS 记录](../reference/macos-verification-2026-12-03.md)包含 **Codex 0.152.0** 经 FinShield **0.11.48** host 网络 `run` 完成的任务，已披露绕过 Codex 审批及内置沙箱的条件，不能证明两个活跃沙箱的嵌套。Claude **2.1.212** 打印版本成功，但登录失败。[Windows](../reference/windows-verification-2026-12-03.md) 受保护 Codex 任务在工具执行前鉴权失败；[公开 Linux x64](../reference/linux-verification-2026-12-03.md) 条件没有 Landlock，也没有已鉴权 Agent 任务。判断额外保护时应保留这些失败。

[#130 引用的 Kudelski 原文](https://kudelskisecurity.com/research/sandboxing-coding-agents)提供评估维度，不提供 FinShield 排名。作者明确排除逃逸测试和安全审计结论；其概括性的内置能力总结不能替代当前 Agent 官方文档。[Sorami OpenShell 研究](https://sorami.com.au/research/nvidia-openshell-agent-sandbox-test/)将对照和偏差归属到 OpenShell **0.1.2**。[Cloudflare Sandbox auth 设计](https://blog.cloudflare.com/sandbox-auth/)区分工作负载、凭据提供者和接收服务。它们都不能证明 FinShield 已交付相同凭据接口或当前 Agent 组合验收。

通过[规范接入指南](../agents/README.md)及[兼容矩阵](../agents/compatibility.md)，为实际任务和执行者选择控制。额外保护的价值应来自：其文档机制和限定范围证据，确实回答了某项未覆盖操作。兼容性、有效默认值与完整 Agent 结果仍是不同问题；这里没有通用排名或互相替代的保证。
