---
pageType: capability
---

# 适用于DSH Desktop的FinShield

**[安装](#安装) · [使用文档](https://finshield.finogeeks.club/zh-CN/agents/dsh.html) · [English](README.md)**

**保护指定文件，减少Agent误改、误删。**

FinShield是适用于Windows和macOS的DSH（DeepSeek Harness）桌面沙箱插件。它限制执行任务的进程对文件和系统资源的访问，保护隐私，不影响DSH的正常工作。

例如，如果沙箱规则把资料目录设为只读，Agent就能读取其中的文件，但不能覆盖或删除原件。

## 看看防护效果

以下动图来自Windows版DSH的公开测评，点击可查看完整录像和测试条件。

| 隐私 · 截屏访问 | 桌面 · 弹窗干扰 | 系统 · 进程保护 | 数据 · 文件保护 |
| :---: | :---: | :---: | :---: |
| [![截屏访问对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/zh-CN.html) | [![桌面干扰对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/zh-CN.html) | [![进程保护对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/zh-CN.html) | [![文件保护对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/zh-CN.html) |

了解防护机制：[Windows](https://finshield.finogeeks.club/zh-CN/overview/windows.html) · [macOS](https://finshield.finogeeks.club/zh-CN/overview/linux-macos.html#macos) · [测评记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-integration-records.md)

## 安装

1. 在DSH Desktop中打开**插件 → 添加插件**，输入包名并安装：

   ```text
   @finogeeks2026/finshield-dsh
   ```

2. 启用FinShield。如页面提示重新打开DSH，先保存工作再退出重开。
3. 打开**插件 → 已安装 → FinShield**，确认当前会话已受保护。

旧包`@finogeeks2026/finshield`的用户请先看[迁移说明](https://finshield.finogeeks.club/zh-CN/agents/dsh.html#在dsh桌面版安装)。

## 日常使用

在DSH中更新、停用或移除插件，完成后重新打开DSH，让变更生效。详细操作见[Windows运行指南](https://finshield.finogeeks.club/zh-CN/agents/dsh-operations.html)。

## 网络访问控制

网站和模型接口的访问控制需在[FinShield个人版](https://finshield.finogeeks.club/zh-CN/getting-started/download.html)中配置，DSH插件暂不支持。

## 文档与支持

[使用文档](https://finshield.finogeeks.club/zh-CN/agents/dsh.html) · [安全测评](https://safety.finaios.ai/agents/dsh/zh-CN)

遇到问题时，从插件页点击**反馈问题**以附带版本和状态，也可[直接反馈](https://github.com/finogeeks/finsafe/issues/new?template=plugin_feedback_zh.yml)。

使用须遵守随插件包提供的产品许可，另见[第三方声明](https://finshield.finogeeks.club/zh-CN/reference/dsh-notices.html)。
