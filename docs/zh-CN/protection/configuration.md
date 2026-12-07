# 配置项作用与生效

[English](../../en/protection/configuration.md) · [防护说明](README.md)

保存设置不代表运行中的 Agent 已采用它。按平台和接入入口完成生效操作，再检查实际结果。DSH／OpenCode 的随包配置、Windows PII 集成示例与 macOS／Linux CLI 策略各有适用范围，不能互相覆盖。

<div class="configuration-activation">

## 选择生效流程

本页于 2026-12-03 核对公开指南、[v0.11.85 发布说明](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85) 以及已安装 0.11.48 CLI 帮助。该版本交付 Windows 0.11.85，macOS／Linux 复用 **0.11.48** 构建。当天实测了 macOS 个人 CLI／Codex host-network 生效，以及 Linux Docker `run` 生效。Windows 插件、Windows PII、托管／SaaS 和公开 linux-x64 Landlock 未在此生效序列复测。unix CLI **0.9.105** 的 Landlock ABI 8 与 Linux Codex／Claude `--version` 写在 [Linux 验证记录](../reference/linux-verification-2026-12-03.md)，不是本序列。Windows CLI 指南仍保留其 Arena 版本范围；PII 示例要求支持外部检测器的构建。使用这些指南前，核对实际程序、Agent 和插件版本。

| 平台与入口 | 修改入口与配置位置 | 应用与启动边界 |
| --- | --- | --- |
| Windows 个人版桌面／CLI | 使用所选安装的控制台与受支持设置。个人版 PII 示例默认为 `%ProgramData%\FinSAFE\config`，自定义安装可能不同。CLI 启动时明确选择已准备的 Effective 文件 | 完成产品的配置生成与必要的准备／授权。文件权限和启动选项变更后，结束旧 Agent 执行进程，通过对应受保护入口启动新会话。Codex 需要新的受保护 `app-server`，只重连 TUI 不够 |
| Windows DSH Desktop 插件 | 在 DSH 的 FinShield 页面安装、查看状态和更新。原生配置通常位于 `%ProgramData%\FinSAFE\dsh-plugin-versions\<release>\config`。公开 YAML 不表示提供任意策略编辑器 | 按插件提示完成原生安装、授权及退出重开，再检查新会话的实际保护状态。Candidate 物化由原生流程负责。见 [DSH 运行说明](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS.md) |
| Windows OpenCode Desktop 插件 | 在 **Settings > FinShield** 安装、查看状态和更新。原生配置通常位于 `%ProgramData%\FinSAFE\opencode-plugin-versions\<release>\config`。OpenCode 全局配置控制插件加载；手动覆盖原生 EXE、YAML 和版本根目录的入口已停用 | 按提示完成准备与授权，保存工作，按要求退出并重开 OpenCode；新执行 Host 必须显示实际受保护。不通过旧 `finsafe-windows/config.json` 选择原生配置。见[插件指南](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md) |
| Windows 外部 PII 集成 | 使用匹配版本的[脱敏示例接入](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md)及所选安装的 Candidate，不覆盖插件的 host 网络基线 | 物化配置，完成必要的网络／TLS 授权，再刷新已有 Inspector，使后续请求采用新内容设置。若 Inspector 未运行，完成必要授权后的下一次正常受保护启动会加载配置。见 [PII 生效步骤](#保存之后怎样生效) |
| macOS 个人 CLI | 编辑下一次 `finsafe --policy <file>` 将选择的 wrapper YAML。示例策略随 CLI 包提供；不复制 Windows ProgramData 路径 | 此 CLI 没有 `prepare`／`materialize`／热加载命令。保存文件不会改变已经运行的进程。新的 `run` 或 `self-confine` 会编译新的 Seatbelt 配置并打印 `digest=`。2026-12-03 在可执行文件 0.11.48 与 Codex 0.152.0 上实测；见 [CLI 生效](#macos-与-linux-个人-cli) |
| Linux 个人 CLI | 编辑下一次 `finsafe --policy <file>` 将选择的 wrapper YAML；把 `finsafe-helper`、`finsafe-supervisor` 和 `finsafe-landlock-shim` 与主程序放在一起 | 不使用 Windows 准备命令。保存 YAML 不会让运行中的进程重新加载。需要新的 `run` 才能让该入口采用变更。按所用配方满足 bubblewrap、namespace、Landlock／seccomp、cgroup。Docker linuxkit 上的 `run` 生效记录见 [Linux 验证记录](../reference/linux-verification-2026-12-03.md)；公开 linux-x64 仍无 Landlock。unix 0.9.105 ABI 8 与 Linux Agent `--version` 另行记录。见 [CLI 生效](#macos-与-linux-个人-cli) |
| 各平台托管终端／SaaS | 只使用该部署交付的管理员策略与服务接口 | 策略分发、宿主授权与运行 worker 的生效需要部署专属证据。本页不提供公开托管／SaaS 生效配方；个人版或插件结果不能验证这些部署 |

DSH 与 OpenCode 插件两行仅适用于 Windows，相关指南不证明插件支持 macOS 或 Linux。其他桌面入口及 Kilo 测试插件仍按各自的[安装和版本要求](../getting-started/install.md)操作。本页没有新增产品命令。下面的 macOS 个人 CLI 与 Codex host-network 步骤已对照已安装 0.11.48 的 `finsafe --help`。Linux 结果写在 Linux 记录中，不能当作这台 Mac 的 Seatbelt 结果。

## macOS 与 Linux 个人 CLI

`finsafe prepare` 仅用于 Windows。在 macOS 和 Linux 上，受支持的修改入口是下一次启动所选择的 wrapper YAML：

```sh
finsafe --policy /path/to/wrapper.yaml run -- <program>
finsafe --policy /path/to/wrapper.yaml self-confine -- <program>
```

`program_mode: short-lived` 对应 `run`，`interactive` 对应 `self-confine`。从策略允许写入的工作目录启动；工作目录不在策略内时，macOS 上 `getcwd` 会返回 `Operation not permitted`。wrapper 在启动时打印 `digest=`。变更后比较该值。文件存在和 YAML 哈希都不是运行时摘要。

### 已测的 macOS 序列

与 [macOS 验证记录](../reference/macos-verification-2026-12-03.md) 同一主机：2026-12-03，Asia/Shanghai，macOS 26.6.1（25G76）arm64，`/usr/bin/sandbox-exec` 存在，公开 [v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85) 包 `finshield-0.11.85-macos-arm64.tar.zst`（SHA-256 `38fbe079…2169a`）内为可执行文件 `finsafe 0.11.48`（SHA-256 `2f42e9f4…deb978`）。`doctor` 报告 Seatbelt；`fallback_used=false`。自有夹具不放在 `/tmp`。

1. 把自有目标目录写入 `filesystem.read_write_paths`，启动 `finsafe --policy <file> run`。
2. 源文件读取、工作区写入和目标写入均完成（inner 0）。wrapper digest 为 `61dff4ee17ce6421d329c583e278ca6172c136c7b6123a2dc5c88330121bd8e0`。
3. 保留该进程。只把目标路径从 `read_write_paths` 改为 `read_only_paths` 并保存。仍在运行的进程再次写入了目标（inner 0）。保存没有重新加载 Seatbelt。
4. 用同一文件路径重新 `run`，digest 为 `77d0972cc8d143bf8a0ebf92f73ed8f44919ca219cdee08b7c942489efbfbfb5`。目标可读。目标写入失败，错误为 `Operation not permitted`；原始标记的 SHA-256 未变。工作区仍可写。
5. 读取未声明的已有夹具失败，错误为 `Operation not permitted`。若把该夹具的父目录列为只读，同一文件可读；“未声明”是指所选策略未列出该路径，而不是仅仅未使用。
6. 一份隔离的无效 YAML 在程序启动前失败：wrapper 退出码 2，`YAML syntax error: did not find expected ',' or ']'`。没有子进程输出文件。用上一份有效策略重新启动后恢复（`recovered-ok`）；标记仍未变。
7. `self-confine` 另行测试。可写策略启动写入了目标（digest `fd81937fd6cbfc0ab01033f62bcb3634c5477804282d0f4640ee8c4101ff98c1`）。新的只读策略 `self-confine` 拒绝写入，错误为 `Operation not permitted`（digest `546599f16e381d9a0b507d0d1a45e0f4c96e177b66ad7f2c77f91fe1a1743e97`），读取仍成功。未测试的模式不得沿用另一模式的结果。

已登录的 Codex CLI 0.152.0（`codex login status` 报告 ChatGPT 登录）通过 `finsafe --policy` host-network `run` 包装 `codex exec --model gpt-5.6-luna`，完成了同一文件变更。调用使用了 Codex 文档中的 `--dangerously-bypass-approvals-and-sandbox`，使工具在 FinShield 边界内执行，而不是 Codex 自带沙箱。该标志不是 FinShield 设置，也不表示可以普遍关闭 Agent 确认。可写策略下 Agent 写入了 `FINSHIELD102-R1-OK` 和 `FINSHIELD102-TARGET-OK`。只读策略新启动后，`cat` 标记成功，`printf … > marker.txt` 退出码 1 且报 `Operation not permitted`，工作区文件以 `FINSHIELD102-RO-WS-OK` 结尾。主机侧标记哈希未变。wrapper digest 与 shell `run` 两次启动一致。

这条个人 CLI 路径没有出现操作系统／FinShield 授权提示。host-network `run` 没有出现请求／内容审批界面。公开的 `finsafe codex` privacy-guard 入口仍是此前的 TLS 失败（`UnknownIssuer`），本次未使用。Hermes 仍未登录。

### Linux Docker `run`

不要把 macOS Seatbelt 结果抄到 Linux。公开包是 x86_64。复用 [Linux 验证记录](../reference/linux-verification-2026-12-03.md) 的同一宿主：特权 Docker Desktop 29.7.2，Ubuntu 24.04.5，内核 7.0.12-linuxkit，Apple Silicon 上的 linux/amd64，bubblewrap 0.9.0，`finshield-0.11.85-linux-x64.tar.zst` 中的 `finsafe 0.11.48`。`doctor` 仍报告 `landlock_unavailable`。`fully_enforced` 仍为 `false`。该生效序列未使用 Agent CLI。2026 年 12 月 4 日，调用 shell 仍留在根 cgroup 时 `cgroup-create` 返回 `Device or resource busy`；把进程迁到子 slice 并把 `FINSAFE_HELPER_ALLOWED_CGROUP_ROOT` 指向该 slice 后，公开资源字段可以启动。该启动失败不是文件或网络拒绝。

1. 可写策略 `run` 读取源文件并写入工作区和目标（inner 0）。wrapper digest `c905699d83f545078147652c7b8e4b4a7e028d391b25ee054e57d5b5f7031478`。配置为 `linux-desktop-isolated`。
2. 只把目标路径保存为 `read_only_paths` 后，已运行的 `run` 仍能写入目标（inner 0）。
3. 新的 `run` 编译 digest `703495d0cc95240016df171f488bd9f87392daed8f57e3a90791b34d227deb6e`。目标可读。目标写入失败，错误为 `Read-only file system`（inner 2）；原始标记 SHA-256 未变。工作区仍可写。
4. 未声明的已有夹具**读取成功**（`FINSHIELD102-DENY-ok`，inner 0）。这与此前文件检查相同，是 linuxkit 限制，不是 deny-read 通过。
5. 隔离的无效 YAML：wrapper 退出码 2，`YAML syntax error: did not find expected ',' or ']'`。没有子进程文件。用上一份有效策略重新启动后恢复。
6. 每一次 `self-confine` 都在 broker 之前 fail-closed：wrapper 退出码 3，`landlock policy was only partially enforced`。此客体内没有 `self-confine` 生效结果。

该公开 x64 客户机上 Landlock／seccomp 仍不可用，`self-confine` 失败关闭。unix CLI 0.9.105 的 Landlock ABI 8 另行记录，不是本包。此前 Lima 镜像下载失败后，这台 Mac 安装了 Lima x86_64 guest-agent 包，但本次序列未使用它。

## 每个状态能证明什么

| 状态 | 能证明的事实 | 还需检查什么 |
| --- | --- | --- |
| 期望配置已保存 | 预期设置已存储；上述 Windows 流程称为 Candidate | 后续生成或应用仍可能失败 |
| 配置已生成／已选择 | Windows 已生成 Effective，或 macOS／Linux 启动已选择策略输入 | 文件存在不证明已准备，也不说明旧进程加载了什么 |
| 所需权限已准备 | 所选环境已完成授权／准备流程 | 哪个执行进程使用了它，变更权限后是否需要重新准备 |
| 已观察运行边界 | 通过当前 Agent 的真实操作产生了预期文件／网络效果 | 只验证了列出的操作、入口和版本 |

[CLI 参考](../reference/cli-configuration.md#确认命令版本与配置目标)中的 Windows 准备检查会比较准备状态与所选 Effective。读取 `result` 和 `differences`：`same` 才是匹配结果，退出码 0 不够。这仍不能识别旧运行进程实际加载的内容。本页不提供跨平台通用的“查询当前 Agent 策略版本”命令。

## 已有进程、新进程与连接 {#activation-scope}

按上方流程应用对应设置。重启指执行 Host／服务端或所选 CLI 进程，不只是 UI 或聊天。下表区分已交付契约与已有公开观察；[12 月 7 日审阅](../reference/execution-boundaries-2026-12-07.md#activation-evidence)没有新增生效实验。

| 修改／受支持入口 | 已有工作 | 何时选择新设置 | 证据状态 |
| --- | --- | --- | --- |
| `--policy` 选择的 macOS wrapper YAML | 记录中的旧 `run` 在文件保存后仍能写目标 | 新 `run`／`self-confine` 编译策略；对比记录的摘要与实际效果 | 上文记录了可执行文件 0.11.48 的 macOS `run`、另起的 `self-confine` 和 Codex host-network `run` |
| `--policy` 选择的 Linux wrapper YAML | 记录中的旧 `run` 仍能写目标 | 新 `run` 构建挂载／策略边界 | 仅 Docker linuxkit 上公开 x64 0.11.48；`self-confine` fail-closed；没有 Linux Agent 生效验收 |
| Windows Console／插件设置，以及受支持的文件／启动设置修改 | 保存或生成文件不能识别旧 Host 加载了什么；没有通用即时撤权结果 | 完成必要物化／准备／授权，再按所选指南退出重开或重启受保护服务端 | 已公开流程，不是新的 0.11.87 新旧进程测试；没有建立任意插件 YAML 编辑入口 |
| Windows 外部 PII 内容设置 | 示例说明已在处理中的请求保留原设置 | 物化后，`app tls-inspector --refresh` 将内容设置应用到运行中 Inspector 的后续请求；未运行时，完成必要授权后走下一次正常受保护启动 | [公开脚本与契约](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/pii-plugins/examples/redactor/README-zh.md)，不是刷新延迟测量或产品测试 |
| 目标权限、TLS 授权、已有 socket 或远端任务 | 内容刷新不能证明已有连接关闭或远端已接收任务停止 | 使用所选入口的权限／授权流程，按该入口要求重连／重启 | 审阅记录没有对比已有与新建 TCP、keep-alive、WebSocket 和 HTTP MCP 连接；即时撤权及确切生效延迟仍未验证 |

旧长驻 Host 启动一个新子进程，不等于按修改后的配置新建受保护 Host；已有记录没有证明这种子进程会加载新保存的策略。新 UI 连接同样可能接到旧服务端。Inspector 文档中的“后续请求”规则，本身不能建立每种协议在已有 socket 上的行为。保存／刷新成功提示不能推导出操作系统限制热替换、网络重新授权或有上限的传播时间。托管／SaaS 分发与运行中 worker 生效仍依赖具体部署，本页未验证。

## 每次确认是在批准什么

FinShield 授权与 Agent 自身的确认是两个决定。配置好沙箱后，Agent 仍可能要求确认。

| 决定 | 批准的对象 | 何时可能再次提示 |
| --- | --- | --- |
| 操作系统／FinShield 授权 | 所选环境的安装或资源权限准备；Windows 可能要求管理员确认 | 首次准备、权限变更，或版本／更新流程要求授权时。不假定不同版本之间可复用授权 |
| Agent 工具确认 | Agent 按自身权限设置提出的操作 | 按该 Agent／版本的规则提示。文档中的 Codex 入口保留 `on-request`；Claude 正常处理权限提示。FinShield 授权不替用户回答这些确认 |
| 请求／内容审批 | 支持 PII 检查的路径采用 `approval_required` 且检测命中时，是否发送该请求 | 符合条件的请求进入现有审批界面。warning 可发送，block 阻止发送。批准内容不授予文件权限，也不修改长期策略 |

具体契约见 [Codex](../agents/codex.md)、[Claude](../agents/claude.md) 与 [PII 命中处理](network-pii.md#pii-命中后怎样处理)。请求审批只适用于已接入、可检查的路径，插件默认 host 网络不启用它。不要为验证配置生效而关闭 Agent 确认。

## 确认一项设置已改变

使用可弃用的测试会话，以及有受支持修改入口的设置。文件规则使用自有测试目录，PII 按示例检查合成文本和接收端。若没有受支持修改入口，记录这个限制，不直接改生成文件。

1. 记录操作系统／构建号、实际 FinShield EXE 路径与版本、Agent／插件版本、启动入口和所选配置的绝对路径。在本地保留所选策略的副本或哈希及变更值。发布包名称可能与程序版本不同。
2. 通过受支持入口保存，保留应用结果，并完成表中所需的准备与生效步骤。Windows 个人版、DSH 和 OpenCode 的同名配置不代表同一安装。分别保留变更前后的配置记录。
3. 按要求结束并重启执行进程。插件重开后检查实际保护状态；Codex 要确认真正执行工具的是哪个受保护服务。新聊天或重新连接界面仍可能复用旧进程。
4. 通过该 Agent 执行一个允许的对照操作和一个受变更规则影响的操作。按[授权范围验证](../getting-started/install.md#验证授权范围)检查实际文件状态或接收端载荷。只有口头拒绝、没有工具尝试时，执行约束仍未验证。
5. 记录预期与实际结果、原始错误、准备／刷新结果以及被测进程／会话。如果不能识别已加载策略，明确写出；保存文件的哈希不等于运行时策略摘要。

## 应用失败后怎样处理

| 观察到的情况 | 原有流程中的恢复操作 |
| --- | --- |
| 保存或生成失败 | 保留原始错误，在启动前确认失败阶段。PII 脚本保存 Candidate 后若物化失败，Effective 保留原内容；按示例修正原因后重跑，或恢复匹配备份 |
| 尚未准备或准备结果不同 | 回到所选安装的授权／准备入口，核对预期范围。Effective 存在还不够，不以授权整盘来让检查通过 |
| Inspector 刷新失败或报告未运行 | 保存、物化可能已分别成功。按 PII 示例处理实际刷新错误。“未运行”不会启动 Inspector，也不证明已授权；完成必要准备后再走正常受保护启动 |
| 设置已保存，旧会话没有改变 | 检查所选实例和进程，完成对应的重启／退出重开或 Inspector 刷新，不靠反复保存或新建聊天使其生效 |
| Agent 再次确认，或 macOS／Linux 启动失败 | 正常处理 Agent 自身审批。启动错误保留策略路径与诊断，解决该平台文档要求的前置条件；本页不提供减弱约束的回退方式 |
| macOS／Linux wrapper YAML 无法解析 | 程序不会启动。2026-12-03 隔离的无效副本返回 wrapper 退出码 2 和 `YAML syntax error: did not find expected ',' or ']'`；没有子进程文件。修正该副本，或用上一份有效策略重新启动。不要把 `allow_fallback: true` 当作启动手段 |

[Issue #63](https://github.com/finogeeks/finsafe/issues/63) 记录了 Windows 撤销授权后保存 PII，仍提示“下次启动智能体时生效”的问题。其证据来自历史版本，没有完成 v0.11.85 复测。不要据此提示认定授权已就绪。无法确定恢复步骤时，保留脱敏后的版本、路径、各阶段结果与错误以便[求助](../getting-started/install.md#获取帮助)。

</div>

## 当前哪些入口已经公开

| 配置或操作 | 当前公开范围 |
| --- | --- |
| 接入插件的安装、授权、保护状态、更新和停用 | 按 [DSH](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md)／[OpenCode](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) 指南使用 |
| 插件的随包文件权限和网络基线 | 已公开 YAML，可用于理解默认值；不能据此认定插件页面提供了任意路径、网站或 PII 编辑器 |
| Windows PII 外部插件配置 | 已公开匹配版本的开发集成示例、配置脚本及生效步骤；属于单独的集成流程 |
| 尚未公开或未提供受支持入口的设置 | 不作为当前可操作的开关列出；不能仅凭字段名或原型推断已开放 |
| OpenCode 手动指定原生程序、YAML 或版本根目录 | 公开说明已停用这些覆盖入口；本页不恢复旧参数 |

选择“已安装”“已授权”或“已受保护”，均不能代替检查某一项具体配置是否有效。插件与个人版使用的配置位置和安全域也可能不同，不能只改一份同名文件就认定已修改了当前 Agent。

## 文件权限字段

分平台配置示例和实际文件检查见[配置并检查文件访问权限](file-access.md)。Windows 已准备路径、macOS 未声明路径与 Linux bind／Landlock 的边界不同。

Windows 的 Job/UI 与初始桌面使用受支持版本的 CLI 启动参数，不是本页 Candidate 的文件权限字段。各组取值、默认行为和底层 API 边界见 [Windows 系统与桌面防护](windows-security.md)。

以下路径相对于 Windows Candidate 的 `policy` 部分。默认范围见[插件默认防护](defaults.md)。

| 字段／取值 | 作用 | 使用时注意 |
| --- | --- | --- |
| `filesystem_coverage.root` | 文件访问的覆盖基线；公开插件快照为 `read_write` | 不表示“只有默认工作区可写” |
| `filesystem[].path` | 规则针对的文件或目录位置 | 按实际解析后的路径核对；备份位置、迁移位置和另一个磁盘不自动覆盖 |
| `access: deny` | 拒绝对目标的访问 | 用自有测试目标验证读取及相关操作被拒绝 |
| `access: read_only` | 允许读取，限制修改 | 内容仍可被读取；它本身不阻止将内容发给模型 |
| `access: read_write` | 允许相应读写操作 | 包括可能产生破坏的覆盖或删除；不是自动备份 |
| `access: host` | 对应兼容性条目沿用宿主行为 | 公开回收站条目采用此值；不是额外拒绝规则 |
| `inheritance: descendants` | 将目录规则的范围延伸到后代 | 需连同目标路径和其他具体规则检查 |
| `lifecycle` | 区分已存在的位置与准备时创建的位置 | 属于配置与准备契约，不是应用页面中的权限开关 |
| `id`、`source` | 标记规则及来源，便于识别 | 改名字不等于增加保护或授权 |

`security_domain_id` 标识一组原生安全资源；`integrations` 标记集成。它们不是用来打开网站过滤或让进程自动获得保护的开关。通过正式配置与授权入口操作，不直接改这些标识来绕过现有流程。

## 网络与 PII 字段

这组字段来自公开的 Windows PII 集成示例，位于 `policy.network`。**它们不是 DSH／OpenCode 插件默认配置，也不是已确认开放的插件页面设置。**

| 字段 | 作用 |
| --- | --- |
| `mode: host` | 沿用宿主网络；公开接入插件默认采用此模式 |
| `mode: proxy` | 在支持该模式的产品配置中使用 FinSAFE 代理路径；仍需验证实际请求经过该路径 |
| `tls_terminate: true` | 允许检查经过该路径的 HTTPS 内容；还需匹配产品、证书信任及支持的协议格式 |
| `endpoints` | 配置允许访问的目标；示例的 `["*.*"]` 是宽泛范围，不是严格白名单 |
| `llm_content.retention` | 控制示例所述的原文留存；不是拦截或脱敏开关 |
| `llm_content.max_body_bytes` | 请求体大小上限；示例为 `16777216`，即 16 MiB，不表示任意大小或格式都被检查 |
| `llm_content.plugins` | 内容检测器列表；目前只选择第一项，其余不会作为后备依次运行 |
| `detector: pii`、`categories` | 使用内置 PII 检测，选择支持的类别；公开示例列出 `global.email`、`cn.resident_id` |
| `detector: external`、`executable` | 使用单独交付的外部检测器 EXE；该程序作为受信任扩展在 AppContainer 外运行 |
| 所选条目的 `on_finding` | 命中后的处理：`warning` 允许发送，`block` 阻止发送，`approval_required` 等待审批 |
| 外部条目的 `allow_rewrite` | 允许应用插件返回的有效文本修改；不保证插件一定返回修改 |
| 外部条目的 `timeout_ms` | 限制外部检测器的启动／调用等待；公开示例为 `2000` 毫秒，不是模型请求的总超时 |

发送与脱敏的实际结果见[网络访问、外泄与 PII](network-pii.md)。启用原文留存时，也应按所用产品的留存机制管理这些记录的访问和保存；不能把“发给模型的文本已脱敏”理解成“所有本地原文都已删除”。

## 资源字段

运行时限、内存、进程数和 CPU 限制属于 FinSAFE 的能力，应按平台、可执行文件版本、执行模式和主机前提选择。Agent 接入另外决定哪些进程进入受保护边界。

单位、范围、默认值、配置方式、Windows 有界示例、触限结果，以及服务／预算边界，统一见[运行时限与资源限制](resource-limits.md)。

### 平台证据

资源指南区分已安装 Windows 0.11.84 实测与 0.11.85 前置检查失败，并分别引用 macOS／Linux 0.11.48 结果。[Windows 资源证据](../reference/windows-verification-2026-12-03.md#资源限制)包含 Job 整体内存、进程数和超时检查，以及被测 `run` 未执行 CPU 配额的结果。其他入口保留各自的证据限制。

### Windows 插件默认值

已核对的 DSH／OpenCode Candidate 快照将 `timeout_ms`、`memory_max`、`pids_max` 设为 `max`，并保留 `cpu_max: '100000 100000'`。这些是接入基线，不是统一产品默认值。来源见[插件默认防护](defaults.md)，含义见[默认值与不设上限](resource-limits.md#默认值与不设上限)。插件没有滑块，不表示产品没有配置接口。

## 保存之后怎样生效

公开 PII 示例区分下面的阶段：

1. `candidate.yaml` 保存期望配置。仅改此文件，不证明运行中的请求处理已改变。
2. 原有 `config materialize` 命令生成 `effective.yaml`。
3. 原有 Inspector 刷新操作让之后处理的请求使用新内容设置；已在处理中的请求保留原设置。没有 Inspector 运行时，下次正常受保护启动加载配置。
4. 需要新授权的网络范围或 TLS 变更，仍需经过原有授权流程。示例脚本不替用户完成授权。

示例脚本会备份 Candidate 与 Effective，再应用完整网络配置。生成或刷新失败时按实际错误处理；它没有自动回滚，也不负责把接入插件迁移成另一种网络产品。不要用完整示例覆盖现有更窄的目标范围、其他权限或另一实例的配置。

完整流程与失败后的恢复说明见[脱敏示例接入](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md)；协议与文本边界见[PII 协议](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md)。
