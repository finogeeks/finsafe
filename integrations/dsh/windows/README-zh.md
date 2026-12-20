# FinShield｜适用于 Windows 和 macOS 的 DSH 沙箱插件

**[使用文档](https://finshield.finogeeks.club/zh-CN/agents/dsh.html) · [安全测评](https://safety.finaios.ai/agents/dsh/zh-CN) · [English](README.md)**

**Windows 和 Mac 共用同一个 FinShield 插件，支持搭载 Apple 或 Intel 芯片的 Mac。**

你照常使用 DSH（DeepSeek Harness）桌面版。FinShield 让执行任务的 Agent 和它调用的工具在沙箱中运行，由操作系统限制它们能访问哪些文件和系统资源。

## 安装

1. 在 DSH 的**插件 → 添加插件**中安装 `@finogeeks2026/finshield-dsh`。
2. 启用 FinShield，按提示保存工作并重新打开 DSH。
3. 打开**插件 → 已安装 → FinShield**，确认当前会话已受保护。

## Windows 和 macOS 上的防护

- [Windows](https://finshield.finogeeks.club/zh-CN/overview/windows.html) 可限制 Agent 读写剪贴板、操作其他程序的窗口和访问敏感文件。
- [macOS](https://finshield.finogeeks.club/zh-CN/overview/linux-macos.html#macos) 默认限制 Agent 读取剪贴板、访问钥匙串和启动外部应用。

具体权限取决于当前生效的规则。两个平台上，Agent 都可能修改或删除可写目录中的文件。

### Windows 防护实测

下面四组动图对比了 Windows 上的 DSH 在普通运行和开启 FinShield 防护时的表现。点击动图可查看完整录像、测试条件和结果。

| 隐私 · 截屏访问 | 桌面 · 弹窗干扰 | 系统 · 进程保护 | 数据 · 文件保护 |
| :---: | :---: | :---: | :---: |
| [![截屏访问对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/zh-CN.html) | [![桌面干扰对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/zh-CN.html) | [![进程保护对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/zh-CN.html) | [![文件保护对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/zh-CN.html) |

## 日常使用

在 DSH 中更新、停用或移除插件后，保存工作并重新打开 DSH。停用前已在沙箱中运行的进程仍受保护，直到退出。

在 Mac 上，插件使用启动当前会话的运行时检查防护状态。如果你指定了可执行文件路径，请在重新打开 DSH 前确认该程序支持 `finsafe app launch dsh-desktop`。

移除插件会保留 Windows 原生组件。[查看卸载步骤](https://finshield.finogeeks.club/zh-CN/agents/dsh-operations.html)

## 网络访问控制

你可以在 **FinShield 个人版**中指定 DSH 能访问的网站和服务。例如，只允许 DSH 连接团队使用的模型接口和代码仓库，阻止它访问其他地址。

DSH 插件暂不支持网络访问控制。[下载 FinShield 个人版 ↗](https://finshield.finogeeks.club/zh-CN/getting-started/download.html)

## 支持与许可

遇到问题时，点击插件页的**反馈问题**，反馈表会自动填入可用的版本信息和防护状态。你也可以[直接在 GitHub 上反馈](https://github.com/finogeeks/finsafe/issues/new?template=plugin_feedback_zh.yml)。

使用本插件须遵守随包提供的产品许可。另见[第三方声明](https://finshield.finogeeks.club/zh-CN/reference/dsh-notices.html)。
