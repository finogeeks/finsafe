---
pageType: article
---

<a id="安装-finshield-插件后哪些操作受到保护"></a>

<a id="装了插件后哪些操作受保护"></a>

<a id="dsh-与-opencode-安全插件保护范围文件子进程和-mcp"></a>

# OpenCode 与 DSH 插件保护了哪些操作？

[English](../../en/blog/plugin-operation-coverage.md)

在 Windows 上，FinShield 插件把 OpenCode 和 DeepSeek Harness（DSH）运行工具的执行 Host 放进沙箱。每个工具使用实际执行进程的权限，独立浏览器和外部服务仍使用自己的权限。插件默认沿用宿主网络，文件保护不会自动限制上传。

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

实际接入时，在[DSH 介绍页](/zh-CN/agents/dsh.html)或[OpenCode 介绍页](/zh-CN/agents/opencode.html)比较插件与个人版，核对这次入口选择的安装和策略。用自己的临时文件按[防护自检](../protection/verify.md)验证，从工具结果和 Agent 外的文件内容两边核对。

<a id="从执行-host-开始理解保护范围"></a>

## 两个桌面插件保护哪个进程？

下面两张图按Windows插件0.11.87的[公开源码与包快照](https://github.com/finogeeks/finsafe/tree/a8a9dc5aa66df8cbdf761d327339f9a6931480bc)绘制。桌面窗口连接Host，独立更新器在AppContainer外协调原生组件安装和授权。这些组件不因为Host受保护就进入它的AppContainer。macOS、Linux和其他Agent要按各自的接入方式判断

<a id="windows-dsh-desktop"></a>

### Windows上的DSH Desktop

[DSH 插件参考](/zh-CN/agents/dsh-plugin.html)说明接入方式。本文引用的 Windows 快照条件是Windows x64、DSH `>=0.2.1-rc.5 <0.3.0`和Node `>=24.9.0`。[桌面入口](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/dsh/windows/src/desktop.js)加载DSH运行时，读取当前进程的令牌。[激活代码](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/dsh/windows/updater/common/activation.js)据此区分进程是否已在AppContainer里，还是需要先准备权限，再把启动交给受保护的Host

```mermaid
flowchart LR
    U[执行边界外的 DSH Desktop UI] --> H[DSH 执行 Host / Node 运行时]
    P[插件与普通更新器] -. 准备并观察 Host 身份 .-> H
    H --> F[若在 Host 内执行的原生文件工具]
    H --> S[Shell / PowerShell]
    S --> C[Python / Node / 构建子进程]
    H --> M[若在此启动的本地 stdio MCP]
    H -. 服务请求 .-> E[边界外的已有浏览器 / HTTP MCP]
    H -. 出站请求 .-> N[host 网络 / 外部 API]
```

准备好的FinShield策略约束Host和它所覆盖的子进程。原生文件工具如果在Host里打开文件，就直接用Host的权限，不必先启动PowerShell。如果别的进程打开文件，就要另查那个进程。源码说明了怎样选择Host；每个工具实际由谁执行，还要看对应操作，见[找到实际执行工具的进程](../agents/README.md#找到实际执行工具的进程)

<a id="windows-opencode-desktop"></a>

### Windows上的OpenCode Desktop

本文引用的 Windows 快照接入目标是 OpenCode Desktop/SDK 2.3.0，当前安装方式见[OpenCode 插件指南](/zh-CN/agents/opencode-plugin.html)。2.3.2另有一次安装后退出的记录，只涉及那次退出。[Host代码](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/opencode/windows/src/host.js)核对原生连接的Host PID和实际业务Host PID。状态查询会读取原生身份；查询失败时，返回结果没有保护状态字段。[桌面连接代码](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/opencode/windows/src/desktop.js)也允许复用服务，新窗口或新聊天仍可能连到原Host

```mermaid
flowchart LR
    U[沙箱外的 OpenCode Desktop Main / UI] --> H[已连接的执行 Host / 后端运行时]
    P[插件 / 原生启动交接] -. 保留 Main 并替换 Host .-> H
    H --> F[若在 Host 内执行的原生文件工具]
    H --> S[Shell]
    S --> C[工具子进程]
    H --> M[若在此启动的本地 stdio MCP]
    U -. 独立连接 .-> B[沙箱外的已有浏览器]
    H -. RPC .-> E[沙箱外的 HTTP MCP / 守护进程]
    H -. 出站请求 .-> N[host 网络 / 外部 API]
```

已连接的执行Host受保护，Desktop Main仍是普通进程。要确认策略修改对谁生效，先按[修改设置并生效](../protection/configuration.md#activation-scope)完成准备、退出重开，再检查实际进程和连接。单看状态指示，很难知道旧子进程或旧连接何时用上了新规则

<a id="找到每项操作的实际执行者"></a>

## 怎样追踪一次工具调用？

| 操作 | 从哪里找执行者 | 哪一部分要另查 |
| --- | --- | --- |
| 原生读取、搜索、编辑 | 找打开文件的进程，它可能就是Host | 要判断原生编辑器能否改文件，就用编辑器做一次改动，再从主机核对文件内容。现有记录没有逐项测过所有原生工具 |
| Shell和子进程 | 找实际Shell、它启动的Python、Node或构建进程，核对身份和生效权限 | 子进程启动后，核对它实际读写了什么文件。结束任务后，再查它是否退出 |
| 本地stdio MCP | 找启动的服务进程及其子进程 | 工具发现只会列出工具。要判断调用结果，需看到实际调用。受保护的客户端连接到外部启动的服务时，服务保留原有权限 |
| HTTP MCP或构建守护进程 | 查已有的本地或远端服务及其身份 | 客户端能连上，只说明连接获准。服务读哪些文件、用什么凭据、能在远端做什么，由服务侧权限决定 |
| 浏览器工具 | 区分受保护的新浏览器子进程和通过连接控制的已有浏览器 | 已有浏览器仍在原来的边界里。资料、下载和已登录操作都要看浏览器的权限 |
| 模型请求、工具HTTP请求或界面请求 | 找打开连接的组件，追踪到目标的路径 | 要确认是否经过Inspector，分别检查UI和独立服务发出的请求 |

其他接入的操作方式见[接入你的Agent](../agents/README.md)。[工具覆盖记录](../reference/execution-boundaries-2026-12-07.md#tool-coverage)列出已有观察和缺口。[Kilo插件](../agents/kilo.md)、Hermes Desktop启动器和CLI包装入口都有自己的版本条件，见[兼容范围](../agents/compatibility.md)。Windows桌面记录只覆盖对应的Windows入口

<a id="文件边界与请求边界可能不同"></a>

## 文件能读出来，这段文本能发出去吗？

[DSH](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/dsh/windows/policy/candidate.yaml)和[OpenCode](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/opencode/windows/policy/candidate.yaml)随附的Candidate都写有`filesystem_coverage.root: read_write`、具体路径的例外和`network.mode: host`。默认可写范围超出工作区。本机真正使用的权限取决于所选安装的Effective配置及授权，见[插件默认防护](../protection/defaults.md)。host网络默认不开FinShield目标过滤、TLS检查或PII脱敏。要看一条请求上用了哪些控制，见[网络、外发数据与PII](../protection/network-pii.md#request-checks)

```mermaid
flowchart LR
    F[实际执行者可读取的文件] --> T[工具结果 / 选中的模型文本]
    T --> R{实际请求路径}
    R --> H[插件默认 host 网络]
    H --> X[另有授权边界的外部服务]
    R -. 另行配置且可检查的路径 .-> I[代理 / 支持的 TLS / Inspector 策略]
    I --> X
```

**假设示例**：受保护的工具从允许写入的目录读取`report-synthetic.txt`，Shell再把文本POST到获准的服务。文件权限可以正常工作，host网络仍可能允许这次上传。如果换成外部浏览器上传，就要按浏览器的身份和请求路径来查。如果要判断接收端拿到的是原文还是脱敏文本，见[文件权限与内容检查](file-permissions-and-content-inspection.md)、[PII检测与交付](pii-detection-and-delivery.md)和[网站限制](website-restrictions-and-disclosure.md)

<a id="旧记录实际证明了什么"></a>

## 旧记录覆盖了哪些工具？

- [AppContainer记录](appcontainer-child-processes.md)覆盖Windows 11 23H2、FinShield 0.11.72上的29项机制检查和六个执行入口流程。AgentScope 2.0.12和OpenCode 1.19.6的MCP项目只完成了初始化、发现和关闭服务，没有调用MCP工具，也没有完成模型任务
- [Git Bash记录](msys-git-bash-compatibility.md)写明了11月30日FinShield 0.11.72使用的兼容MSYS DLL及不同授权条件。CodeBuddy 2.187.0完成了指定的模型驱动Bash任务。其他记录只支持各自实测的组件
- [12月3日macOS记录](../reference/macos-verification-2026-12-03.md#通过-run-完成的-agent-文件与-host-network-检查)中的Codex 0.152.0在显式使用host网络的`run`策略下完成了指定任务。v0.11.85归档里的执行文件是0.11.48。Windows上的Codex在调用工具前鉴权失败，公开Linux x64记录没有已鉴权的Agent任务。这些入口的结果要与两个Windows桌面插件分开看

先[选定实际入口](../agents/README.md#选择平台和启动方式)，再把工具、浏览器、MCP或请求的执行者、有效权限和实际结果对应起来。任务涉及共享仓库或逐条命令的沙箱时，还可以分别看[独立worktree能保护主仓库吗](worktree-protection-boundaries.md)和[已有内置沙箱还需要什么保护](built-in-sandbox-boundaries.md)
