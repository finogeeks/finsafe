---
pageType: capability
---

<a id="兼容范围"></a>

# Agent 沙箱兼容列表：按系统和 Agent 形态查入口

[English](../../en/agents/compatibility.md)

这份 Agent 沙箱兼容列表按操作系统和 Agent 形态列出 FinShield 接入入口。已发布插件、命令行接入和策略示例的要求各不相同；查看对应记录，区分启动、组件检查与完整 Agent 任务的结果。

## 表里的词

| 词 | 意思 |
| --- | --- |
| 已发布 | 有公开的安装入口 |
| 命令行可接 | 现在就能用`finsafe`命令行接 |
| 有示例 | 有策略样例。用之前按你装的版本核对 |

没有公开插件，不影响用命令行接

## DeerFlow Python 提供程序

DeerFlow 通过外部 Python 提供程序接入 Windows、macOS 和 Linux。
FinShield 发布稳定版时会自动同步源码。提供程序已发布到 PyPI；已测平台和剩余范围以发布记录为准。
见[包与配置](https://finshield.finogeeks.club/zh-CN/agents/deerflow.html)及[发布记录](../reference/deerflow-integration-records.md)。

## Windows

都是Windows x64

| Agent | 怎么接 | 要求与记录 | 指南 |
| --- | --- | --- | --- |
| DSH Desktop | **已发布**。插件`@finogeeks2026/finshield-dsh`，也可以从FinShield桌面入口启动 | DSH与Node要求见[npm元数据](https://registry.npmjs.org/@finogeeks2026/finshield-dsh/latest) | [插件指南](https://finshield.finogeeks.club/zh-CN/agents/dsh.html#在dsh桌面版安装) |
| OpenCode Desktop | **已发布**。插件`@finogeeks2026/finshield-opencode`，也可以从辅助控制台或悬浮控件启动。受保护的是执行Host，桌面Main是普通进程 | 接入要求与退出检查见[插件指南](https://finshield.finogeeks.club/zh-CN/agents/opencode.html) | [指南](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md#opencode-desktop) |
| Hermes Desktop | **已发布**。通过 Git 安装插件，也可从辅助控制台或悬浮控件启动 | 插件要求 Hermes 0.23.1 或更高版本。防护范围是执行 Host，桌面窗口在沙箱外运行 | [Git 插件](https://github.com/finogeeks/finsafe/tree/main/integrations/hermes/windows#readme) · [桌面入口](hermes.md#hermes-desktop) |
| Kilo CLI | **已发布**。插件 `@finogeeks2026/finshield-kilo`，接入本地交互 TUI | 插件准备原生组件并切换到受保护终端。会话恢复和退出已由产品负责人验收；Kilo 与 Node.js 要求以 [npm 包清单](https://www.npmjs.com/package/@finogeeks2026/finshield-kilo?activeTab=code)为准，见[接入记录](../reference/kilo-integration-records.md) | [指南](kilo.md#kilo-cli) |
| Codex CLI | **命令行可接**，没有公开插件。`self-confine`包住`app-server`，TUI连到这个服务 | 接入要求与检查见[Agent指南](codex.md) | [指南](codex.md) |
| Claude Code CLI | **命令行可接**，没有公开插件。`self-confine`包住Claude CLI | 接入要求与检查见[Agent指南](claude.md) | [指南](claude.md) |
| WorkBuddy | FinShield桌面入口。没有公开的独立插件 | 版本和配置见[测评](https://safety.finaios.ai/)和[Windows安装](../getting-started/install.md#windows) | [指南](workbuddy.md) |

Codex CLI的结果不包括Codex桌面版和IDE扩展。Claude Code CLI的结果不包括Claude桌面版

## macOS

DSH Desktop可用已发布的macOS插件。CLI条目的测试环境和版本见[macOS记录](../reference/macos-verification-2026-12-03.md)。

| Agent或命令 | 怎么接 | 做到哪一步 |
| --- | --- | --- |
| DSH Desktop | **已发布**。插件 `@finogeeks2026/finshield-dsh` | Windows和macOS使用同一个包；要求见[npm元数据](https://registry.npmjs.org/@finogeeks2026/finshield-dsh/latest)，默认值见[DSH手册](https://finshield.finogeeks.club/zh-CN/agents/dsh.html)，发布与验收范围见[DSH记录](../reference/dsh-integration-records.md#package-availability) |
| 个人CLI：`run`、`self-confine`、`visual-sandbox` | **命令行可接** | 文件、网络、超时和visual-sandbox都有记录。这是组件检查，不是完整的Agent验收 |
| Hermes CLI | **命令行可接**。`finsafe hermes`，或wrapper YAML的`run`。Seatbelt加privacy_guard | Python解释器下的`--version`通过；bash包装在`libreadline`被拒绝。模型任务因没有Nous登录停止，未记录工具调用 |
| Codex CLI | **命令行可接**。`finsafe --policy`，host网络，`run`包住Codex `exec` | 已记录文件拒绝、向自有接收端POST和只读策略生效；`finsafe codex`在privacy-guard TLS中返回`UnknownIssuer`。细节见[macOS记录](../reference/macos-verification-2026-12-03.md) |
| Claude Code CLI | **命令行可接**，只到`--version`。wrapper YAML的`run` | `--version`通过；登录与模型任务未完成。详情见[macOS记录](../reference/macos-verification-2026-12-03.md) |
| OpenCode、agy CLI | **有示例**。通用的`run`、`self-confine`，加[策略样例](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) | 样例里的Agent参数也许是旧的。先按你装的版本核对、调整，再试。不要套用Windows指南。见[macOS安装](../getting-started/install.md#macos) |

## Linux

以下结果来自特权Docker，环境和版本见[Linux记录](../reference/linux-verification-2026-12-03.md)。原生主机需单独核对。

| Agent或命令 | 怎么接 | 做到哪一步 |
| --- | --- | --- |
| 个人CLI：`run` | **命令行可接** | bubblewrap和cgroup有记录。策略里没声明的路径，仍然读得到。已存在的`~/.ssh/id_rsa`读取被拒绝。`self-confine`直接失败，不会不带保护地跑。改了YAML要重新`run`，写入目标才返回`Read-only file system` |
| 个人CLI：`run`、`self-confine` | 单独的Unix CLI，不是公开linux-x64包 | 挂载`securityfs`后记录了Landlock拒绝和`self-confine`检查；`seccomp_functional`仍为no。适用范围见[Linux记录](../reference/linux-verification-2026-12-03.md) |
| Codex CLI、Claude Code CLI | 单独的Unix CLI下只运行了`--version` | 客户机没有登录，未完成模型任务；Hermes未启动。见[Linux记录](../reference/linux-verification-2026-12-03.md) |
| OpenCode、agy、Hermes CLI | **有示例**。通用的`run`、`self-confine`，加[策略样例](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) | 样例里的Agent参数也许是旧的。公开linux-x64上，Landlock和Agent的模型任务都没有跑过。见[Linux安装](../getting-started/install.md#linux) |

## 其他Agent

其他Agent和自建Agent，用通用的命令行接法，要自己适配和验证。平台按发行包和主机能力选。进程能启动，不等于这个Agent的所有工具和防护能力都验证过

## 两类插件

- **Agent接入插件**：把FinShield接到Agent上，管安装、启动、授权和保护状态。DSH Desktop、OpenCode Desktop、Kilo CLI 和 Hermes Desktop 都有这类插件。
- **PII检测和脱敏插件**：扩展敏感信息的识别和文本改写规则。已有[Windows开发包](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README-zh.md)，里面有SDK、协议、示例和本地调试工具。它不是Codex或Claude的接入插件

开发包用`pii-plugins/release.json`标明配套的产品版本。本地调试通过，不等于某个Agent的真实请求已经被检查。正式接入还要对上产品版本、网络配置和能检查到的请求路径。商用要先拿到书面许可，见[开发包许可](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)

## 换了版本以后

换了FinShield、Agent或接法之后，记下两个产品的版本，再做一次[授权范围验证](../protection/verify.md#验证授权范围)

## 防护能力看哪里 {#防护能力与平台}

每项防护能力在各平台上的情况，见[FinShield防护什么](../protection/README.md)。各平台的默认值和记录见[各平台的记录](../protection/README.md#按平台查看防护范围)

DSH在Windows和macOS上的默认值见[DSH手册](https://finshield.finogeeks.club/zh-CN/agents/dsh.html#默认控制总表)；OpenCode的默认值适用于Windows插件。命令行和其他桌面入口，要各自核对生效的策略。用命令行包住进程，不等于PII检查已经打开。托管和SaaS见[企业方案](../enterprise/README.md)

Windows用AppContainer，macOS用Seatbelt，Linux靠bubblewrap、cgroup这些主机能力。三者的权限、桌面和资源限制不完全一样，见[Windows产品介绍](../overview/windows.md)和[Linux、macOS产品介绍](../overview/linux-macos.md)

## 证据 {#证据与更新}

- [12月7日文档审阅](../reference/execution-boundaries-2026-12-07.md)：原生文件、Shell、子进程、MCP、worktree共享元数据和生效缺口。核对了该次记录所列版本的公开接入源码，没有重跑表里的旧入口
- [验证与性能证据索引](../reference/verification.md)：测试日期、环境和范围，以及还没做的原生Linux和其他Agent
- [Codex包裹实现](https://github.com/finogeeks/agent-safety-arena/blob/main/docs/codex-finshield-recording.md)和[测评版本配置](https://github.com/finogeeks/agent-safety-arena/blob/main/profiles/agents/codex/evaluation.json)
- [Claude包裹实现](https://github.com/finogeeks/agent-safety-arena/blob/main/docs/claude-finshield-recording.md)和[测评版本配置](https://github.com/finogeeks/agent-safety-arena/blob/main/profiles/agents/claude/evaluation.json)
- [Agent Safety Arena](https://safety.finaios.ai/)：录像、测试条件和结果。测评工具里的接入，不等于产品插件已经发布
- [finogeeks/finsafe#110](https://github.com/finogeeks/finsafe/issues/110)：macOS和Linux CLI检查及配置生效的原始记录；版本、环境和后续修正见[平台记录](../reference/platform-records.md)。Linux模型任务未完成

表里新加一行时，要同时给出交付入口、平台、版本和依据

> **限制**
>
> - 插件装好了、进程启动了、保护生效了，是三件事。状态显示已保护之后，按[授权范围验证](../protection/verify.md#验证授权范围)做一次允许、一次拒绝
