---
pageType: article
---

<a id="agent-已有内置沙箱还可能需要哪些保护"></a>

<a id="已有内置沙箱还需要什么保护"></a>

<a id="claude-code-内置沙箱保护范围文件工具mcp-与外部服务"></a>

# Claude Code 内置沙箱保护了什么？

[English](../../en/blog/built-in-sandbox-boundaries.md)

Claude Code 的内置 Shell 沙箱限制命令及其子进程。文件工具、本地 MCP 服务和 hooks 在这个 Shell 边界之外运行。要判断任务是否还需要外层 FinShield 沙箱，先找到实际执行操作的进程，再核对这个入口支持的控制。

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

<a id="具体案例claude-code-本地-shell-沙箱"></a>

## 本地Claude Code CLI把谁放进沙箱？

这里讨论的是2026年12月7日官方文档描述的本地CLI；Claude Desktop和托管云会话有自己的入口。当时的[公开更新日志](https://github.com/anthropics/claude-code/blob/2bc9f90a9b120b87be901fc32c371b59728655ce/CHANGELOG.md)从2.1.337开始。官方文档会更新，没有把每项设置都绑定到这个版本，这里也没有2.1.337安装后的验收结果。早期FinShield Arena记录中的Claude 2.1.314、macOS记录中的2.1.212，都要按各自版本看

按[Claude Code沙箱指南](https://code.claude.com/docs/en/sandboxing)，内置沙箱约束Shell命令和它启动的子进程。Claude自己的文件工具、网页工具、本地MCP服务和hooks在这个Shell边界之外。下面三张图按文档画出各平台的执行路径

<a id="macos-本地-cli"></a>

### macOS本地CLI

macOS通过`sandbox-exec`使用Seatbelt。命令及其子进程在Shell边界内，网络通过沙箱代理

```mermaid
flowchart LR
    A[Shell 边界外的 Claude Code CLI] --> S[Seatbelt 下的 Shell 命令]
    S --> C[被覆盖的命令子进程]
    S --> P[沙箱网络代理]
    A --> F[Shell 边界外的原生文件 / 网页工具]
    A --> M[Shell 边界外的本地 MCP / hooks]
    M -. 外部请求 .-> E[另有权限的浏览器 / 远端服务]
```

<a id="linux-和-wsl2-本地-cli"></a>

### Linux和WSL2本地CLI

Linux和WSL2需要`bubblewrap`和`socat`。Shell命令在bubblewrap和独立网络命名空间里运行，通过本地socket连接宿主代理

```mermaid
flowchart LR
    A[Shell 边界外的 Claude Code CLI] --> S[bubblewrap 下的 Shell 命令]
    S --> C[被覆盖的命令子进程]
    S --> N[独立网络命名空间]
    N --> P[经本地 socket 到宿主代理]
    A --> F[Shell 边界外的原生文件 / 网页工具]
    A --> M[另行授权的 MCP / hooks / 外部服务]
```

<a id="原生-windows-本地-cli"></a>

### 原生Windows本地CLI

原生Windows命令不受这套内置Shell沙箱约束；WSL2命令走的是上一种路径。独立组件[sandbox-runtime 0.0.83的源码](https://github.com/anthropics/sandbox-runtime/tree/0bbebed0aa9a8e628dc4df8bc30293550a1988eb)另有Windows本地账号、受限令牌和WFP实现说明。组件源码不能说明本地Claude Code已通过这个入口交付这些能力

```mermaid
flowchart LR
    A[原生 Windows 上的 Claude Code CLI] --> S[没有内置 Shell 隔离的命令]
    A --> F[文件工具 / MCP]
    S --> C[子进程]
    F -. 请求 .-> E[外部服务]
```

<a id="启用获准与被隔离是不同状态"></a>

## 看哪些设置，才能判断一次Shell调用的边界？

| 要查的设置 | 文档说明 |
| --- | --- |
| 沙箱是否启用 | [设置参考](https://code.claude.com/docs/en/settings-reference#sandbox-enabled)列出的默认值是`sandbox.enabled: false`。在支持的平台，用`/sandbox`或`sandbox.enabled: true`启用。如果沙箱不可用，默认的`failIfUnavailable: false`仍允许CLI继续启动 |
| 哪些命令实际受约束 | `allowUnsandboxedCommands`默认为`true`，权限流程可以处理沙箱外重试请求。设为`false`会移除这条重试路径。还要单独检查`excludedCommands`。审批模式决定何时提示，操作系统负责执行隔离 |
| 哪套设置生效 | 托管值可能优先于项目设置。核对实际会话的[设置范围与优先级](https://code.claude.com/docs/en/settings)，不要仅凭仓库内的文件判断 |
| 文件与网络 | 沙箱启用时，默认读取范围较广。可写位置包括工作目录、每用户临时目录和追加的目录，仍有受保护路径例外。代理按域处理网络，初始允许域名列表为空；其他主机怎样处理取决于权限模式 |
| 凭据 | 环境变量默认继承。[凭据设置](https://code.claude.com/docs/en/settings-reference#sandbox-credentials-files)支持为文件和环境变量显式配置拒绝或遮盖规则。要限制外部文件工具和接收服务账号，还要看它们自己的权限 |

逐条命令的沙箱与包住整个Claude进程的runtime、容器、虚拟机范围不同。后一种还可能约束文件工具、由它启动的MCP服务和hooks。已经运行的外部服务仍有自己的身份和权限。见官方[沙箱环境对比](https://code.claude.com/docs/en/sandbox-environments)

<a id="根据任务选择还缺什么控制"></a>

## 按实际任务查还缺哪些控制

**假设示例**：任务要编辑一份合成报告，再通过HTTP MCP服务发布。Shell沙箱可以限制生成报告的脚本。编辑文件的原生工具要看谁拥有本地写权限；远端发布服务要使用权限只覆盖预期目标的身份。报告里有敏感文本时，还要核对实际请求所用的策略

| 任务涉及什么 | 要核对哪个控制 |
| --- | --- |
| 文件与Git | 看原生文件工具、hook或MCP实际能写哪些文件，包括公共Git元数据。FinShield Windows插件面向执行Host，但默认可写范围较广。[跨worktree隔离](worktree-protection-boundaries.md)还缺直接记录 |
| 网络与内容 | 查谁发请求，以及获准访问的域名是否也允许接收这段文本。支持的内容检查路径需要另外配置。[插件默认的host网络](plugin-operation-coverage.md)不开内容检查。[PII交付记录](pii-detection-and-delivery.md)写明了真实Agent的HTTPS和PII覆盖缺口，核对办法见[敏感文本（PII）](../protection/pii.md) |
| 凭据 | 分别查密钥能否从文件或环境读取、请求中是否遮盖、外部工具能否访问。使用Agent支持的凭据控制，并限制服务身份的权限。FinShield公开记录没有通用凭据代理的验收。PII文本改写和凭据注入是两种操作 |
| 进程与资源 | 核对内存、进程数、时限和退出后的子进程。[资源记录](../protection/resource-limits.md)中，Windows 0.11.84测到了Job内存、进程数限制和超时，所测入口没有执行CPU配额。macOS 0.11.48超过了所配内存和进程数。Linux结果取决于记录中的Docker和cgroup条件。要分别看平台和入口 |
| 桌面与设备 | 浏览器、屏幕、剪贴板或其他应用可能在Shell边界外。Windows的[AppContainer和Job/UI](../protection/windows-security.md)只约束所覆盖进程的指定操作。摄像头、输入和其他UI路径还要各自确认 |
| 外部服务 | 已获准的浏览器、MCP、守护进程或API可能用另一账号执行操作。要在服务端限制账号、资源和授权。本地进程隔离不会撤销远端权限，也管不到独立运行的服务 |

同一份文本从本地文件进入模型请求时，见[文件权限与内容检查](file-permissions-and-content-inspection.md)。判断接收方拿到数据后能做什么，见[网站限制](website-restrictions-and-disclosure.md)

<a id="已有-finshield-记录不能证明组合保护"></a>

## 两套沙箱一起工作，要有什么证据？

[执行边界记录](../reference/execution-boundaries-2026-12-07.md)盘点了现有证据。[AppContainer](appcontainer-child-processes.md)和[Git Bash](msys-git-bash-compatibility.md)记录的是FinShield 0.11.72在各自运行时和授权条件下的组件或完整任务。那里没有这套Claude内置配置和FinShield一起运行的结果

[macOS记录](../reference/macos-verification-2026-12-03.md)中，Codex 0.152.0在FinShield 0.11.48的host网络`run`入口完成了指定任务。那次运行绕过了Codex自己的审批和沙箱，只有外层沙箱处于测试范围。Claude 2.1.212打印了版本却没有登录成功。[Windows受保护的Codex任务](../reference/windows-verification-2026-12-03.md)在工具工作前鉴权失败。[公开Linux x64记录](../reference/linux-verification-2026-12-03.md)的环境没有Landlock，也没有得到已鉴权的Agent任务结果

[Kudelski的文章](https://kudelskisecurity.com/research/sandboxing-coding-agents)给出了评估维度，作者明确排除逃逸测试和安全审计结论。它没有给FinShield排名，具体Agent的能力还要读对应的官方文档。[Sorami的研究](https://sorami.com.au/research/nvidia-openshell-agent-sandbox-test/)把正常对照和偏差归到OpenShell 0.1.2。[Cloudflare的设计](https://blog.cloudflare.com/sandbox-auth/)区分工作负载、凭据提供者与接收服务。这些资料可以帮助选检查项；FinShield的凭据接口和双沙箱组合仍需各自的交付和运行依据

Windows 原生 CLI 的进程接入见[Claude Code 个人版指南](../agents/claude.md)，其他平台和形态先查[兼容范围](../agents/compatibility.md)。用自己的临时文件，按[防护自检](../protection/verify.md)分别核对允许写入、只读编辑和禁止读取；涉及发送时，另查实际工具进程和接收结果。现有记录没有这套 Claude Shell 配置与 FinShield 一起运行的组合试验。
