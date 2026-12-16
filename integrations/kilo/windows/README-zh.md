---
pageType: task
---

# FinShield for Kilo CLI（Windows）

**[FinShield 官网](https://finshield.finogeeks.club/zh-CN/) · [安装与使用](https://finshield.finogeeks.club/zh-CN/agents/kilo.html) · [下载个人版](https://finshield.finogeeks.club/zh-CN/getting-started/download.html) · [English](README.md)**

FinShield 为 Windows x64 上 Kilo CLI 的本地交互 TUI 接入 Windows AppContainer，按所选配置约束受保护进程对文件和系统功能的访问。沿用自己的 Agent、账号和项目，由插件准备原生组件，引导切换到受保护终端。

使用时遵守随包提供的[产品条款](LICENSE.rtf)，另见[第三方声明](THIRD-PARTY-NOTICES.md)。

## 安装最新正式版插件

保存工作并退出 Kilo，在 PowerShell 中运行：

```powershell
kilo.cmd plugin @finogeeks2026/finshield-kilo --global --force
```

在项目目录重新打开 Kilo，完成准备与 Windows 授权，按提示重启到受保护终端。在新会话的 Kilo 命令面板中打开 **FinShield**，确认当前进程已受保护。预期结果、更新、移除和限制见[完整指南](https://finshield.finogeeks.club/zh-CN/agents/kilo.html)。

插件会准备所需的原生组件，无需先安装独立客户端。使用其他 Agent 或桌面客户端，请到 [FinShield 个人版下载页](https://finshield.finogeeks.club/zh-CN/getting-started/download.html)选择入口。

## 日常使用

照常运行 `kilo`。在 **FinShield** 面板中查看准备进度、实际保护状态和插件更新。更新后保存工作，关闭 Kilo，再照常打开。受保护重启会沿用已保存的对话，不恢复未发送文字和正在进行的模型请求。

> **限制**
>
> - 插件覆盖 Windows x64 的本地交互 TUI。Kilo Desktop、IDE 集成、无界面、远程或非 Windows 工作流程，请查看[兼容范围](https://finshield.finogeeks.club/zh-CN/agents/compatibility.html)。安装前检查包声明的[当前引擎要求](https://www.npmjs.com/package/@finogeeks2026/finshield-kilo?activeTab=code)。
>
> 流程验收与安装详情：[Kilo 接入记录](https://finshield.finogeeks.club/zh-CN/reference/kilo-integration-records.html)。

[反馈问题](https://github.com/finogeeks/finsafe/issues/new/choose)
