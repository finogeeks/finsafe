---
pageType: capability
---

# FinShield for Hermes Desktop (Windows, preview)

[简体中文](#简体中文)

FinShield protects the execution Host of Hermes Desktop with Windows AppContainer. The desktop window stays outside AppContainer and connects to that Host.

This plugin is a preview for Windows x64 and requires Hermes `>=0.23.1`. It is distributed through Git. It is not listed in the Hermes plugin catalog.

| Git source field | Value |
| --- | --- |
| Repository | `https://github.com/finogeeks/finsafe.git` |
| Subdirectory | `integrations/hermes/windows` |
| Revision | Select the release version in the [package history](https://github.com/finogeeks/finsafe/commits/main/integrations/hermes/windows) and use its full commit SHA |

The plugin includes its Desktop runtime and matching FinShield SDK. Native components are downloaded separately; Windows can request administrator authorization during preparation. The plugin page shows preparation, authorization and protection status.

With the plugin enabled, a normal Hermes launch currently closes and reopens the desktop window once to connect it to the protected Host. Save your work before choosing **Protect and reopen Hermes**. Removing the plugin retains the native installation, configuration and authorization.

For standalone use, follow [Connect Hermes Desktop](../../../docs/en/agents/hermes.md). Native downloads are on the [release page](https://github.com/finogeeks/finsafe/releases).

## 简体中文

FinShield 使用 Windows AppContainer 保护 Hermes Desktop 的执行 Host。桌面窗口在 AppContainer 外运行，并连接到受保护的 Host。

此插件为 Windows x64 测试版，要求 Hermes `>=0.23.1`，通过 Git 分发，暂未上架 Hermes 插件目录。

| Git 来源字段 | 值 |
| --- | --- |
| 仓库 | `https://github.com/finogeeks/finsafe.git` |
| 子目录 | `integrations/hermes/windows` |
| 提交 | 在[插件提交记录](https://github.com/finogeeks/finsafe/commits/main/integrations/hermes/windows)中选择对应版本，使用其完整提交 SHA |

插件包包含 Desktop 运行组件和配套 FinShield SDK。原生组件另行下载；准备期间 Windows 可能请求管理员授权。插件页面会显示准备、授权和保护状态。

启用插件后，每次普通启动 Hermes 时，桌面窗口目前会关闭并重新打开一次，以连接受保护的 Host。选择 **Protect and reopen Hermes** 前请保存工作。移除插件会保留原生安装、配置和授权。

需要独立客户端接入时，参阅[接入 Hermes Desktop](../../../docs/zh-CN/agents/hermes.md)。原生安装包见[发行版页面](https://github.com/finogeeks/finsafe/releases)。
