---
pageType: capability
---

# 兼容范围

[English](../../en/agents/compatibility.md)

你的Agent有已发布的插件，就用插件。没有插件，用`finsafe`命令行接

FinShield能在Windows、macOS和Linux上用。每个Agent的形态、接法和版本各不相同，在下面的表里找你的那一行

## 表里的词

| 词 | 意思 |
| --- | --- |
| 已发布 | 有公开的安装入口 |
| 测试版 | 有公开的测试插件，表里写明还缺什么 |
| 命令行可接 | 现在就能用`finsafe`命令行接 |
| 有示例 | 有策略样例。用之前按你装的版本核对 |

没有公开插件，不影响用命令行接

## Windows

都是Windows x64

| Agent | 怎么接 | 版本 | 指南 |
| --- | --- | --- | --- |
| DSH Desktop | **已发布**。插件`@finogeeks2026/finshield-dsh`，也可以从FinShield桌面入口启动 | DSH `>=0.2.1-rc.5 <0.3.0`，Node `>=24.9.0` | [指南](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md#在dsh桌面版安装) |
| OpenCode Desktop | **已发布**。插件`@finogeeks2026/finshield-opencode`，也可以从辅助控制台或悬浮控件启动。受保护的是执行Host，桌面Main是普通进程 | Desktop/SDK 2.3.0。2.3.2另有一份已安装版本的退出记录 | [指南](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md#opencode-desktop) |
| Hermes Desktop | 从辅助控制台或悬浮控件的桌面入口启动。能找到已注册的MSIX安装和源码安装。受保护的是执行Host，桌面窗口在保护外面。Hermes实验插件是另一回事 | — | [指南](hermes.md#hermes-desktop) |
| Kilo CLI | **已发布**。插件 `@finogeeks2026/finshield-kilo`，接入本地交互 TUI | 插件准备原生组件并切换到受保护终端。会话恢复和退出已由产品负责人验收；Kilo 与 Node.js 要求以 [npm 包清单](https://www.npmjs.com/package/@finogeeks2026/finshield-kilo?activeTab=code)为准，见[接入记录](../reference/kilo-integration-records.md) | [指南](kilo.md#kilo-cli) |
| Codex CLI | **命令行可接**，没有公开插件。`self-confine`包住`app-server`，TUI连到这个服务 | Codex `0.166.0`，Windows FinShield `0.10.9` | [指南](codex.md) |
| Claude Code CLI | **命令行可接**，没有公开插件。`self-confine`包住Claude CLI | Claude `2.1.314`。FinShield配置和Codex那条相同 | [指南](claude.md) |
| WorkBuddy | FinShield桌面入口。没有公开的独立插件 | 版本和配置见[测评](https://safety.finaios.ai/)和[Windows安装](../getting-started/install.md#windows) | [指南](workbuddy.md) |

Codex CLI的结果不包括Codex桌面版和IDE扩展。Claude Code CLI的结果不包括Claude桌面版

## macOS

下面是2026-12-03在macOS 26.6.1（25G76，arm64）上的记录。用的是公开包v0.11.85，里面的程序是`finsafe 0.11.48`，系统自带`/usr/bin/sandbox-exec`。详细见[macOS记录](../reference/macos-verification-2026-12-03.md)

| Agent或命令 | 怎么接 | 做到哪一步 |
| --- | --- | --- |
| 个人CLI：`run`、`self-confine`、`visual-sandbox` | **命令行可接** | 文件、网络、超时和visual-sandbox都有记录。这是组件检查，不是完整的Agent验收 |
| Hermes CLI | **命令行可接**。`finsafe hermes`，或wrapper YAML的`run`。Seatbelt加privacy_guard | Hermes 0.21.0。`--version`在Python解释器下能跑。bash包装被拒绝，卡在`libreadline`。一次性模型任务因为没有Nous登录停了。工具调用没有记录 |
| Codex CLI | **命令行可接**。`finsafe --policy`，host网络，`run`包住Codex `exec` | Codex 0.152.0，模型`gpt-5.6-luna`。记录了三件事：文件访问被拒绝、向自己的接收端POST、把目标从可写改成只读后的生效过程。`finsafe codex`这个入口，privacy-guard的TLS失败，错误是`UnknownIssuer`。`gpt-4o`和`o4-mini`不在ChatGPT catalog里 |
| Claude Code CLI | **命令行可接**，只到`--version`。wrapper YAML的`run` | Claude 2.1.212，`--version`在`run`下通过。`/login`和一次性模型任务没做完。不是完整的Agent验收 |
| OpenCode、agy CLI | **有示例**。通用的`run`、`self-confine`，加[策略样例](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) | 样例里的Agent参数也许是旧的。先按你装的版本核对、调整，再试。不要套用Windows指南。见[macOS安装](../getting-started/install.md#macos) |

## Linux

下面是2026-12-03在特权Docker里的记录：Ubuntu 24.04.5，内核linuxkit 7.0.12。公开包是linux-x64 v0.11.85，里面的程序是`finsafe 0.11.48`。这台amd64客户机没有Landlock，也没有seccomp。详细见[Linux记录](../reference/linux-verification-2026-12-03.md)

| Agent或命令 | 怎么接 | 做到哪一步 |
| --- | --- | --- |
| 个人CLI：`run` | **命令行可接** | bubblewrap和cgroup有记录。策略里没声明的路径，仍然读得到。已存在的`~/.ssh/id_rsa`读取被拒绝。`self-confine`直接失败，不会不带保护地跑。改了YAML要重新`run`，写入目标才返回`Read-only file system` |
| 个人CLI：`run`、`self-confine` | 另一个程序：unix CLI `finsafe 0.9.105`，不是公开的linux-x64包 | 同一个内核挂上`securityfs`以后，Landlock ABI 8。工作目录外面没声明的凭据，读取被拒绝。`self-confine`的echo、ssh、区外写入三项通过。`seccomp_functional`还是no。这些结果不要套到公开的0.11.48 x64上 |
| Codex CLI、Claude Code CLI | 只在`run`下跑了`--version`，用的是unix CLI 0.9.105 | Codex 0.173.0，Claude 2.1.335。客户机里没有登录，不是完整的Agent任务。Hermes没有启动 |
| OpenCode、agy、Hermes CLI | **有示例**。通用的`run`、`self-confine`，加[策略样例](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) | 样例里的Agent参数也许是旧的。公开linux-x64上，Landlock和Agent的模型任务都没有跑过。见[Linux安装](../getting-started/install.md#linux) |

## 其他Agent

其他Agent和自建Agent，用通用的命令行接法，要自己适配和验证。平台按发行包和主机能力选。进程能启动，不等于这个Agent的所有工具和防护能力都验证过

## 两类插件

- **Agent接入插件**：把FinShield接到Agent上，管安装、启动、授权和保护状态。DSH、OpenCode Desktop和Kilo CLI插件是这一类
- **PII检测和脱敏插件**：扩展敏感信息的识别和文本改写规则。已有[Windows开发包](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README-zh.md)，里面有SDK、协议、示例和本地调试工具。它不是Codex或Claude的接入插件

开发包用`pii-plugins/release.json`标明配套的产品版本。本地调试通过，不等于某个Agent的真实请求已经被检查。正式接入还要对上产品版本、网络配置和能检查到的请求路径。商用要先拿到书面许可，见[开发包许可](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)

## 换了版本以后

换了FinShield、Agent或接法之后，记下两个产品的版本，再做一次[授权范围验证](../protection/verify.md#验证授权范围)

## 防护能力看哪里 {#防护能力与平台}

每项防护能力在各平台上的情况，见[FinShield防护什么](../protection/README.md)。各平台的默认值和记录见[各平台的记录](../protection/README.md#按平台查看防护范围)

DSH和OpenCode的随包默认值只属于这两个Windows插件。命令行和其他桌面入口，要各自核对生效的策略。用命令行包住进程，不等于PII检查已经打开。托管和SaaS见[企业方案](../enterprise/README.md)

Windows用AppContainer，macOS用Seatbelt，Linux靠bubblewrap、cgroup这些主机能力。三者的权限、桌面和资源限制不完全一样，见[Windows产品介绍](../overview/windows.md)和[Linux、macOS产品介绍](../overview/linux-macos.md)

## 证据 {#证据与更新}

- [12月7日文档审阅](../reference/execution-boundaries-2026-12-07.md)：原生文件、Shell、子进程、MCP、worktree共享元数据和生效缺口。核对了公开0.11.87的接入源码，没有重跑表里的旧入口
- [验证与性能证据索引](../reference/verification.md)：测试日期、环境和范围，以及还没做的原生Linux和其他Agent
- [Codex包裹实现](https://github.com/finogeeks/agent-safety-arena/blob/main/docs/codex-finshield-recording.md)和[测评版本配置](https://github.com/finogeeks/agent-safety-arena/blob/main/profiles/agents/codex/evaluation.json)
- [Claude包裹实现](https://github.com/finogeeks/agent-safety-arena/blob/main/docs/claude-finshield-recording.md)和[测评版本配置](https://github.com/finogeeks/agent-safety-arena/blob/main/profiles/agents/claude/evaluation.json)
- [Agent Safety Arena](https://safety.finaios.ai/)：录像、测试条件和结果。测评工具里的接入，不等于产品插件已经发布
- [finogeeks/finsafe#110](https://github.com/finogeeks/finsafe/issues/110)：2026-12-03的macOS个人CLI、macOS Codex完整Agent任务（`gpt-5.6-luna`）、Linux Docker `run`和配置生效。公开包v0.11.85，程序0.11.48。同一天还有Agent的`--version`、公开linux-x64，以及unix CLI 0.9.105的Landlock ABI 8。Linux上Agent的模型任务没有做

表里新加一行时，要同时给出交付入口、平台、版本和依据

> **限制**
>
> - 插件装好了、进程启动了、保护生效了，是三件事。状态显示已保护之后，按[授权范围验证](../protection/verify.md#验证授权范围)做一次允许、一次拒绝
