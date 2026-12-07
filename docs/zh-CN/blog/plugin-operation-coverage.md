# 安装 FinShield 插件后，哪些操作受到保护？

[English](../../en/blog/plugin-operation-coverage.md) · [技术博客](README.md)

**FinShield 约束所选接入覆盖的执行进程，并按其有效策略控制操作。安装插件或看到“已保护”，不能证明所有文件工具、Shell、MCP 服务、浏览器和请求都已纳入保护。** 先找到真正执行操作的进程，再沿它调用的服务和请求继续追踪。

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

## 从执行 Host 开始理解保护范围

下面两个已发布的 Windows 桌面插件把 FinShield 接到执行 **Host**，也就是运行 Agent 工具的后端。桌面 UI 是另一个组件。图中解释已有接入方式，没有新增进程采集。范围为公开插件源码及包版本 **0.11.87**，审阅快照为 [a8a9dc5](https://github.com/finogeeks/finsafe/tree/a8a9dc5aa66df8cbdf761d327339f9a6931480bc)；结论不转移到 macOS、Linux 或其他 Agent 形态。

### Windows DSH Desktop

[DSH 插件指南](../agents/dsh.html)要求 Windows x64、DSH `>=0.2.1-rc.5 <0.3.0` 和 Node `>=24.9.0`。公开的[桌面入口](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/dsh/windows/src/desktop.js)加载 DSH 运行时并观察当前令牌；[激活逻辑](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/dsh/windows/updater/common/activation.js)区分已有 AppContainer 进程与需要准备及启动交接的进程。这是入口选择的源码证据，不是每个 DSH 工具的执行日志。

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

该接入以 Windows AppContainer 和已准备的 FinShield 策略约束执行 Host 及覆盖的子进程。原生文件工具如果在 Host 内打开文件，就直接使用该进程权限，不需要先启动 PowerShell。由其他进程实现的工具需要另行归属。[规范执行指南](../agents/README.md#找到实际执行工具的进程)维护这些区别及受支持的接入步骤。

### Windows OpenCode Desktop

[OpenCode 插件指南](../agents/opencode.html)以 Desktop/SDK **2.3.0** 为集成目标；另有 2.3.2 安装后退出记录，不等于完整工具验收。公开的 [Host 代码](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/opencode/windows/src/host.js)检查原生连接的 Host PID 是否与业务 Host 一致。状态查询读取实际原生身份，查询失败时不返回保护字段。[桌面连接代码](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/opencode/windows/src/desktop.js)还处理复用服务；新窗口或新聊天仍可能连接原来的 Host。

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

受保护的组件是已连接的执行 Host，Desktop Main 仍是普通进程。[配置生效指南](../protection/configuration.md#activation-scope)区分准备、退出重开与已有进程、连接上的策略变化。源码逻辑和保护指示不能证明每个旧子进程或旧连接何时采用了新规则。

## 找到每项操作的实际执行者

| 操作 | 需要定位的进程或服务 | 仍需区分的范围 |
| --- | --- | --- |
| 原生读取、搜索、编辑 | 打开文件的进程，可能就是 Host | Shell 结果不能验证另一个原生工具；现有盘点没有所有工具逐项通过的证据 |
| Shell 与子进程 | 实际 Shell 可执行文件、Python/Node/构建子进程、身份及有效授权 | 初始化成功是兼容性证据，不能证明每个子进程操作或整棵进程树清理 |
| 本地 stdio MCP | 被启动的服务进程及其子进程 | 发现工具不等于调用工具；在保护链外启动的服务不会因为客户端受保护而自动纳入 |
| HTTP MCP 或构建守护进程 | 已有本地或远端服务及其身份 | 客户端获准连接，不会限制服务端的文件、凭据或远端操作 |
| 浏览器工具 | 新启动且被覆盖的浏览器子进程，或通过连接控制的已有浏览器 | 建立连接不会将已有浏览器移入 AppContainer；其资料、下载和已登录操作需要自己的边界 |
| 模型、工具 HTTP 或 UI 请求 | 打开连接的组件及其到目标的路径 | Host 指示不能证明 UI 流量或独立服务的请求经过 Inspector |

这些内容来自 [#106 接入边界](../agents/README.md)与 [#127 证据缺口](../reference/execution-boundaries-2026-12-07.md#tool-coverage)，不构成另一套安装流程。[Kilo 测试插件](../agents/kilo.html)、Hermes Desktop 启动器及 CLI 包装入口仍在[兼容矩阵](../agents/compatibility.md)中维护各自版本和验收范围。Windows 桌面结果不能证明 macOS/Linux 插件支持。

## 文件边界与请求边界可能不同

随包的 [DSH](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/dsh/windows/policy/candidate.yaml) 和 [OpenCode](https://github.com/finogeeks/finsafe/blob/a8a9dc5aa66df8cbdf761d327339f9a6931480bc/integrations/opencode/windows/policy/candidate.yaml) Candidate 声明 `filesystem_coverage.root: read_write`、具体路径例外及 `network.mode: host`。它们是策略输入；实际运行边界取决于所选安装的 Effective 策略及授权。默认并非仅工作区可访问。host 网络不会启用 FinShield 目标过滤、TLS 检查或 PII 脱敏，详见[插件默认值](../protection/defaults.md)。

```mermaid
flowchart LR
    F[实际执行者可读取的文件] --> T[工具结果 / 选中的模型文本]
    T --> R{实际请求路径}
    R --> H[插件默认 host 网络]
    H --> X[另有授权边界的外部服务]
    R -. 另行配置且可检查的路径 .-> I[代理 / 支持的 TLS / Inspector 策略]
    I --> X
```

**假设示例：** 受保护的文件工具从允许写入的目录读取 `report-synthetic.txt`，随后 Shell 工具把文本 POST 到获准服务。文件隔离可以正常工作，而 host 网络仍允许上传。如果改由外部浏览器上传，则适用浏览器自己的身份和请求路径。这两种情况都不是新观察到的 FinShield 结果。已有的[文件与内容](file-permissions-and-content-inspection.md)、[PII 交付](pii-detection-and-delivery.md)及[网站限制](website-restrictions-and-disclosure.md)文章解释额外的内容及接收服务问题。

## 旧记录实际证明了什么

[AppContainer 文章](appcontainer-child-processes.md)保留 Windows 11 23H2、FinShield **0.11.72**、29 项机制案例和六个执行入口流程。其中 AgentScope **2.0.12** 和 OpenCode **1.19.6** 的 MCP 项仅初始化、发现并关闭服务，没有调用 MCP 工具或完成模型任务。[Git Bash 文章](msys-git-bash-compatibility.md)保留 11 月 30 日 **0.11.72** 实验、兼容 MSYS DLL 和不同授权条件。CodeBuddy **2.187.0** 完成了指定的模型驱动 Bash 任务，其他组件入口不会因此成为完整 Agent 结果。

[12 月 3 日 macOS Codex 记录](../reference/macos-verification-2026-12-03.md#通过-run-完成的-agent-文件与-host-network-检查)另有显式 host 网络 `run` 策略下的完整任务结果：归档 **0.11.85**、可执行文件 **0.11.48**、Codex **0.152.0**。Windows Codex 尝试在工具执行前鉴权失败；公开 Linux x64 记录没有已鉴权 Agent 任务。这些记录都不为上述桌面插件提供新的验收。

通过[平台与入口指南](../agents/README.md#选择平台和启动方式)选择已交付的接入。可依赖的范围，是被覆盖的执行者、其有效权限和独立记录的操作三者的交集；缺少原生工具、浏览器、MCP 或请求证据的部分继续保持未验证。

[Worktree](worktree-protection-boundaries.md) 与[内置沙箱](built-in-sandbox-boundaries.md)两篇文章将同样的执行者分析用于独立检出目录和逐命令隔离。
