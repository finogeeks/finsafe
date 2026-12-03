# FinShield 在 macOS 和 Linux 上的防护

[English](../../en/overview/linux-macos.md) · [文档目录](../README.md)

先选操作系统，再选 Agent 接入方式。macOS 和 Linux 使用不同的主机机制。它们的 CLI 策略不是 Windows 插件配置，Windows 测评也不能证明这两个平台的效果。[防护对照表](../protection/README.md#按平台查看防护范围)提供各项能力的指南入口。

## macOS

本机执行路径通过系统 `sandbox-exec` 使用 Seatbelt。所选策略控制文件、进程和网络访问，不使用 Linux helper 或 cgroup 配额。

2026-12-03 在 macOS 26.6.1 arm64 主机上运行了公开 v0.11.85 归档（可执行文件为 **finsafe 0.11.48**，复用 v0.11.48）。显式 wrapper YAML 下，Seatbelt 默认拒绝：已声明工作区可读写，已声明只读目录可读，未声明的自定义凭据路径、工作区 `.env` 以及工作区外写入被拒绝。`timeout_ms` 结束了短任务 `run`。YAML 中的 `memory_max`／`pids_max`／`cpu_max` 未强制执行。`network: host` 能访问自有回环接收端；拒绝 80/443 时访问 example.com:443 返回 curl 7；`network: none` 时回环为 curl 7、DNS 为 curl 6。`finsafe --visual` 的本地对照页中，文件保险箱、网站白名单和超时车道与上述结果一致。`finsafe hermes` 在 Seatbelt 下 exec 了 Hermes 0.21.0 并开启 privacy_guard；一次性 LLM 因缺少 Nous 登录而停止。向 `run` wrapper 发送 SIGTERM 后子进程仍在运行（被过继到 PID 1）。`--audit` 和 `explain` 未把已观察到的文件系统 EPERM 归类。同一归档上后续已登录 Codex CLI 0.152.0 完整 Agent 任务见[12 月 3 日 macOS 记录](../reference/macos-verification-2026-12-03.md)。广告入口 `finsafe codex` privacy-guard TLS 失败（`UnknownIssuer`）。

从 [macOS 安装](../getting-started/install.md#macos)开始，再在[兼容矩阵](../agents/compatibility.md)中选择 Agent。未实测的 Agent 仍要把 CLI 示例当作适配材料。直接启动桌面应用不是同一个入口。macOS 不提供 Windows Job/UI。`visual-sandbox` 是回环网页，不是桌面截屏控制。

## Linux

执行路径使用 bubblewrap 文件系统视图和命名空间，并在主机提供时使用 seccomp、Landlock。资源配额依赖 cgroup v2 和主机委派。内核支持、授权及配套 helper 会影响实际约束；共用的策略字段不能代替这些前置条件。

2026-12-03 在特权 Docker Desktop 中运行了公开 v0.11.85 linux-x64 归档（可执行文件 **finsafe 0.11.48**，含 helper／supervisor／shim）。客户机：Ubuntu 24.04.5，内核 7.0.12-linuxkit，Apple Silicon 上的 linux/amd64 用户态。`probe` 报告 bubblewrap 0.9.0 就绪且 cgroup 可用；无 Landlock；`seccomp_functional` 为 no；OverlayFS helper 探测失败。显式 wrapper YAML 下：工作区读写成功；已声明只读路径返回 `Read-only file system`；未声明写入被拒绝；工作区 `.env` 的 deny-read 返回 `Permission denied`；未声明的自定义凭据文件**仍可读**（缺少 Landlock）。`network: host` 能访问自有回环接收端；`network: none` 时回环为 curl 7、DNS 为 curl 6。`timeout_ms` 结束了短任务 `run`。`memory_max: 32M` 退出 137；`pids_max: 2` 报 `Can't fork ... Resource temporarily unavailable`；`cpu_max` `10000 100000`（约 10%）把 2 秒忙循环从主机 20.2M 次降到沙箱 2.38M 次。`/usr/bin/true` 启动中位数：主机 18 ms，沙箱 292 ms（n=10；Docker linux/amd64 on Apple Silicon，不是原生服务器）。`self-confine` 失败关闭：`landlock policy was only partially enforced`。向 `run` wrapper 发送 SIGTERM 后子进程仍在运行。未测 Agent CLI。[12 月 3 日 Linux 记录](../reference/linux-verification-2026-12-03.md)保留这些限制；原生 Landlock 仍未执行。

从 [Linux 安装](../getting-started/install.md#linux)开始，核对该版本主机要求，配套程序要来自同一程序包。进程启动成功不等于某个 Agent 的完整工具链已经通过测试。Linux 不提供 Windows Job/UI 选项。

## 默认行为与可选能力

| 你想知道什么 | macOS 个人 CLI | Linux 个人 CLI |
| --- | --- | --- |
| 哪些文件可以修改？ | 由所选 Seatbelt 策略决定。2026-12-03 个人 CLI 与 Codex `run` 实测使用默认拒绝加已声明路径；仍没有适用于所有 Agent 的共用默认值。 | 由所选 bubblewrap 挂载决定，内核有 Landlock 时再加上路径策略。没有 Landlock 时，未声明路径仍可能可读。 |
| 是否检查外发请求？ | 只有所选入口启用时才会检查。显式 `network: host` 未经内容检查；host 网络 Codex 转发了原始合成 PII。广告入口 `finsafe codex` privacy-guard TLS 失败（`UnknownIssuer`）。本地 `privacy verify` 改写了合成居民身份证样例（tier1_only）。 | 只有所选入口启用时才会检查。显式 `network: host` 未经内容检查。`network: none` 拦住了探测。未测 Agent 请求覆盖。 |
| 会记录什么？ | `run --json` 记录了 Seatbelt 后端、摘要、超时和内部错误。`--audit`／`explain` 漏掉了已观察到的 EPERM。未确认完整对话采集或与 Windows 相同的界面。 | `run --json` 记录了 bubblewrap 后端和摘要。`explain` 未发现已归类拒绝。未确认完整对话采集或与 Windows 相同的界面。 |
| 停止后会怎样？ | `timeout_ms` 会停止该次 `run`。向 wrapper 发送 SIGTERM 并未停止子进程。更换或删除程序包前先结束任务；留存文件和凭据需分别处理。 | `timeout_ms` 会停止该次 `run`。向 wrapper 发送 SIGTERM 并未停止子进程。更换或删除程序包前先结束任务；留存文件和凭据需分别处理。 |

[平台图解资料](linux-macos.html)解释这些机制，不是新版本的测试证据。网络过滤、内容检查和凭据处理各有条件，见[网络与 PII](../protection/network-pii.md)。有策略示例或实现字段，不代表已经提供用户设置入口。没有受支持入口说明时，不能把该能力当成可直接配置的功能。

允许写入的文件仍可能被修改或删除，允许读取的内容仍可能通过允许的网络路径发出。自定义凭据位置和工作区外路径需要单独核对。重要资料应备份；执行边界不提供通用回滚或进程快照保证。

## 桌面、托管与 SaaS 范围

本页的 CLI 说明不代表每个 Agent 都有已发布的桌面或插件接入。实际交付入口见兼容矩阵，缺少安装证据的组合仍为未验证。不要沿用 DSH／OpenCode Windows 插件默认值。

托管策略或 SaaS 部署需通过[企业方案](../enterprise/README.md)确认交付界面、平台、授权、记录和保留范围。个人 CLI 行为不能证明租户隔离、托管默认值或远程服务的生命周期。

## 验证自己的入口

[文件访问对照演示](../getting-started/demos.md)使用合成样例，并显示实际命令和结果。2026-12-03 用 v0.11.85 macOS 归档（可执行文件 0.11.48）实际跑通该对照：沙箱开启时项目简介可读，薪酬表被拒绝，错误为 `Operation not permitted`。配套 linux-x64 归档在特权 Docker 中显示 bubblewrap 挂载拒绝和 cgroup 配额；linuxkit 没有 Landlock，未声明凭据路径仍可读。这些组件运行不能证明某个 Agent 的完整工具链已经通过验证。

按[安装检查](../getting-started/install.md#验证授权范围)使用可丢弃数据，核对实际文件结果，记录平台、FinShield 和 Agent 版本、所选策略及证据。带日期结果以及原生 Linux／其他 Agent 缺口见[证据索引](../reference/verification.md)。
