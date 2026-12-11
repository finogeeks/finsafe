---
pageType: record
---

# 各平台的配置与实测记录

[English](../../en/reference/platform-records.md)

用本页带日期的平台表查找证据及未验证组合。Windows 插件的宿主网络不能证明启用了检查；macOS 本地检测器结果不能证明模型请求覆盖；Linux Docker 结果不能证明原生服务器或完整 Agent 验收。[证据索引](verification.md)保留这些限制。本次串联指南不声称新增产品实测。

## 各平台的配置与实测记录 {#按平台查看防护范围}

下表保留接入默认值和产品测试的观察快照。它们说明指定配置的证据，不是产品支持矩阵，也不要求每项能力都通过 Agent 测试。设置和平台条件见[能力指南](../protection/README.md)；Agent 相关观察仅说明所测接入的覆盖。

下表 Windows 默认值只指 **DSH 和 OpenCode 0.11.85 随包配置**，于 2026-12-03 核对。macOS 个人 CLI 格子在同一天对照公开 v0.11.85 归档实测（可执行文件为 **finsafe 0.11.48**）。Linux 个人 CLI 的 `run` 格子在同一天用配套 linux-x64 归档在特权 Docker Desktop 中实测（同样是 **finsafe 0.11.48**）。仍没有适用于所有 Agent 的共用默认策略。**未验证** 表示缺少相应检查，不等于已知不支持。每行链接提供具体说明。

| 你想控制什么 | Windows | macOS | Linux |
| --- | --- | --- | --- |
| [文件访问](../protection/defaults.md) | 默认可写，列出的目录禁止或只读；调整需用受支持的[配置入口](../protection/configuration.md)。 | 显式 wrapper YAML：Seatbelt 默认拒绝。已声明工作区可写；已声明只读目录可读；未声明的自定义凭据路径和工作区 `.env` 被拒绝。没有共用的 Agent 默认策略。见[平台条件](../overview/linux-macos.md)。 | 显式 wrapper YAML + bubblewrap 挂载。工作区可写；已声明只读目录是只读文件系统；未声明写入被拒绝。工作区 `.env` 的 deny-read 生效。公开 linux-x64 **无 Landlock** 时未声明自定义凭据**仍可读**。另用 aarch64 unix CLI 且 **Landlock ABI 8** 时，工作目录**外**同类路径被拒绝。见[主机条件](../overview/linux-macos.md)。 |
| [网络外发与 PII](../protection/network-pii.md) | 默认宿主网络；代理、TLS、PII 需另行配置并检查实际请求路径。 | 显式 `network: host` 允许访问自有回环接收端。host 网络 Codex 转发原始合成 PII。广告入口 `finsafe codex` TLS 失败（`UnknownIssuer`）。可选端口拒绝（80/443）和 `network: none` 拦住了对应探测。本地 `privacy verify` 是另一条 CLI。 | 显式 `network: host` 允许访问自有回环接收端。`network: none` 拦住回环（curl 7）和 DNS（curl 6）。未测 Agent 请求覆盖和 PII 检查。 |
| [凭据文件](../protection/defaults.md) | 默认禁止列出的目录；自定义位置需另设规则。 | 未声明的自定义位置被默认拒绝。内置 deny-read 覆盖工作区 `.env`。凭据注入和远程 API 授权未验证。 | 工作区 `.env` 掩码拒绝读取。文件存在时 `~/.ssh/id_rsa` 的 deny-read 生效。公开 linux-x64 无 Landlock 时未声明自定义路径仍可读；另用 unix CLI 且 Landlock ABI 8 时，工作目录外同类路径被拒绝。凭据注入未验证。 |
| [进程与工具](../agents/compatibility.md) | 保护 Host 及受控工具；不包含桌面 Main 和独立服务。 | `run` 约束启动的程序；`self-confine` 会 exec 到 broker。Codex 0.152.0 经 host 网络 `run` 完成文件工具。`finsafe hermes` 在 Seatbelt 下启动了 Hermes 0.21.0。主机 UI、浏览器和 MCP 服务仍在边界外。 | 公开 linux-x64：`run` 使用 `linux-desktop-isolated`／bubblewrap；`self-confine` 失败关闭。另用 aarch64 unix CLI 0.9.105：`self-confine` echo／ssh／区外写入通过；`run` 下 Codex 0.173.0 与 Claude 2.1.335 `--version` 通过。不是完整 Agent LLM。 |
| [桌面与设备](../protection/windows-security.md) | AppContainer 与生效的 Job/UI 设置；仍有同桌面截屏限制。 | 不支持 Windows Job/UI。`finsafe --visual` 是本机回环网页，不是桌面截屏控制。未测试摄像头／麦克风。 | 不支持 Windows Job/UI。未测试摄像头／麦克风。 |
| [运行记录](../architecture/inspector.md) | 需有 Inspector 请求路径和保留设置；保护状态不能证明已记录内容。 | `run --json` 记录 Seatbelt 后端、摘要、超时和内部错误。`--audit`／`explain` 未把已观察到的文件系统 EPERM 归类。完整对话记录和 Windows Inspector 界面未验证。 | `run --json` 记录 bubblewrap 后端和摘要。`explain` 未发现已归类拒绝。完整对话记录和 Windows Inspector 界面未验证。 |
| [资源限制](../protection/resource-limits.md) | 时限、内存、进程数字段默认 `max`；CPU 执行效果需验证。 | `timeout_ms` 结束了短任务 `run`。内存与进程数探测超过配置值。演示健康接口将 CPU 报告为未强制执行，未测量 CPU 配额。Linux cgroup 配额不适用。 | `timeout_ms` 结束了短任务 `run`。`memory_max: 32M` 退出 137；`pids_max: 2` 无法 fork；`cpu_max` 约 10% 限制了 2 秒忙循环。Overlay helper 在嵌套 overlay2 上失败，在 tmpfs 暂存上通过。 |
| [停止与清理](../getting-started/install.md) | 按集成流程操作；不撤销文件改动或第三方凭据。 | `timeout_ms` 会停止该次 `run`。向 wrapper 发送 SIGTERM 后子进程仍在运行（被过继到 PID 1）。删程序包前先结束任务。 | `timeout_ms` 会停止该次 `run`。`network: host` 下 SIGTERM 后子进程仍在运行；`network: none` 下子进程退出。删程序包前先结束任务。 |

### 这些依据能说明什么

Windows 默认值可在固定版本的 [DSH 配置](https://github.com/finogeeks/finsafe/blob/febda2c1fec68bee6405d1363c83a6df6578c4c5/integrations/dsh/windows/policy/candidate.yaml)和 [OpenCode 配置](https://github.com/finogeeks/finsafe/blob/febda2c1fec68bee6405d1363c83a6df6578c4c5/integrations/opencode/windows/policy/candidate.yaml)中核对。这些是配置依据，不是一次新的 Agent 安装测试。

macOS 个人 CLI 格子依据 2026-12-03 对 [`v0.11.85`](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85) `finshield-0.11.85-macos-arm64.tar.zst` 的实测（SHA-256 `38fbe07955cea277e640db66c8f32b6e88212e2d37135fddf00b5f25ae21569a`）。该归档复用 v0.11.48 Apple Silicon CLI（`finsafe 0.11.48`）。主机：macOS 26.6.1（25G76），arm64，系统提供 `/usr/bin/sandbox-exec`。入口：显式 `finsafe --policy` 的 `run` 和 `self-confine`、`visual-sandbox`，以及 `finsafe hermes`。`visual-sandbox` 的文件保险箱／网站白名单／超时对照是组件演示，不是完整 Agent 验收。Hermes 一次性 LLM 任务因缺少 Nous 登录而未完成。[macOS Codex 记录](macos-verification-2026-12-03.md)补充同一归档上已登录的完整 Agent 任务。

Linux 个人 CLI 的 `run` 格子依据同一天对 `finshield-0.11.85-linux-x64.tar.zst` 的实测（SHA-256 `496aa373a251e2114cccc268293e5b0c1990e9143967379f2311a41344d9f90e`；可执行文件 **finsafe 0.11.48**，并含 `finsafe-helper`、`finsafe-supervisor`、`finsafe-landlock-shim`）。环境：特权 Docker Desktop 29.7.2，Ubuntu 24.04.5，内核 7.0.12-linuxkit，Apple Silicon 主机上的 linux/amd64 用户态。该公开 x64 客户机 `probe`：bubblewrap 0.9.0 就绪；cgroup 可用；无 Landlock；`seccomp_functional` 为 no。随后 Overlay helper 在 tmpfs 暂存上通过。同一内核上另用 aarch64 unix CLI **0.9.105** 报告 Landlock ABI 8；那不是公开 x64 归档。[Linux 记录](linux-verification-2026-12-03.md)同时保留两者。详见[平台介绍](../overview/linux-macos.md)和[兼容矩阵](../agents/compatibility.md)。

有字段或实现，说明功能怎样工作；有发布版本和受支持入口，说明用户怎样获得它；有测试记录，才说明指定版本、设置和操作下发生了什么。判断自己的环境是否已经验证时，要一起看这三层。[已有测评](../agents/compatibility.md#证据与更新)仍保留原来的条件和测试日期。
