---
pageType: capability
---

<a id="linux-与-macos平台条件和控制差异"></a>
<a id="finshield-在-macos-和-linux-上的防护"></a>
<span id="智安盾linuxmacos产品提要"></span>

<a id="linux与macos"></a>

# macOS Agent 沙箱：FinShield 入口与 Linux 平台差异

[English](../../en/overview/linux-macos.md)

FinShield 在 macOS 上通过 Seatbelt 约束启动的 Agent 命令，DSH Desktop 也可用[FinShield插件](https://finshield.finogeeks.club/zh-CN/agents/dsh.html)接入。其他 macOS Agent 与 x86_64 GNU/Linux 通过 CLI 启动；Linux 的文件读取和资源限制取决于主机内核及授权。选择策略前先核对主机条件。

<a id="选择-cli-与-agent-入口"></a>

## 安装时先核对什么 {#安全保障}

| 系统 | 安装与检查 |
| --- | --- |
| macOS | Apple 芯片和 Intel 可用 [Homebrew](../getting-started/install.md#homebrew)；Apple 芯片也可按[归档步骤](../getting-started/install.md#macos)安装。配套运行文件须保存在一起。核对版本，运行`probe`、`doctor`并查看命令帮助 |
| Linux | 按[安装指南](../getting-started/install.md#linux)下载完整x86_64 GNU/Linux发行包，保留同包的`finsafe-helper`、`finsafe-supervisor`和`finsafe-landlock-shim`。核对版本、`probe`、`doctor`和命令帮助，再按诊断结果准备主机 |

用本机版本支持的`run`或`self-confine`启动负载。[策略样例](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox)里Codex、Hermes、OpenCode和agy CLI的参数可能早于你的Agent版本。按[兼容矩阵](../agents/compatibility.md)选择入口，用本机帮助核对参数。Windows的Candidate、Effective配置和桌面插件默认值不能直接用于这两个平台

<a id="macos"></a>

## macOS怎样限制命令

FinShield通过系统`sandbox-exec`把Seatbelt策略应用到启动的程序。文件、进程和网络访问由所选策略决定。在明确列出允许路径、默认拒绝的策略下，工作区能读写，只读目录能读取。工作区外写入、未声明的自定义凭据和命中拒绝规则的工作区`.env`都被拒绝。通用CLI按所选策略授权；DSH插件的默认路径见[DSH手册](https://finshield.finogeeks.club/zh-CN/agents/dsh.html#macos-files)。

Seatbelt不使用Linux的helper或cgroup。`timeout_ms`能结束短时`run`任务，但所测命令能超过内存和进程数设置。演示的健康接口报告CPU限制未强制执行，实际CPU配额没有测量。`visual-sandbox`是本机回环网页，不能用它控制桌面截屏

<a id="linux"></a>

## Linux怎样限制命令

bubblewrap用挂载和命名空间决定程序能看到、能写哪些路径。主机支持时还能使用seccomp和Landlock。只读挂载能拒绝写入，却不一定禁止读取未声明的凭据。如果`probe`报告没有Landlock，单独检查程序能否读取工作目录外的自定义凭据。即使`.env`已按规则拒读，其他位置也可能仍能读取

超时由`timeout_ms`设置。内存、进程数和CPU配额需要cgroup v2和主机委派。先确认主机已委派cgroup，再检查限制是否对启动的进程生效。按[资源字段说明](../protection/resource-limits.md)选用有上限的小负载检查自己的执行模式，无需模型账号或Agent

<a id="默认行为与可选能力"></a>
<a id="数据价值"></a>

## 连接、记录和退出时会发生什么

| 要检查什么 | 从哪里判断 |
| --- | --- |
| 程序能否外发文本 | `network: host`下，已读到的文本仍可能发出。`network: none`在两端的测试中拦住了回环和DNS探测。敏感文本检查另需支持它的入口和实际请求路径，见[网络与PII](../protection/network-pii.md) |
| 拒绝有没有记录 | `run --json`报告后端和摘要，macOS还记录了超时和内部错误。即使文件读取返回权限错误，`--audit`或`explain`也可能没有对应的分类。保留实际错误，见[记录与诊断](../protection/records.md) |
| 中断后有没有子进程 | 向wrapper发送SIGTERM后，检查它启动的子进程是否也退出。中断结果因平台和网络模式而异。更换或删除程序包前先结束遗留任务。保留的文件和凭据要单独处理，见[停止与清理](../protection/lifecycle.md) |

<a id="桌面托管与-saas-范围"></a>
<a id="验证自己的入口"></a>

## 接入Agent前怎样检查 {#企业收益}

先用[文件访问对照](../getting-started/demos.md)里的测试数据，检查允许的读取、写入和拒绝结果，再测试任务需要的超时或配额。接入Agent后，确认真正执行工具的进程经过相同入口，并在退出后检查子进程。保留平台、FinShield和Agent版本、所选策略和实际结果。见[安装检查](../protection/verify.md#验证授权范围)和[应用接入](../development/integration-guide.md)

> **限制**
>
> - 直接启动的桌面应用、已有浏览器或外部服务使用自己的权限。两个平台都没有Windows Job UI。桌面或插件交付范围见[兼容矩阵](../agents/compatibility.md)
> - 可写文件可能被修改或删除。自定义凭据和工作区外路径要另外检查，并备份重要文件。执行隔离不提供通用回滚或进程快照
> - [平台记录](../reference/platform-records.md)中的个人CLI结果还未确认完整对话采集或与Windows相同的界面。托管或SaaS的策略入口、平台、授权、租户隔离、服务生命周期和留存范围需向[交付方](../enterprise/README.md)确认

<a id="资源限制已有怎样的结果"></a>
<a id="进一步了解"></a>

## 测量结果和平台图解在哪里

| 主题 | 记录 |
| --- | --- |
| macOS上的Codex、Hermes、文件与网络 | [macOS实测](../reference/macos-verification-2026-12-03.md)分别记录了登录后的Codex任务、privacy-guard的TLS错误、本地脱敏和资源测量 |
| Linux上的文件、资源和Agent | [Linux实测](../reference/linux-verification-2026-12-03.md)区分公开x64包和另一份支持Landlock的aarch64程序。特权容器的结果不能直接用于原生服务器或完整Agent任务 |
| 字段与适用版本 | [平台记录](../reference/platform-records.md)、[证据索引](../reference/verification.md)和[高级CLI配置](../reference/cli-configuration.md)列出实际入口和结果。对照发行版的命令帮助确认设置入口 |
| 系统组件与请求路径 | 见[平台图解](linux-macos.html)和[内容检查路径](linux-macos.html#data)
