---
pageType: capability
---

# 适用于 DSH Desktop 的 FinShield

**[使用文档](https://finshield.finogeeks.club/zh-CN/agents/dsh.html) · [安全测评](https://safety.finaios.ai/agents/dsh/zh-CN) · [English](README.md)**

**让 Agent 帮你做事，也给它划清边界。**

FinShield 为 Windows 和 macOS 上的 DSH（DeepSeek Harness）Desktop 提供沙箱隔离与权限控制，约束 Agent 对文件和系统资源的访问，保护隐私与指定文件，保留你原有的 DSH 使用流程。

## 看看防护效果

下面是已公开的 Windows DSH 防护案例，对照普通运行与 FinShield 保护下的结果。点击动图可查看完整录像、测试条件和结果。

| 隐私 · 截屏访问 | 桌面 · 弹窗干扰 | 系统 · 进程保护 | 数据 · 文件保护 |
| :---: | :---: | :---: | :---: |
| [![截屏访问对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/zh-CN.html) | [![桌面干扰对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/zh-CN.html) | [![进程保护对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/zh-CN.html) | [![文件保护对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/zh-CN.html) |

## 安装与确认生效

1. **添加插件。** 保存正在进行的工作，在 DSH Desktop 中打开**插件 → 添加插件**，粘贴包名并安装：

   ```text
   @finogeeks2026/finshield-dsh
   ```

   请使用桌面版插件管理器，让插件装入桌面版配置。

2. **启用并完成准备。** 启用 FinShield，然后准备原生组件：
   - **Windows：** 按插件页提示安装原生组件并完成 Windows 授权。
   - **macOS：** 通过原生包安装入口单独安装匹配的运行时。
3. **重新打开 DSH。** 保存工作，退出并重新打开应用。Windows 按提示选择**退出 DSH**；macOS 从 DSH 菜单退出。
4. **确认保护生效。** 打开**插件 → 已安装 → FinShield**，确认当前会话已受保护。如页面仍显示准备中或报错，先按提示处理，再检查保护状态。

已安装旧包 `@finogeeks2026/finshield` 的用户，请先按[旧包迁移说明](https://finshield.finogeeks.club/zh-CN/agents/dsh.html#在dsh桌面版安装)处理，再安装新包，避免同时启用。

## 日常使用

- **查看状态：** 从 FinShield 插件页查看准备进度和当前保护状态。
- **更新：** 通过 DSH 更新插件，按插件页提示准备原生组件。需要时退出并重新打开 DSH，再次确认保护状态。
- **停用或移除：** 通过 DSH 插件管理器操作，然后退出并重新打开 DSH。Windows 原生组件的清理步骤见[运行指南](https://finshield.finogeeks.club/zh-CN/agents/dsh-operations.html#停用与卸载)。

## 网络访问控制

FinShield 支持控制对指定网站、模型接口和其他网络服务的访问。这项功能目前需要在 FinShield 个人版中配置使用，插件暂不支持。

**[下载 FinShield 个人版 ↗](https://finshield.finogeeks.club/zh-CN/getting-started/download.html)**

> **限制**
>
> - 保护范围取决于当前会话和实际生效的策略。可写文件仍可能被改动或删除，请检查敏感目录的规则。
> - 录像来自不同的 Windows 测试运行。请先核对案例的版本和配置，再判断结果是否适用于自己的使用场景。
>
> 测评范围和测试条件见 [DSH 集成记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-integration-records.md)。

## 文档与支持

[使用文档](https://finshield.finogeeks.club/zh-CN/agents/dsh.html) · [Windows 运行指南](https://finshield.finogeeks.club/zh-CN/agents/dsh-operations.html)

遇到问题时，从插件页点击**反馈问题**以附带版本和状态，也可[直接反馈](https://github.com/finogeeks/finsafe/issues/new?template=plugin_feedback_zh.yml)。

使用须遵守随插件包提供的产品许可，另见[第三方声明](https://finshield.finogeeks.club/zh-CN/reference/dsh-notices.html)。
