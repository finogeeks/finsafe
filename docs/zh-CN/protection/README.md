# FinShield 到底防护什么

[English](../../en/protection/README.md) · [文档首页](../README.md)

FinShield 为受保护的执行环境提供文件访问、系统、网络与内容检查、资源控制等能力。具体支持情况取决于操作系统、产品版本、执行模式和主机前提。本页说明这些产品能力；[Agent 兼容矩阵](../agents/compatibility.md)说明哪些应用能够接入，以及接入后覆盖哪些进程或请求。

## 从任务找到实际生效的控制

先按[任务选择方案](../overview/README.md#choose-controls)，再沿[执行边界与数据流](../architecture/README.md#execution-boundaries)确认范围。对每项所需控制，通过下表的能力指南找到设置与前提，核对选定入口的[默认值](defaults.md)，并按[配置生效流程](configuration.md)操作。可配置字段、随包默认值和实测结果分别回答不同问题。

用本页带日期的平台表查找证据及未验证组合。Windows 插件的宿主网络不能证明启用了检查；macOS 本地检测器结果不能证明模型请求覆盖；Linux Docker 结果不能证明原生服务器或完整 Agent 验收。[证据索引](../reference/verification.md)保留这些限制。本次串联指南不声称新增产品实测。

## 产品能力

| 你想控制什么 | 能力说明 | 需要确认的条件 |
| --- | --- | --- |
| 文件读取与修改 | [文件访问权限](file-access.md) | 有效路径规则、准备状态和平台执行效果 |
| 系统与桌面操作 | [Windows 系统与桌面防护](windows-security.md) | Windows 版本、执行模式和有效 Job/UI 权限 |
| 网络目标与外发敏感内容 | [网络访问、外泄与 PII](network-pii.md) | 网络模式、支持的协议、TLS 信任和实际检查路径 |
| 运行时限、内存、进程数与 CPU | [资源字段](resource-limits.md) | 平台、产品版本、执行模式和主机前提；这些属于 FinSAFE 的能力 |

验证产品能力时，可以在选定的受保护执行模式中运行小程序或合成负载，无需先登录 Agent 或完成模型驱动任务。接入验证另行检查 Agent 的实际任务是否进入受保护进程或内容检查路径。

## 接入的默认配置

接入方案会选择配置和启动方式。其默认值说明该接入的行为，不能代表 FinSAFE 的全部能力。公开的 DSH 和 OpenCode Windows 插件默认使用 `network.mode: host`；显示“已受保护”不表示启用了网站限制、HTTPS 检查或 PII 脱敏。它们的随包文件规则见下文及[插件默认防护](defaults.md)。

| 使用方式 | 本页怎样解释防护 |
| --- | --- |
| DSH／OpenCode Desktop 的 Windows 接入插件 | 按公开随包配置说明默认文件边界及系统／桌面防护；网络默认为 `host` |
| 支持内容检查的 Windows FinShield 配置及 PII 开发集成 | 按有效配置检查代理、TLS、允许目标和检测器；不能把开发示例当成接入插件默认值 |
| WorkBuddy、Hermes、Codex、Claude 等其他入口 | 先核对各自[兼容范围](../agents/compatibility.md)，不直接套用 DSH／OpenCode 的默认配置 |
| macOS 个人 CLI | 使用所选 Seatbelt 策略及 [macOS 安装入口](../getting-started/install.md#macos)。个人 CLI 的 `run`／`self-confine`／`visual-sandbox` 已于 2026-12-03 实测。Codex 经 host 网络 `run` 的完整 Agent 见 [macOS 记录](../reference/macos-verification-2026-12-03.md) |
| Linux 个人 CLI | 核对所选策略与 [Linux 主机条件](../getting-started/install.md#linux)。个人 CLI 的 `run` 已于 2026-12-03 在 Docker 中实测；配套 helper／shim 须来自同一归档。公开 linux-x64 的 Agent LLM 未完成。限制见 [Linux 记录](../reference/linux-verification-2026-12-03.md) |
| 各平台的托管／SaaS 部署 | 通过[企业方案](../enterprise/README.md)确认实际交付入口、策略管理和记录范围；个人版默认值不能说明租户隔离或服务行为 |

## 各平台的配置与实测记录 {#按平台查看防护范围}

下表保留接入默认值和产品测试的观察快照。它们说明指定配置的证据，不是产品支持矩阵，也不要求每项能力都通过 Agent 测试。设置和平台条件见上方能力指南；Agent 相关观察仅说明所测接入的覆盖。

下表 Windows 默认值只指 **DSH 和 OpenCode 0.11.85 随包配置**，于 2026-12-03 核对。macOS 个人 CLI 格子在同一天对照公开 v0.11.85 归档实测（可执行文件为 **finsafe 0.11.48**）。Linux 个人 CLI 的 `run` 格子在同一天用配套 linux-x64 归档在特权 Docker Desktop 中实测（同样是 **finsafe 0.11.48**）。仍没有适用于所有 Agent 的共用默认策略。**未验证** 表示缺少相应检查，不等于已知不支持。每行链接提供具体说明。

| 你想控制什么 | Windows | macOS | Linux |
| --- | --- | --- | --- |
| [文件访问](defaults.md) | 默认可写，列出的目录禁止或只读；调整需用受支持的[配置入口](configuration.md)。 | 显式 wrapper YAML：Seatbelt 默认拒绝。已声明工作区可写；已声明只读目录可读；未声明的自定义凭据路径和工作区 `.env` 被拒绝。没有共用的 Agent 默认策略。见[平台条件](../overview/linux-macos.md)。 | 显式 wrapper YAML + bubblewrap 挂载。工作区可写；已声明只读目录是只读文件系统；未声明写入被拒绝。工作区 `.env` 的 deny-read 生效。公开 linux-x64 **无 Landlock** 时未声明自定义凭据**仍可读**。另用 aarch64 unix CLI 且 **Landlock ABI 8** 时，工作目录**外**同类路径被拒绝。见[主机条件](../overview/linux-macos.md)。 |
| [网络外发与 PII](network-pii.md) | 默认宿主网络；代理、TLS、PII 需另行配置并检查实际请求路径。 | 显式 `network: host` 允许访问自有回环接收端。host 网络 Codex 转发原始合成 PII。广告入口 `finsafe codex` TLS 失败（`UnknownIssuer`）。可选端口拒绝（80/443）和 `network: none` 拦住了对应探测。本地 `privacy verify` 是另一条 CLI。 | 显式 `network: host` 允许访问自有回环接收端。`network: none` 拦住回环（curl 7）和 DNS（curl 6）。未测 Agent 请求覆盖和 PII 检查。 |
| [凭据文件](defaults.md) | 默认禁止列出的目录；自定义位置需另设规则。 | 未声明的自定义位置被默认拒绝。内置 deny-read 覆盖工作区 `.env`。凭据注入和远程 API 授权未验证。 | 工作区 `.env` 掩码拒绝读取。文件存在时 `~/.ssh/id_rsa` 的 deny-read 生效。公开 linux-x64 无 Landlock 时未声明自定义路径仍可读；另用 unix CLI 且 Landlock ABI 8 时，工作目录外同类路径被拒绝。凭据注入未验证。 |
| [进程与工具](../agents/compatibility.md) | 保护 Host 及受控工具；不包含桌面 Main 和独立服务。 | `run` 约束启动的程序；`self-confine` 会 exec 到 broker。Codex 0.152.0 经 host 网络 `run` 完成文件工具。`finsafe hermes` 在 Seatbelt 下启动了 Hermes 0.21.0。主机 UI、浏览器和 MCP 服务仍在边界外。 | 公开 linux-x64：`run` 使用 `linux-desktop-isolated`／bubblewrap；`self-confine` 失败关闭。另用 aarch64 unix CLI 0.9.105：`self-confine` echo／ssh／区外写入通过；`run` 下 Codex 0.173.0 与 Claude 2.1.335 `--version` 通过。不是完整 Agent LLM。 |
| [桌面与设备](windows-security.md) | AppContainer 与生效的 Job/UI 设置；仍有同桌面截屏限制。 | 不支持 Windows Job/UI。`finsafe --visual` 是本机回环网页，不是桌面截屏控制。未测试摄像头／麦克风。 | 不支持 Windows Job/UI。未测试摄像头／麦克风。 |
| [运行记录](../architecture/inspector.md) | 需有 Inspector 请求路径和保留设置；保护状态不能证明已记录内容。 | `run --json` 记录 Seatbelt 后端、摘要、超时和内部错误。`--audit`／`explain` 未把已观察到的文件系统 EPERM 归类。完整对话记录和 Windows Inspector 界面未验证。 | `run --json` 记录 bubblewrap 后端和摘要。`explain` 未发现已归类拒绝。完整对话记录和 Windows Inspector 界面未验证。 |
| [资源限制](resource-limits.md) | 时限、内存、进程数字段默认 `max`；CPU 执行效果需验证。 | `timeout_ms` 结束了短任务 `run`。内存与进程数探测超过配置值。演示健康接口将 CPU 报告为未强制执行，未测量 CPU 配额。Linux cgroup 配额不适用。 | `timeout_ms` 结束了短任务 `run`。`memory_max: 32M` 退出 137；`pids_max: 2` 无法 fork；`cpu_max` 约 10% 限制了 2 秒忙循环。Overlay helper 在嵌套 overlay2 上失败，在 tmpfs 暂存上通过。 |
| [停止与清理](../getting-started/install.md) | 按集成流程操作；不撤销文件改动或第三方凭据。 | `timeout_ms` 会停止该次 `run`。向 wrapper 发送 SIGTERM 后子进程仍在运行（被过继到 PID 1）。删程序包前先结束任务。 | `timeout_ms` 会停止该次 `run`。`network: host` 下 SIGTERM 后子进程仍在运行；`network: none` 下子进程退出。删程序包前先结束任务。 |

### 这些依据能说明什么

Windows 默认值可在固定版本的 [DSH 配置](https://github.com/finogeeks/finsafe/blob/febda2c1fec68bee6405d1363c83a6df6578c4c5/integrations/dsh/windows/policy/candidate.yaml)和 [OpenCode 配置](https://github.com/finogeeks/finsafe/blob/febda2c1fec68bee6405d1363c83a6df6578c4c5/integrations/opencode/windows/policy/candidate.yaml)中核对。这些是配置依据，不是一次新的 Agent 安装测试。

macOS 个人 CLI 格子依据 2026-12-03 对 [`v0.11.85`](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85) `finshield-0.11.85-macos-arm64.tar.zst` 的实测（SHA-256 `38fbe07955cea277e640db66c8f32b6e88212e2d37135fddf00b5f25ae21569a`）。该归档复用 v0.11.48 Apple Silicon CLI（`finsafe 0.11.48`）。主机：macOS 26.6.1（25G76），arm64，系统提供 `/usr/bin/sandbox-exec`。入口：显式 `finsafe --policy` 的 `run` 和 `self-confine`、`visual-sandbox`，以及 `finsafe hermes`。`visual-sandbox` 的文件保险箱／网站白名单／超时对照是组件演示，不是完整 Agent 验收。Hermes 一次性 LLM 任务因缺少 Nous 登录而未完成。[macOS Codex 记录](../reference/macos-verification-2026-12-03.md)补充同一归档上已登录的完整 Agent 任务。

Linux 个人 CLI 的 `run` 格子依据同一天对 `finshield-0.11.85-linux-x64.tar.zst` 的实测（SHA-256 `496aa373a251e2114cccc268293e5b0c1990e9143967379f2311a41344d9f90e`；可执行文件 **finsafe 0.11.48**，并含 `finsafe-helper`、`finsafe-supervisor`、`finsafe-landlock-shim`）。环境：特权 Docker Desktop 29.7.2，Ubuntu 24.04.5，内核 7.0.12-linuxkit，Apple Silicon 主机上的 linux/amd64 用户态。该公开 x64 客户机 `probe`：bubblewrap 0.9.0 就绪；cgroup 可用；无 Landlock；`seccomp_functional` 为 no。随后 Overlay helper 在 tmpfs 暂存上通过。同一内核上另用 aarch64 unix CLI **0.9.105** 报告 Landlock ABI 8；那不是公开 x64 归档。[Linux 记录](../reference/linux-verification-2026-12-03.md)同时保留两者。详见[平台介绍](../overview/linux-macos.md)和[兼容矩阵](../agents/compatibility.md)。

有字段或实现，说明功能怎样工作；有发布版本和受支持入口，说明用户怎样获得它；有测试记录，才说明指定版本、设置和操作下发生了什么。判断自己的环境是否已经验证时，要一起看这三层。[已有测评](../agents/compatibility.md#证据与更新)仍保留原来的条件和测试日期。

## Windows 插件的默认防护能带来什么

以下 DSH／OpenCode Windows 场景需从受保护入口运行，并核对相应的有效配置和授权。这些不是其他集成的默认值。

| 你关心的事 | 防护作用 | 仍需知道的边界 |
| --- | --- | --- |
| Agent 读取 SSH、云服务或浏览器资料 | 随包配置明确拒绝访问已列出的敏感目录，例如 `.ssh`、`.aws`、Chrome／Edge 用户资料目录 | 按路径覆盖；自定义位置或未列出的文件不自动获得同样保护 |
| Agent 覆盖或删除重要文件 | `deny` 拒绝访问；`read_only` 允许读取并限制写入 | 允许写入的目录仍可能被修改或删除；防护不提供文件备份或撤销 |
| Agent 摄录或干扰桌面 | AppContainer 与有效 Job/UI 限制共同约束设备和桌面操作 | 不保证阻止所有截屏方法；同桌面屏幕读取等边界见 [Windows 系统与桌面防护](windows-security.md) |
| Agent 结束其他进程或改系统设置 | 受保护进程受到 Windows 权限边界约束 | 不能把某项成功测评扩展成对所有系统操作的保证 |
| Agent 访问网站或向模型发送文本 | 默认接入插件仍使用宿主网络 | 默认没有 FinShield 网站黑名单，也没有由该配置启用的 PII 检查 |

完整的默认目录范围、兼容性例外及允许操作见[插件默认防护](defaults.md)。公开测评及其版本、条件见[产品机制与测评资料（历史）](../reference/whitepaper.md)；测评场景数不用于证明 PII 检测率。

## 三个常见问题

**装上插件后，只有工作区能写吗？**

公开插件配置的 `filesystem_coverage.root` 是 `read_write`，再列出拒绝和只读规则。这不是“所有工作区外文件默认禁止”的配置。`.env` 也不是这两份公开默认配置中的通用文件名拒绝规则。重要资料应核对实际路径及生效规则，见[默认范围](defaults.md)。

**哪些网站不能访问？**

当前两种插件的默认配置没有 FinShield 目标白名单或网站分类拦截。主机自身的防火墙、企业网络或网站服务仍可能拒绝请求。需要限制目标时，必须使用支持该功能的接入方式并配置允许目标；不能只看“已受保护”状态，见[网站访问规则](network-pii.md#哪些网站会被阻止)。

**检测到身份证号，就一定不会发出去吗？**

要先有实际覆盖请求的内容检查。检测命中后，`warning` 允许发送，`block` 阻止发送，`approval_required` 等待审批。脱敏还需要有效替换文本及相应改写许可。详见[命中后怎样处理](network-pii.md#pii-命中后怎样处理)。

## 配置项怎么影响行为

- [插件默认防护](defaults.md)：默认目录、写入范围和保护对象。
- [文件访问权限](file-access.md)：分平台操作示例、可写工作目录、只读资料、敏感路径与独立文件检查。
- [配置项作用与生效](configuration.md)：路径权限、网络、PII、资源字段，以及目前哪些入口已经公开。
- [Windows 系统与桌面防护](windows-security.md)：Job/UI 分组、底层 API 访问、进程与注册表权限、兼容性取舍及验证边界。
- [网络访问、外泄与 PII](network-pii.md)：允许目标、内容检查、告警／阻断／审批与脱敏。
- [记录与诊断](records.md)：可用记录入口、拒绝证据、保留范围和脱敏支持资料。
- [会话、停止与清理](lifecycle.md)：执行退出、保留文件、并行边界、授权与移除。

产品能力、配置接口和实际生效状态需要分别说明。插件没有某个界面控件，不表示产品不具备该能力；还需核对其他受支持配置接口、适用版本与执行模式。

## 怎样验证自己受到了什么保护

范围：用户确认当前防护。输入：产品／平台版本、执行模式、测试程序和有效配置。验证接入时，另记 Agent 与启动方式。输出：允许与拒绝操作的实际结果；错误保留原始原因。不改变现有产品授权流程。

```mermaid
flowchart TD
    A[确认能力与执行模式] --> B[核对实际保护状态和有效配置]
    B --> C[用自有测试数据验证允许与拒绝操作]
    C --> D[核对真实文件结果及实际发送内容]
    D --> E[记录版本、配置与结果]
```

先保存任务，在自有测试目录分别测试可写、只读及禁止访问的目标。网络与 PII 使用合成文本及自有接收端验证；不要用真实凭据或客户数据做测试。输入框里的文本、模型口头拒绝和独立开发工具测试成功，都不能代替实际文件结果或真实转发载荷。[防护自检](verify.md)提供文件准备、各平台入口、实际结果核对及清理步骤；[证据索引](../reference/verification.md)列出带日期结果、限制与剩余的原生 Linux／其他 Agent 缺口。
