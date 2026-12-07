# Linux 与 macOS：平台条件和控制差异

<a id="finshield-在-macos-和-linux-上的防护"></a>

<span id="智安盾linuxmacos产品提要"></span>

[English](../../en/overview/linux-macos.md) · [产品概览](README.md)

在 Linux 或 macOS 上运行受保护命令，先检查平台包、主机能力和实际采用的策略。两者都有 CLI 入口，但隔离机制和资源限制效果不同，不能把 Windows 插件的配置与测评结果直接用于验收。

## 先检查平台条件 {#安全保障}

| 项目 | macOS | Linux |
| --- | --- | --- |
| 公开安装指南中的构建目标 | Apple Silicon arm64 | x86_64 GNU/Linux |
| 隔离机制与主机条件 | 原生 Seatbelt；按版本检查支持的执行入口 | bubblewrap、cgroup、内核能力与授权配置共同影响执行 |
| 安装时保留的内容 | 对应 macOS 发行包及其目录结构 | 完整发行包，尤其是 `finsafe-helper`、`finsafe-supervisor`、`finsafe-landlock-shim` |
| 安装后先做什么 | 检查版本、`probe`、`doctor` 和命令帮助 | 检查版本、`probe`、`doctor` 和命令帮助，再按诊断准备主机 |

按 [macOS 安装](../getting-started/install.md#macos)或 [Linux 安装](../getting-started/install.md#linux)下载匹配的包。不要只复制 Linux 主程序，也不要把 Windows Candidate 或 Effective 配置当作这两个平台的策略文件。

## 选择 CLI 与 Agent 入口

通用 `run`／`self-confine` 和[策略样例](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox)提供命令行接入参考。[兼容矩阵](../agents/compatibility.md)列出 Codex、Hermes、OpenCode、agy CLI 等样例的范围；样例可能沿用旧参数，应对照已安装 Agent 版本调整。先查看本机命令帮助，再选择该版本支持的入口。

保护对象是实际进入受控执行路径的负载。连接到已有外部服务、浏览器或其他宿主时，应单独确认其权限；Windows 上的 Job/UI、桌面插件默认值及桌面测评不适用于这些进程。

## macOS

本机执行路径通过系统 `sandbox-exec` 使用 Seatbelt。所选策略控制文件、进程和网络访问，不使用 Linux helper 或 cgroup 配额。

2026-12-03 在 macOS 26.6.1 arm64 主机上运行了公开 v0.11.85 归档（可执行文件为 **finsafe 0.11.48**，复用 v0.11.48）。显式 wrapper YAML 下，Seatbelt 默认拒绝：已声明工作区可读写，已声明只读目录可读，未声明的自定义凭据路径、工作区 `.env` 以及工作区外写入被拒绝。`timeout_ms` 结束了短任务 `run`。内存与进程数探测超过了配置限制。演示健康接口报告 CPU 未强制执行，未测量 CPU 配额。

`network: host` 能访问自有回环接收端；拒绝 80/443 时访问 example.com:443 返回 curl 7；`network: none` 时回环为 curl 7、DNS 为 curl 6。`finsafe --visual` 的本地对照页中，文件保险箱、网站白名单和超时车道与上述结果一致。`finsafe hermes` 在 Seatbelt 下 exec 了 Hermes 0.21.0 并开启 privacy_guard；一次性 LLM 因缺少 Nous 登录而停止。

向 `run` wrapper 发送 SIGTERM 后子进程仍在运行（被过继到 PID 1）。`--audit` 和 `explain` 未把已观察到的文件系统 EPERM 归类。

同一归档上后续已登录 Codex CLI 0.152.0 完整 Agent 任务见[12 月 3 日 macOS 记录](../reference/macos-verification-2026-12-03.md)。文档中的 `finsafe codex` 入口 privacy-guard TLS 失败（`UnknownIssuer`）。

同日 wrapper YAML 补充：`run` 下 Codex 0.152.0、Claude 2.1.212、Hermes 0.21.0 `--version`（Hermes 须用 Python 解释器；bash 包装被拒绝 `libreadline`）；isolation 文件／网络拒绝；`self-confine` echo、ssh deny-read 与区外写入。Hermes 一次性与 Claude `/login` 仍失败。Codex `gpt-4o`／`o4-mini` 不在 ChatGPT catalog。完整 Agent 模型仍是 `gpt-5.6-luna`。

从 [macOS 安装](../getting-started/install.md#macos)开始，再在[兼容矩阵](../agents/compatibility.md)中选择 Agent。未实测的 Agent 仍要把 CLI 示例当作适配材料。直接启动桌面应用不是同一个入口。macOS 不提供 Windows Job/UI。`visual-sandbox` 是回环网页，不是桌面截屏控制。

## Linux

执行路径使用 bubblewrap 文件系统视图和命名空间，并在主机提供时使用 seccomp、Landlock。资源配额依赖 cgroup v2 和主机委派。内核支持、授权及配套 helper 会影响实际约束；共用的策略字段不能代替这些前置条件。

2026-12-03 在特权 Docker Desktop 中运行了公开 v0.11.85 linux-x64 归档（可执行文件 **finsafe 0.11.48**，含 helper／supervisor／shim）。客户机：Ubuntu 24.04.5，内核 7.0.12-linuxkit，Apple Silicon 上的 linux/amd64 用户态。`probe` 报告 bubblewrap 0.9.0 就绪且 cgroup 可用；无 Landlock；`seccomp_functional` 为 no。Overlay helper 在嵌套 overlay2 上失败，随后在 tmpfs 暂存上通过。显式 wrapper YAML 下：工作区读写成功；已声明只读路径返回 `Read-only file system`；未声明写入被拒绝；工作区 `.env` 的 deny-read 返回 `Permission denied`；未声明的自定义凭据文件**仍可读**（缺少 Landlock）。文件存在时 `~/.ssh/id_rsa` deny-read 生效。

`network: host` 能访问自有回环接收端；`network: none` 时回环为 curl 7、DNS 为 curl 6。

`timeout_ms` 结束了短任务 `run`。`memory_max: 32M` 退出 137；`pids_max: 2` 报 `Can't fork ... Resource temporarily unavailable`；`cpu_max` `10000 100000`（约 10%）把 2 秒忙循环从主机 20.2M 次降到沙箱 2.38M 次。`/usr/bin/true` 启动中位数：主机 18 ms，沙箱 292 ms（n=10；Docker linux/amd64 on Apple Silicon，不是原生服务器）。`self-confine` 失败关闭：`landlock policy was only partially enforced`。`network: host` 下 SIGTERM 后子进程仍在运行；`network: none` 下子进程退出。该公开 x64 客户机未完成 Agent LLM。

同一 linuxkit 内核上另用本机 aarch64 unix CLI **0.9.105**，挂上 `securityfs` 后报告 Landlock ABI 8；`self-confine` echo／ssh／区外写入通过；`run` 下 Codex 0.173.0 与 Claude 2.1.335 `--version` 通过。不要把这些 Landlock 行套到公开 linux-x64 包。[12 月 3 日 Linux 记录](../reference/linux-verification-2026-12-03.md)同时保留两者。

从 [Linux 安装](../getting-started/install.md#linux)开始，核对该版本主机要求，配套程序要来自同一程序包。进程启动成功不等于某个 Agent 的完整工具链已经通过测试。Linux 不提供 Windows Job/UI 选项。

运行时限、内存、进程数和 CPU 设置的单位、范围及被测限制，统一见[运行时限与资源限制](../protection/resource-limits.md)。

## 资源限制已有怎样的结果

2026-12-03 的公开 [macOS 报告](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261)与 [Linux 报告](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7373101907)均使用 v0.11.85 归档中的 0.11.48 可执行文件，运行个人 CLI `run`。下表引用已有结果，本页没有重新测试。

| 控制项 | macOS 26.6.1 arm64，Seatbelt | Linux 特权容器，cgroup v2 可用 |
| --- | --- | --- |
| 超时 | `timeout_ms: 1500` 结束了 `sleep 5` | 同样结束了 `sleep 5` |
| 内存 | `memory_max: 32M` 下仍分配了 80 MiB | 同一负载的内部退出码为 137 |
| 进程数 | `pids_max: 2` 下仍启动了三个额外进程 | `pids_max: 2` 阻止 fork |
| CPU | 演示健康接口报告未强制执行；未测量配额 | `cpu_max: 10000 100000` 降低了有界忙循环计数 |

Linux 环境是 Docker Desktop linuxkit、Ubuntu 24.04.5、Apple Silicon 上模拟 amd64，并非所有 Linux 主机。需要有限资源配额时，按[资源字段与平台证据](../protection/resource-limits.md)核对自己的模式，用有界负载验证有效值；这类测试无需 Agent 或模型账号。


<a id="数据价值"></a>

## 默认行为与可选能力

| 你想知道什么 | macOS 个人 CLI | Linux 个人 CLI |
| --- | --- | --- |
| 哪些文件可以修改？ | 由所选 Seatbelt 策略决定。2026-12-03 个人 CLI 与 Codex `run` 实测使用默认拒绝加已声明路径；仍没有适用于所有 Agent 的共用默认值。 | 由所选 bubblewrap 挂载决定，内核有 Landlock 时再加上路径策略。没有 Landlock 时，未声明路径仍可能可读。 |
| 是否检查外发请求？ | 只有所选入口启用时才会检查。显式 `network: host` 未经内容检查；host 网络 Codex 转发了原始合成 PII。文档中的 `finsafe codex` 入口 privacy-guard TLS 失败（`UnknownIssuer`）。本地 `privacy verify` 改写了合成居民身份证样例（tier1_only）。 | 只有所选入口启用时才会检查。显式 `network: host` 未经内容检查。`network: none` 拦住了探测。未测 Agent 请求覆盖。 |
| 会记录什么？ | `run --json` 记录了 Seatbelt 后端、摘要、超时和内部错误。`--audit`／`explain` 漏掉了已观察到的 EPERM。未确认完整对话采集或与 Windows 相同的界面。 | `run --json` 记录了 bubblewrap 后端和摘要。`explain` 未发现已归类拒绝。未确认完整对话采集或与 Windows 相同的界面。 |
| 停止后会怎样？ | `timeout_ms` 会停止该次 `run`。向 wrapper 发送 SIGTERM 并未停止子进程。更换或删除程序包前先结束任务；留存文件和凭据需分别处理。 | `timeout_ms` 会停止该次 `run`。`network: host` 下 SIGTERM 并未停止子进程；`network: none` 下子进程退出。更换或删除程序包前先结束任务；留存文件和凭据需分别处理。 |

[平台图解资料](linux-macos.html)解释这些机制，不是新版本的测试证据。网络过滤、内容检查和凭据处理各有条件，见[网络与 PII](../protection/network-pii.md)。有策略示例或实现字段，不代表已经提供用户设置入口。没有受支持入口说明时，不能把该能力当成可直接配置的功能。

允许写入的文件仍可能被修改或删除，允许读取的内容仍可能通过允许的网络路径发出。自定义凭据位置和工作区外路径需要单独核对。重要资料应备份；执行边界不提供通用回滚或进程快照保证。

## 桌面、托管与 SaaS 范围

本页的 CLI 说明不代表每个 Agent 都有已发布的桌面或插件接入。实际交付入口见兼容矩阵，缺少安装证据的组合仍为未验证。不要沿用 DSH／OpenCode Windows 插件默认值。

托管策略或 SaaS 部署需通过[企业方案](../enterprise/README.md)确认交付界面、平台、授权、记录和保留范围。个人 CLI 行为不能证明租户隔离、托管默认值或远程服务的生命周期。

## 先验证控制，再运行业务任务 {#企业收益}

先用自有文件验证允许读取、允许写入与拒绝访问，再检查需要的超时或资源配额。把程序交给 Agent 后，另外确认它的工具进程确实经过同一受控入口，并检查任务退出后是否还有遗留进程。具体方法见[防护验证](../protection/verify.md)和[应用接入指南](../development/integration-guide.md)。


## 验证自己的入口

执行 envelope、原始错误与手动证据采集见[记录与诊断](../protection/records.md)；[会话、停止与清理](../protection/lifecycle.md)按平台区分超时、中断、残留子进程与文件保留。

[文件访问对照演示](../getting-started/demos.md)使用合成样例，并显示实际命令和结果。2026-12-03 用 v0.11.85 macOS 归档（可执行文件 0.11.48）实际跑通该对照：沙箱开启时项目简介可读，薪酬表被拒绝，错误为 `Operation not permitted`。配套 linux-x64 归档在特权 Docker 中显示 bubblewrap 挂载拒绝和 cgroup 配额；该 amd64 linuxkit 客户机没有 Landlock，未声明凭据路径仍可读。另用 aarch64 unix CLI 0.9.105 且 Landlock ABI 8 时，工作目录**外**未声明凭据被拒。这些组件运行不能证明某个 Agent 的完整工具链已经通过验证。

按[安装检查](../getting-started/install.md#验证授权范围)使用可丢弃数据，核对实际文件结果，记录平台、FinShield 和 Agent 版本、所选策略及证据。带日期结果以及原生 Linux／其他 Agent 缺口见[证据索引](../reference/verification.md)。

## 进一步了解

- [Linux/macOS 图解介绍](linux-macos.html)：平台组件、应用接入与部署关系。
- [检查路径图解](linux-macos.html#data)：平台差异和内容检查范围。
- [高级 CLI 与配置](../reference/cli-configuration.md)：参数、配置生效与验证记录。
