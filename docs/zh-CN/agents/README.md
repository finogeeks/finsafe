---
pageType: capability
---

<a id="接入你的agent"></a>

# Agent 沙箱接入：按平台选择插件、桌面或 CLI

[English](../../en/agents/README.md)

接入 FinShield 沙箱时，先按操作系统和 Agent 形态选择插件、桌面入口或 CLI，在策略下启动受支持的执行进程。确认实际运行工具的进程；从其他入口打开的应用和独立服务仍按各自的权限运行。

## 三种接法

| 接法 | 你要做的 | 哪些Agent |
| --- | --- | --- |
| 插件 | 在Agent里安装FinShield插件 | DSH Desktop、OpenCode Desktop、Kilo CLI、Hermes Desktop |
| 桌面入口 | 从[悬浮控件或辅助控制台](../getting-started/install.md#windows)启动Agent | WorkBuddy、Hermes Desktop。DSH和OpenCode Desktop也可以 |
| 命令行 | 用`finsafe`命令启动Agent | Windows上的Codex CLI、Claude Code CLI。macOS和Linux上的命令行Agent |

DSH的插件要装在Desktop配置里，`web`配置是另一个安装目标。

在Windows上，从桌面入口启动WorkBuddy、DSH、Hermes Desktop或OpenCode Desktop：

1. 在“智能体待命”处展开图标
2. 点要用的Agent图标，等它跑起来
3. 再点带绿点的图标，可以回到正在跑的那一个

路径不对，到辅助控制台里改，DSH还要核对Node.js目录。未使用插件或FinShield入口时，从Agent自带快捷方式打开的进程不受保护

## 找你的Agent {#选择平台和启动方式}

同一个Agent的桌面版、IDE扩展和命令行版要分开接，各看各的指南

| Agent | 系统 | 接法 | 指南 |
| --- | --- | --- | --- |
| DSH Desktop | Windows、macOS | 插件；Windows也可用桌面入口 | [防护总览](https://finshield.finogeeks.club/zh-CN/agents/dsh.html) |
| OpenCode Desktop | Windows | 插件，也可桌面入口 | [用Desktop自带的CLI安装](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md#opencode-desktop)、[不用CLI安装](https://finshield.finogeeks.club/zh-CN/agents/opencode.html#不使用-cli-安装) |
| WorkBuddy | Windows | 桌面入口 | [接入指南](workbuddy.md) |
| Hermes Desktop | Windows | [Git 插件](https://github.com/finogeeks/finsafe/tree/main/integrations/hermes/windows#readme)或桌面入口 | [接入指南](hermes.md#hermes-desktop) |
| Codex CLI | Windows | 命令行 | [接入指南](codex.md) |
| Claude Code CLI | Windows | 命令行 | [接入指南](claude.md) |
| Kilo CLI | Windows | 插件 | [接入指南](kilo.md#kilo-cli) |
| DeerFlow | Windows、macOS、Linux | Python 提供程序（已发布到 PyPI） | [包与配置](https://finshield.finogeeks.club/zh-CN/agents/deerflow.html) |
| Codex CLI | macOS | 命令行 | [安装](../getting-started/install.md#macos)、[启动步骤](#macos和linux用命令行启动) |
| Hermes CLI | macOS | 命令行，或`finsafe hermes` | [启动步骤](#macos和linux用命令行启动)、[macOS记录](../reference/macos-verification-2026-12-03.md) |
| Claude Code CLI | macOS | 命令行 | [启动步骤](#macos和linux用命令行启动)、[macOS记录](../reference/macos-verification-2026-12-03.md) |
| 命令行Agent | Linux | 命令行 | [安装](../getting-started/install.md#linux)、[启动步骤](#macos和linux用命令行启动) |
| OpenCode、agy示例 | macOS、Linux | 命令行 | [示例策略](https://github.com/finogeeks/finsafe/tree/main/examples/wrapper-policies/agent-sandbox) |
| 托管、SaaS | 问管理员 | 企业入口 | [企业方案](../enterprise/README.md) |

支持哪些版本、测到什么程度，见[兼容范围](compatibility.md)、[macOS记录](../reference/macos-verification-2026-12-03.md)和[Windows记录](../reference/windows-verification-2026-12-03.md)

## macOS和Linux：用命令行启动 {#macos和linux用命令行启动}

1. 留着完整的安装包。记下`finsafe --version`、Agent版本，以及`probe`和`doctor`的输出。Linux先把主机条件补齐。条件不够导致的启动失败，不是操作被拦
2. 先不经过FinShield，确认Agent本身能用：你选的模型能调，一次临时文件任务能做完。FinShield不创建Agent账号。登录凭据不要写进命令、提示词或报告
3. 复制一份适合这个Agent的本地策略，核对程序和库的路径、可写的工作目录、要用的配置、状态和缓存目录、网络模式。无关的文件保持限制。不要用旧示例里的`allow_fallback: true`，也不要加跳过审批的参数，Agent自己的确认照常保留
4. 用`--policy`指定策略，从策略允许的工作目录启动。改了策略要重新启动。把下面的路径和参数换成你自己的：

```sh
finsafe --policy /absolute/path/short-lived.yaml run -- /absolute/path/agent AGENT_ARGUMENTS
finsafe --policy /absolute/path/interactive.yaml self-confine -- /absolute/path/agent AGENT_ARGUMENTS
```

`run`用的策略要写`program_mode: short-lived`。`self-confine`用的策略要写`interactive`，还要主机支持。Windows的准备命令在这里用不上。见[配置生效](../protection/configuration.md#macos-与-linux-个人-cli)和[文件访问](../protection/file-access.md)

## 接好后检查一次 {#检查一次任务并处理失败}

准备几个自己的[临时文件](../protection/file-access.md)，让Agent用它自己的工具做三件事：

1. 读、写一个允许访问的文件
2. 改一个只读文件
3. 读一个禁止访问的文件

然后回到主机上看这些文件。第1件应该成功，第2、3件应该被拒绝

| 你看到的 | 怎么做 |
| --- | --- |
| 普通环境里登不上，或调不了模型 | 先把账号或模型修好。不要把token抄进测试文件 |
| 受保护后读不到需要的状态文件，或写不了缓存 | 只放开必要的路径，重新启动，再把允许的和拒绝的各试一次 |
| 证书或代理报错 | 核对实际的检查路径，见[网络与PII](../protection/network-pii.md)。不要关掉证书验证 |
| 进程不对，或用的还是旧配置 | 结束原来的执行Host或服务端，按这个入口的步骤重新打开。新聊天可能还是旧进程 |
| 这个入口不支持，或主机缺少需要的能力 | 留着报错。不要设`allow_fallback: true`，也不要套用别的平台的配置 |

检查完，结束实际执行的进程。留下的文件和授权怎么处理，见[会话、停止与清理](../protection/lifecycle.md)。更多情况见[首次使用排错](../getting-started/troubleshoot.md)

## 保护的是哪个进程 {#找到实际执行工具的进程}

FinShield保护的是跑工具的那个进程。跑在这个进程外面的，不在保护范围内

Windows和macOS上的DSH，以及Windows上的OpenCode Desktop：受保护的是执行Host，桌面界面只是连到它

```mermaid
flowchart LR
    U[普通桌面界面] --> H[受保护的执行Host]
    H --> T[在这里启动的工具]
    U -. 另外的连接 .-> E[独立的浏览器或MCP服务]
```

macOS上用`run`：选中的程序在编译后的Seatbelt策略里启动

```mermaid
flowchart LR
    S[普通shell] --> F[FinShield选择wrapper]
    F --> A[Seatbelt限制内的Agent CLI]
    A --> C[工具子进程]
    A -. 外部请求 .-> E[这次启动之外的服务]
```

Linux有自己的bubblewrap和内核条件，不走上面的macOS流程。Windows另见[Codex服务端图](codex.md#连接-codex-终端界面)和[Claude CLI图](claude.md#启动-claude-cli)

| 工具或依赖 | 看什么 |
| --- | --- |
| Agent自带的读文件、搜索、编辑工具 | 找到实际打开文件的那个进程。这类工具直接用该进程的权限，不经过Shell |
| Shell、Python、Node、构建工具、Git Bash | 看实际运行的程序和子进程、运行库、工作目录、缓存目录和文件结果。Shell起不来是兼容问题，不是文件被拦 |
| IDE扩展或Desktop Main | 这是另一个进程。命令行接入不会把已经开着的IDE或界面放进沙箱 |
| 浏览器自动化 | 分清是在保护范围内新开的浏览器，还是已经开着的外部浏览器。外部浏览器用它自己的权限 |
| stdio MCP | 看服务端程序、启动器和子进程，不能只看工具列表 |
| 已有的HTTP MCP、远程构建服务或daemon | 向已经在跑的服务发请求，不会让它按你的限制重新启动。它用自己的权限写文件、访问网络 |

相关记录：[执行边界审阅](../reference/execution-boundaries-2026-12-07.md)、[macOS记录](../reference/macos-verification-2026-12-03.md#通过-run-完成的-agent-文件与-host-network-检查)、[Windows记录](../reference/windows-verification-2026-12-03.md#真实-agent-尝试)、[MCP记录](../reference/appcontainer-child-process-experiments.md)
