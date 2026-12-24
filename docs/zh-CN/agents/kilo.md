---
pageType: task
---

<a id="kilo-cli"></a>

<a id="接入-kilo-cliwindows"></a>

# Kilo CLI 文件权限与沙箱防护：Windows 安全插件

适用于 Windows x64 上 Kilo CLI 的本地交互 TUI。

[English](../../en/agents/kilo.md)

FinShield 安全插件通过 Windows AppContainer，按所选策略限制 Kilo Code CLI 本地交互 TUI 进程的文件与系统访问。账号和项目照常使用，仍用平时的 `kilo` 命令启动。

安装插件，完成 Windows 授权，再确认当前进程已受保护。插件会准备所需的原生组件，无需先安装独立的 FinShield 客户端。

[FinShield 官网](../README.md) · [下载个人版](../getting-started/download.md) · [npm 插件包](https://www.npmjs.com/package/@finogeeks2026/finshield-kilo)

## 先确认你的 Kilo 使用方式

| 使用方式 | FinShield 入口 |
| --- | --- |
| Windows x64 本地交互 Kilo CLI | 安装下文插件，由它准备原生组件，无需先装独立个人版客户端 |
| Kilo Desktop、IDE、无头或远程会话 | 另查[兼容范围](compatibility.md)，本页的 TUI 步骤不覆盖这些形态 |
| 其他 Agent 或独立桌面客户端 | 使用[个人版](../getting-started/download.md)及对应 Agent 的接入说明 |

Kilo 的[工具权限规则](https://kilo.ai/docs/code-with-ai/platforms/cli)决定允许、询问或拒绝工具操作；FinShield 为受保护进程执行所选系统资源规则。为这个入口设置只读资料与可写任务目录，再分别验证允许和拒绝。模型请求是否经过内容检查，另查[网络与 PII 范围](../protection/network-pii.md)。

## 开始前

- 已安装 Kilo CLI，能在 PowerShell 中运行 `kilo`。npm 包声明了 [Kilo 与 Node.js 的兼容要求](https://www.npmjs.com/package/@finogeeks2026/finshield-kilo?activeTab=code)。
- 能下载插件及原生组件。准备过程中，Windows 可能请求管理员授权。
- 保存工作并退出 Kilo。

## 安装

在 PowerShell 中运行：

```powershell
kilo.cmd plugin @finogeeks2026/finshield-kilo --global --force
```

Kilo 安装 npm 最新正式版，并显示 `Detected tui target`、`Plugin config updated` 和 `Installed @finogeeks2026/finshield-kilo`。`--global` 让各项目都能使用插件。只用于一个项目时，在该项目目录运行命令并去掉 `--global`。

## 打开 Kilo，完成准备

在项目目录照常启动：

```powershell
kilo .
```

插件下载并校验所需的原生组件，准备专用配置，需要时发起授权。若出现 Windows 管理员授权窗口，按提示完成。打开 Kilo 命令面板中的 **FinShield**，查看进度或错误。

准备期间，普通会话仍可使用，状态显示 **Not protected**。关闭进度面板不会取消正在进行的准备。

出现受保护重启提示后，先完成或停止工具任务、保存工作，再确认重启。选择 **Later** 会保留普通会话。准备好的后续启动可以自动切换到受保护实例。

受保护实例在单独的终端中打开，沿用已保存的对话和项目目录。切换前请另存未发送的文字，并结束正在进行的模型请求。

## 确认保护

在新会话的 Kilo 命令面板中打开 **FinShield**，检查**当前进程**的保护状态。若仍显示 **Not protected**，先查看准备进度或错误，再处理敏感工作。

然后用自己的临时文件做[三件检查](README.md#检查一次任务并处理失败)：允许的操作能成功、禁止的操作被拒绝、正常任务能完成。

## 更新、停用与移除

在 **FinShield** 中选择 **Check for plugin updates**，按提示更新，沿用原来的项目或全局安装范围。保存工作，关闭 Kilo，再用平时的 `kilo` 命令打开以加载更新，并重新确认保护。上面的安装命令也能更新全局安装，不固定版本。

停用或移除插件会停止插件界面和状态观察。已受保护的进程在退出前仍处于隔离中。移除时使用原来的 Kilo 配置范围。卸载原生 FinShield 组件是另一项操作；要长期移除原生组件，先停用或移除插件。

> **限制**
>
> - 本接入覆盖本地交互 TUI。`kilo run`、远程 attach、daemon 工作区、mini 模式、Kilo Desktop、IDE 集成、Linux 和 macOS 请另选受支持的[接入方式](compatibility.md)。
> - 重启会恢复已保存的对话，不恢复未发送文字和正在进行的模型请求。切换前先结束正在做的工作。
>
> 验收与安装详情：[Kilo 接入记录](../reference/kilo-integration-records.md)。

[反馈问题](https://github.com/finogeeks/finsafe/issues/new/choose) · [下载个人版](../getting-started/download.md)
