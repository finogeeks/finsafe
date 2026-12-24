---
pageType: capability
---

<a id="finshield内置沙箱docker-和模型网关该用哪一个"></a>

# Agent 沙箱选型：先看工具在哪里执行

本页介绍 Windows x64 上的 FinShield 0.11.87，以及 macOS（Apple Silicon）和 Linux（x86_64）上的命令行版本 0.11.48。

[English](../../en/overview/selection-guide.md) · [文档目录](../README.md)

Agent 沙箱选型先看工具在哪里执行，以及任务要限制哪些操作。需要使用本机已有文件和工具时，可从受支持的入口用 FinShield 约束执行进程；放进容器的作业由容器隔离，Agent 内置沙箱则按自身文档确认覆盖路径。模型网关只处理经过它的模型请求，在线服务的账号权限仍要在服务端配置。

## 每种工具管什么

| 工具 | 能管什么 | 哪些不在范围内 |
| --- | --- | --- |
| [FinShield](../protection/README.md) | Agent 的受保护进程能访问哪些本地文件、系统对象和资源 | 桌面界面、在 FinShield 外启动的应用和远程服务 |
| Agent 内置沙箱 | 当前版本的 Agent 文档列出的执行路径 | 在这条路径之外运行的工具。逐一核对工具、子进程和 MCP 服务的运行位置。 |
| 容器（[Docker Engine](https://docs.docker.com/engine/security/)） | 容器内的进程 | 挂载、权限、出站连接和凭据都需要单独配置。 |
| 模型网关（如 [Cloudflare AI Gateway](https://developers.cloudflare.com/ai-gateway/)） | 对经过网关的模型请求记日志、做缓存、限流 | 本地文件和进程，以及绕过网关的模型请求 |

## 按任务怎么选

| 你的情况 | 用什么 | 先确认什么 |
| --- | --- | --- |
| Agent 要用电脑上现有的文件、工具和应用 | 从受支持的入口使用 FinShield | 在[兼容性表](../agents/compatibility.md)中查找你的 Agent 和平台 |
| 作业可以放在服务器上，每次从干净的环境开始 | 容器或虚拟机 | 作业需要哪些挂载、权限和出站连接 |
| 需要查看模型请求或限制请求频率 | 在限制执行权限的工具之外，加上模型网关 | 所有模型请求是否都经过网关 |
| Agent 要访问远程仓库、邮箱或其他在线服务 | 在服务端设置 Agent 所用账号的权限 | 无论选哪种工具，都要核对这个账号的权限 |

如果内置沙箱能对任务用到的每个工具落实所需的限制，用它就够了。可以对照[四款 Agent 在 Windows 上使用和不使用 FinShield 的测评结果](README.md#测评结果)。

## 怎样配合使用

每种工具只能管到经过它的操作。例如，Agent 可以审批工具调用，FinShield 限制随后启动的受保护进程能用的文件和资源，远程服务则决定 Agent 的账号有权做什么。更多问题见[选型与防护范围](../reference/faq.md#finshield)。

> **限制**
>
> - FinShield 在 Windows、macOS 和 Linux 上能限制的操作有所不同。选用前先查[你的平台支持哪些控制](README.md#finshield-控制哪些操作)。
>
> 测试详情：[Windows](../reference/windows-verification-2026-12-03.md)、[macOS](../reference/macos-verification-2026-12-03.md)、[Linux](../reference/linux-verification-2026-12-03.md)。

## 下一步

- [安装 FinShield](../getting-started/install.md)。
- [试用防护功能](../getting-started/demos.md)。
- [验证自己的配置](../protection/verify.md)。
