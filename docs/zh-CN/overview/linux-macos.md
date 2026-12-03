# FinShield 在 macOS 和 Linux 上的防护

[English](../../en/overview/linux-macos.md) · [文档目录](../README.md)

先选操作系统，再选 Agent 接入方式。macOS 和 Linux 使用不同的主机机制。它们的 CLI 策略不是 Windows 插件配置，Windows 测评也不能证明这两个平台的效果。[防护对照表](../protection/README.md#按平台查看防护范围)提供各项能力的指南入口。

## macOS

文档中的本机执行路径通过系统 `sandbox-exec` 使用 Seatbelt。所选策略控制文件、进程和网络访问，不使用 Linux helper 或 cgroup 配额。平台文档说明了短任务时限。[12 月 3 日 macOS 记录](../reference/macos-verification-2026-12-03.md)在可执行 0.11.48 上观察到短 `run` 超时；内存和进程数探测仍超过配置值。

从 [macOS 安装](../getting-started/install.md#macos)开始，再在[兼容矩阵](../agents/compatibility.md)中选择 Agent。CLI 示例供适配参考，不是对所有当前 Agent 版本的新验收。直接启动桌面应用不是同一个入口。macOS 不提供 Windows Job/UI 选项，本页也没有确认同等桌面或设备覆盖。

## Linux

文档中的执行路径使用 bubblewrap 文件系统视图和命名空间，并在适用时使用 seccomp、Landlock。资源配额依赖 cgroup v2 和主机委派。内核支持、授权及配套 helper 会影响实际约束；共用的策略字段不能代替这些前置条件。

从 [Linux 安装](../getting-started/install.md#linux)开始，核对该版本主机要求，再从兼容矩阵选择 Agent 入口。配套程序要来自同一程序包。进程启动成功不等于完整工具链已经通过测试。Linux 不提供 Windows Job/UI 选项。

[12 月 3 日 Linux 记录](../reference/linux-verification-2026-12-03.md)使用 Docker Desktop linuxkit，不是原生 Landlock 主机。未声明路径读取成功。`self-confine` 失败关闭。没有 Linux Agent CLI。

## 默认行为与可选能力

| 你想知道什么 | macOS 个人 CLI | Linux 个人 CLI |
| --- | --- | --- |
| 哪些文件可以修改？ | 核对所选 Seatbelt 策略和实际路径。带日期的 Codex `run` 与个人 CLI 记录使用显式 YAML，不是共用 Agent 默认值。 | 核对所选文件系统策略及主机执行效果。Docker linuxkit 上未声明读取成功；工作区外绑定挂载写入被拒。 |
| 是否检查外发请求？ | host 网络 Codex 转发了原始合成 PII。广告入口 `finsafe codex` privacy-guard TLS 失败（`UnknownIssuer`）。 | host 模式个人 CLI 到达自有接收端。没有 Linux Agent 请求路径被检查。 |
| 会记录什么？ | 执行与出口记录取决于入口和已启用的数据来源，未确认完整对话采集或与 Windows 相同的界面。 | 执行与出口记录取决于入口和已启用的数据来源，未确认完整对话采集或与 Windows 相同的界面。 |
| 停止后会怎样？ | 更换或删除程序包前先结束受保护任务；留存文件和凭据需分别处理。 | 更换或删除程序包前先结束受保护任务；留存文件和凭据需分别处理。 |

[平台图解资料](linux-macos.html)解释这些机制，不是新版本的测试证据。网络过滤、内容检查和凭据处理各有条件，见[网络与 PII](../protection/network-pii.md)。有策略示例或实现字段，不代表已经提供用户设置入口。没有受支持入口说明时，不能把该能力当成可直接配置的功能。

允许写入的文件仍可能被修改或删除，允许读取的内容仍可能通过允许的网络路径发出。自定义凭据位置和工作区外路径需要单独核对。重要资料应备份；执行边界不提供通用回滚或进程快照保证。

## 桌面、托管与 SaaS 范围

本页的 CLI 说明不代表每个 Agent 都有已发布的桌面或插件接入。实际交付入口见兼容矩阵，缺少安装证据的组合仍为未验证。不要沿用 DSH／OpenCode Windows 插件默认值。

托管策略或 SaaS 部署需通过[企业方案](../enterprise/README.md)确认交付界面、平台、授权、记录和保留范围。个人 CLI 行为不能证明租户隔离、托管默认值或远程服务的生命周期。

## 验证自己的入口

[文件访问对照演示](../getting-started/demos.md)使用合成样例，并显示实际命令和结果。指南说明了 v0.11.85 归档复用 v0.11.48 CLI 文件的情况。这项组件演示不能证明某个 Agent 的完整工具链已经通过验证。

按[安装检查](../getting-started/install.md#验证授权范围)使用可丢弃数据，核对实际文件结果，记录平台、FinShield 和 Agent 版本、所选策略及证据。带日期结果以及原生 Linux／其他 Agent 缺口见[证据索引](../reference/verification.md)。
