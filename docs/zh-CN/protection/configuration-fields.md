---
pageType: reference
---

<a id="配置字段与生效对照"></a>

# Agent 沙箱配置参数：字段含义与生效对照

[English](../../en/protection/configuration-fields.md)

查阅 FinShield Windows Candidate 的文件、网络、PII 与资源字段时，按下面的参数表确认含义。生效对照表还说明各入口的配置位置、进程何时用上新设置，以及每次确认批准什么。

这些字段怎样变成正在使用的设置，见[修改设置并生效](configuration.md)。单位、默认值和触限结果以[运行时限与资源限制](resource-limits.md)为准

## 文件权限字段 {#文件权限字段}

分平台的配置示例和实际文件检查见[配置并检查文件访问权限](file-access.md)。Windows上已经准备好的路径、macOS上策略没有列出的路径、Linux上的bind和Landlock，边界各不相同

Windows的Job、UI和初始桌面，用受支持版本的CLI启动参数，不是本页Candidate的文件权限字段。取值、默认行为和底层API边界见[Windows系统与桌面防护](windows-security.md)

下面的路径相对于Windows Candidate的`policy`部分。默认范围见[插件默认防护](defaults.md)

<div class="configuration-activation">

| 字段或取值 | 作用 | 使用时注意 |
| --- | --- | --- |
| `filesystem_coverage.root` | 文件访问的覆盖基线。公开插件快照是`read_write` | 默认工作区以外的路径，还要看其他规则和Windows自己的权限 |
| `filesystem[].path` | 规则针对的文件或目录 | 按解析后的路径核对。备份、迁走的资料或另一块磁盘，要另写一条规则 |
| `access: deny` | 拒绝对目标的访问 | 用自己的测试目标，看读取和相关操作被拒绝 |
| `access: read_only` | 允许读取，并限制修改 | 内容仍可读。发给模型时，另看[网络与PII](network-pii.md) |
| `access: read_write` | 允许相应的读和写 | 覆盖和删除也在这项里。这里没有自动备份 |
| `access: host` | 这条兼容项沿用宿主的行为 | 公开的回收站条目用这个值。它不是额外的拒绝规则 |
| `inheritance: descendants` | 目录规则延伸到后代 | 连同目标路径和其他具体规则一起看 |
| `lifecycle` | 区分已经存在的位置，和准备时创建的位置 | 这是配置和准备的约定，不是应用页面上的权限开关 |
| `id`、`source` | 标记规则和来源，方便识别 | 改名字不会多出保护，也不会多出授权 |

</div>

`security_domain_id`标识一组原生安全资源。`integrations`标记集成。它们不是打开网站过滤的开关，也不是让进程自动获得保护的开关。走正式的配置和授权入口，不要改这些标识来绕过现有流程

不要直接编辑Effective。Windows独立安装上怎样追加规则并准备，见[Windows步骤](configuration-windows.md)

## 网络与PII字段 {#网络与pii字段}

这组字段来自公开的Windows PII集成示例，位于`policy.network`。**它们不是DSH或OpenCode插件的默认配置，也不是已经确认开放的插件页面设置。**

<div class="configuration-activation">

| 字段 | 作用 |
| --- | --- |
| `mode: host` | 沿用宿主网络。公开的接入插件默认使用这个模式 |
| `mode: proxy` | 在支持这个模式的产品配置里使用FinSAFE代理路径。还要核对实际请求走了这条路径 |
| `tls_terminate: true` | 允许检查经过这条路径的HTTPS内容。还要对上产品、证书信任，以及支持的协议格式 |
| `endpoints` | 配置允许访问的目标。示例的`["*.*"]`是宽范围。要收窄时，列出业务需要的目标。不要用它覆盖已经更窄的范围 |
| `llm_content.retention` | 控制示例所说的原文留存。拦截和脱敏看`on_finding` |
| `llm_content.max_body_bytes` | 请求体大小上限。示例是`16777216`，也就是16 MiB。更大的正文或其他格式，不在这个上限的覆盖里 |
| `llm_content.plugins` | 内容检测器列表。目前只选用第一项，后面的项不会继续执行 |
| `detector: pii`、`categories` | 使用内置PII检测，并选择支持的类别。公开示例列出`global.email`和`cn.resident_id` |
| `detector: external`、`executable` | 使用单独交付的外部检测器EXE。这个程序作为受信任扩展，在AppContainer外运行 |
| 所选条目的`on_finding` | 命中后的处理：`warning`允许发送，`block`阻止发送，`approval_required`等待审批 |
| 外部条目的`allow_rewrite` | 允许应用插件返回的有效文本修改。插件要先返回修改，才会写回去 |
| 外部条目的`timeout_ms` | 限制外部检测器的启动和调用等待。公开示例是`2000`毫秒。这不是模型请求的总超时 |

</div>

发送和脱敏的实际结果见[网络访问、外泄与PII](network-pii.md)。打开原文留存时，按所用产品的留存机制管理这些记录的访问和保存。发给模型的文本做了脱敏之后，本地原文仍可能留着

## 资源字段 {#资源字段}

运行时限、内存、进程数和CPU限制是FinSAFE的能力。按平台、可执行文件版本、执行模式和主机前提来选。Agent接入另外决定哪些进程进入受保护边界

| 字段 | 作用 |
| --- | --- |
| `resources.timeout_ms` | 运行时限。有限值以毫秒计 |
| `resources.memory_max` | 内存上限。接受的单位和执行效果，按所选平台和版本确认 |
| `resources.pids_max` | 进程数上限 |
| `resources.cpu_max` | CPU配额。把Linux的配额写法用到别的平台之前，先看那个平台自己的记录 |

单位、范围、默认值、配置方式、Windows有界示例、触限结果，以及服务和预算边界，见[运行时限与资源限制](resource-limits.md)

已安装的Windows 0.11.84测了Job的整体内存、进程数和超时，被测的`run`没有执行CPU配额。0.11.85的前置检查失败另行记录。macOS和Linux的结果是0.11.48。见[运行时限与资源限制](resource-limits.md)和[Windows资源证据](../reference/windows-verification-2026-12-03.md#资源限制)。其他入口仍用各自记录里的证据范围

已核对的DSH和OpenCode Candidate快照把`timeout_ms`、`memory_max`、`pids_max`设为`max`，并保留`cpu_max: '100000 100000'`。这是接入基线，不是每个版本的统一默认值。来源见[插件默认防护](defaults.md)，含义见[默认值与不设上限](resource-limits.md#默认值与不设上限)。插件页面没有滑块。没有滑块，产品仍通过这些配置字段来修改。要改这些值，就用支持的配置字段

Windows用`policy.resources.<字段>`。macOS和Linux个人CLI的wrapper用顶层`resources.<字段>`。两份文件不能整份互换。步骤见[在哪里设置](resource-limits.md#在哪里设置)里指向的各平台做法

## 保存之后怎样生效 {#保存之后怎样生效}

在[脱敏示例接入](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md)里，配置按下面的顺序走

1. `candidate.yaml`保存期望的配置。只改这个文件时，正在处理的请求仍用原来的设置
2. `config materialize`生成`effective.yaml`
3. Inspector刷新之后，后续请求使用新的内容设置。已经在处理的请求保留原设置。没有Inspector在跑时，下次正常的受保护启动会加载配置
4. 扩大网络范围，或启用原先没开的TLS检查时，完成产品要求的授权。示例脚本不替你做这次授权

示例脚本会备份Candidate和Effective，再应用完整的网络配置。生成或刷新失败时，按实际错误处理。它没有自动回滚，也不负责把接入插件改成另一种网络产品。不要用完整示例覆盖现有更窄的目标范围、其他权限，或另一实例的配置

完整流程和失败后的恢复见[脱敏示例接入](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md)。协议和文本边界见[PII协议](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md)。恢复时怎样判断失败阶段，见[应用失败后怎样处理](configuration.md#应用失败后怎样处理)

## 已公开的入口 {#已公开的入口}

下表说明每个公开入口的配置放在哪里，以及改完之后要做的事。总览见[选你的入口](configuration.md#当前哪些入口已经公开)

<div class="configuration-activation">

| 平台与入口 | 修改入口与配置位置 | 应用与启动边界 |
| --- | --- | --- |
| Windows个人版桌面、CLI | 使用所选安装的控制台和受支持的设置。个人版PII示例默认是`%ProgramData%\FinSAFE\config`，自定义安装以实际目录为准。CLI启动时写明已经准备好的Effective文件 | 完成产品的配置生成，以及需要的准备和授权。文件权限或启动选项变更后，结束旧的Agent执行进程，再从对应的受保护入口启动新会话。Codex需要新的受保护`app-server`，只重连TUI不够 |
| Windows DSH Desktop插件 | 在DSH的FinShield页面安装、查看状态和更新。原生配置通常在`%ProgramData%\FinSAFE\dsh-plugin-versions\<release>\config`。公开的YAML不是任意策略编辑器 | 按插件提示完成原生安装、授权和退出重开，再检查新会话的实际保护状态。Candidate的物化由原生流程负责。见[DSH运行说明](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS.md) |
| Windows OpenCode Desktop插件 | 在**Settings > FinShield**安装、查看状态和更新。原生配置通常在`%ProgramData%\FinSAFE\opencode-plugin-versions\<release>\config`。OpenCode的全局配置控制插件加载。手动覆盖原生EXE、YAML和版本根目录的入口已经停用 | 按提示完成准备和授权，保存工作，再按要求退出并重开OpenCode。新的执行Host要显示它确实受保护。不要用旧的`finsafe-windows/config.json`选择原生配置。见[插件指南](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md) |
| Windows外部PII集成 | 使用匹配版本的[脱敏示例接入](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md)，以及所选安装的Candidate。不要覆盖插件的host网络基线 | 物化配置，完成需要的网络和TLS授权，再刷新已经在跑的Inspector，让后续请求采用新的内容设置。Inspector没在跑时，完成需要的授权后，下一次正常的受保护启动会加载配置。见[PII生效步骤](#保存之后怎样生效) |
| macOS个人CLI | 编辑下一次`finsafe --policy <file>`将要选择的wrapper YAML。示例策略随CLI包提供。不要复制Windows的ProgramData路径 | 这个CLI没有`prepare`、`materialize`和热加载命令。保存文件不会改变已经在跑的进程。新的`run`或`self-confine`会编译新的Seatbelt配置，并打印`digest=`。2026-12-03在可执行文件0.11.48和Codex 0.152.0上测过。见[macOS和Linux步骤](configuration-macos-linux.md) |
| Linux个人CLI | 编辑下一次`finsafe --policy <file>`将要选择的wrapper YAML。把`finsafe-helper`、`finsafe-supervisor`和`finsafe-landlock-shim`与主程序放在一起 | 不要使用Windows的准备命令。保存YAML不会让正在运行的进程重新加载。要让这个入口采用变更，需要新的`run`。按所用配方准备bubblewrap、namespace、Landlock、seccomp和cgroup。Docker linuxkit上的`run`生效记录见[Linux验证记录](../reference/linux-verification-2026-12-03.md)。公开的linux-x64仍然没有Landlock。unix 0.9.105的ABI 8和Linux Agent的`--version`另行记录。见[macOS和Linux步骤](configuration-macos-linux.md) |
| 各平台的托管终端和SaaS | 只使用这次部署交付的管理员策略和服务接口 | 策略分发、宿主授权，以及正在运行的worker何时生效，需要这次部署自己的证据。本页没有公开的托管或SaaS生效配方。个人版或插件的结果不能用来验收这些部署 |

</div>

DSH和OpenCode这两行只适用于Windows。macOS 上的 DSH 插件见[使用指南](https://finshield.finogeeks.club/zh-CN/agents/dsh.html)。Kilo和其他桌面入口仍按各自的[安装和版本要求](../getting-started/install.md)操作。下面的macOS个人CLI和Codex host-network步骤，已经对照过已安装的0.11.48的`finsafe --help`。Linux的结果写在Linux记录里，不能当成这台Mac的Seatbelt结果

按你要做的事，打开对应的指南

| 你正在做什么 | 从哪里操作或查阅 | 当前说明的范围 |
| --- | --- | --- |
| 安装、授权或更新Agent插件 | [DSH](https://finshield.finogeeks.club/zh-CN/agents/dsh.html)和[OpenCode](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md)指南 | 插件负责自己的准备和运行状态。目录默认值见[插件默认防护](defaults.md) |
| 理解插件的文件权限和网络基线 | 本页字段表和[随包配置来源](defaults.md) | 公开的YAML可以用来解释默认值。这些资料没有提供任意路径、网站或PII的通用插件编辑流程 |
| 从独立的Windows安装运行自己的命令 | [Windows步骤](configuration-windows.md)，再用[CLI运行示例](../development/integration-guide.md#最小-windows-cli-接入) | 使用安装器提供的个人基线，生成明确的Effective，并验证允许和拒绝的操作 |
| 配置Windows PII外部插件 | [脱敏示例接入](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md) | 使用匹配版本的开发包、配置脚本和生效步骤 |
| 使用Linux或macOS策略 | [平台说明](../overview/linux-macos.md)和[安装指南](../getting-started/install.md) | 按对应平台的包和CLI来用。不能把Windows Candidate套用过去 |

`candidate.yaml`（Candidate）保存期望的配置。`effective.yaml`（Effective）是生成后给运行时用的配置。不要直接编辑Effective。不同插件和个人版可以使用不同的目录和安全域。操作前先确定这次启动选中的是哪一份文件

OpenCode已经停用手动指定原生程序、YAML或版本根目录的旧覆盖入口。要调整的设置如果没有公开的操作步骤，请带上版本和接入方式去[获取帮助](../getting-started/troubleshoot.md#获取帮助)。不要试旧参数，也不要直接改生成的文件

## 已有进程与连接 {#已有进程与连接}

下表分开列出已经交付的约定，和已经公开的观察：旧进程还在做什么，新设置从哪一次启动开始，以及证据到哪一步。短的结论见[哪些进程会用上新设置](configuration.md#activation-scope)

重启指执行Host、服务端或所选的CLI进程，不只是界面或聊天。[12月7日审阅](../reference/execution-boundaries-2026-12-07.md#activation-evidence)没有做新的生效实验

<div class="configuration-activation">

| 修改或受支持的入口 | 已经在进行的工作 | 何时选用新设置 | 证据状态 |
| --- | --- | --- | --- |
| `--policy`选择的macOS wrapper YAML | 记录里的旧`run`在文件保存后仍能写目标 | 新的`run`或`self-confine`会编译策略。对比记录里的摘要和实际效果 | [macOS和Linux步骤](configuration-macos-linux.md)记录了可执行文件0.11.48的macOS `run`、另一次`self-confine`，以及Codex host-network `run` |
| `--policy`选择的Linux wrapper YAML | 记录里的旧`run`仍能写目标 | 新的`run`会建立挂载和策略边界 | 只有Docker linuxkit上的公开x64 0.11.48。`self-confine`失败关闭。没有Linux Agent的生效验收 |
| Windows控制台、插件设置，以及受支持的文件和启动设置修改 | 保存或生成文件看不出旧Host加载了什么。没有通用的立刻撤权结果 | 完成需要的物化、准备和授权，再按所选指南退出重开，或重启受保护的服务端 | 这是已公开的流程，不是新的0.11.87新旧进程测试。没有开放任意插件YAML的编辑入口 |
| Windows外部PII的内容设置 | 示例说明正在处理的请求保留原设置 | 物化之后，`app tls-inspector --refresh`把内容设置应用到正在运行的Inspector的后续请求。Inspector没在跑时，完成需要的授权后，下一次正常的受保护启动会加载配置 | [公开脚本与契约](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/pii-plugins/examples/redactor/README-zh.md)。这不是刷新延迟的测量，也不是一次产品测试 |
| 目标权限、TLS授权、已有socket或远端任务 | 内容刷新看不出已有连接已经关闭，也看不出远端已经收到的任务已经停止 | 走所选入口的权限和授权流程，按这个入口的要求重连或重启 | 审阅记录没有对比已有连接和新建的TCP、keep-alive、WebSocket、HTTP MCP连接。立刻撤权要等多久，这次审阅没有测量 |

</div>

旧的长期运行的Host再启动一个子进程，并不是按修改后的配置新建了一个受保护Host。已有记录里没有这种子进程加载了新保存策略的结果。新的界面连接同样可能接到旧的服务端。Inspector文档里的“后续请求”，只说明后续请求，并不能据此推出每种协议在已有socket上的行为。保存或刷新成功，看不出操作系统限制已经换上，也看不出网络已经重新授权，更看不出要等多久才会传完。托管和SaaS的分发，以及正在运行的worker何时用上新设置，要看这次部署自己的说明。本页没有这方面的公开验收记录

## 每次确认批准什么 {#每次确认批准什么}

下表说明每一次弹出的确认，你批准的是哪一件事，以及它以后还可能在什么时候再问。三项决定互相不能代替，见[弹出的确认各自批准什么](configuration.md#每次确认是在批准什么)

FinShield的授权和Agent自己的确认是两件分开的事。沙箱配置好以后，Agent仍可能再要求确认

| 决定 | 你批准的是 | 何时可能再次提示 |
| --- | --- | --- |
| 操作系统或FinShield授权 | 所选环境的安装，或资源权限的准备。Windows可能要求管理员确认 | 第一次准备、权限变更，或版本和更新流程要求授权时。不要把一次授权拿到另一个版本上继续用 |
| Agent工具确认 | Agent按自己的权限设置提出的操作 | 按这个Agent和这个版本的规则来提示。文档里的Codex入口保留`on-request`。Claude照常处理权限提示。FinShield的授权不替你回答这些确认 |
| 请求或内容审批 | 支持PII检查的路径使用`approval_required`，并且检测命中时，是否发送这次请求 | 符合条件的请求进入现有的审批界面。`warning`可以发送，`block`阻止发送。批准这次内容不授予文件权限，也不修改长期策略 |

具体约定见[Codex](../agents/codex.md)、[Claude](../agents/claude.md)和[PII命中处理](network-pii.md#pii-命中后怎样处理)。请求审批只出现在已经接入、并且可以检查的路径上。插件默认的host网络不会打开这项审批。不要为了看配置是否生效而关掉Agent的确认

## 确认一项设置已经变了：五步 {#confirm-steps}

用一个临时的测试会话。文件规则用自己的测试目录，PII用合成文本和自己的接收端

**1** 记下系统版本、FinShield程序的路径和版本、Agent和插件版本、启动入口、配置文件的绝对路径。留一份策略的副本或哈希。发布包的名字和程序版本有时不一样

**2** 从受支持的入口保存，做完上面表里的生效步骤。个人版、DSH、OpenCode里同名的配置文件，不属于同一次安装

**3** 结束并重启执行进程。插件重开后看保护状态。Codex要确认真正执行工具的是哪个受保护的服务

**4** 让Agent做一次允许的操作，再做一次受这条规则影响的操作，按[检查防护是否生效](verify.md#验证授权范围)看文件或接收端。模型只是口头拒绝、没有调用工具，这一项不算测过

**5** 记下预期和实际结果、原始错误、被测的进程。认不出加载的是哪份策略时，照实写。文件的哈希不是运行时的`digest=`

## 版本和一条历史提示 {#版本与历史提示}

[v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85)里，Windows程序是0.11.85，macOS和Linux包里仍是**0.11.48**。动手前先核对实际的程序、Agent和插件版本。Windows步骤里的命令按CLI 0.11.84的帮助核对，Windows CLI指南仍保留它在Arena测试里的版本范围

Windows上撤销授权后保存PII，仍会提示“下次启动智能体时生效”，见[Issue #63](https://github.com/finogeeks/finsafe/issues/63)。这是历史版本上的记录，v0.11.85没有重测。不要凭这句提示认为授权已经就绪

## `finsafe init`和`config resolve` {#finsafe-init}

`finsafe init`生成旧式wrapper示例，不是Windows Candidate初始化器。`config resolve`要作者提供的manifest。当前公开仓库没有个人版manifest，不能靠它从空白生成个人配置。起点是完整独立安装的基线：留下安全域、集成和系统规则，再改自己的路径规则
