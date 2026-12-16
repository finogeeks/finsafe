---
pageType: capability
---

# FinShield｜Windows和macOS上的DSH沙箱插件

**[安装](#安装) · [使用文档](https://finshield.finogeeks.club/zh-CN/agents/dsh.html) · [English](README.md)**

**零信任 · 零侵入 · 低延迟**

为现有智能体接入操作系统级沙箱防护。

FinShield为DSH（DeepSeek Harness）桌面版提供沙箱防护。它按规则限制执行任务的进程对文件和系统资源的访问，保护隐私，不影响DSH正常工作。

**让DSH读资料、写摘要，保留原件。** 例如，如果沙箱规则把资料目录设为只读、输出目录设为可写，Agent就能读取资料、生成摘要，但不能覆盖或删除原件。

## 安装

Windows和macOS使用同一个插件包。

1. 在DSH Desktop中打开**插件→添加插件**，输入包名并安装：

   ```text
   @finogeeks2026/finshield-dsh
   ```

2. 启用FinShield，按页面提示重新打开DSH。
3. 打开**插件→已安装→FinShield**，确认当前会话已受保护。

## 看看防护效果

以下是Windows版DSH的公开对照测评，点击动图可查看完整录像和测试条件：

| 隐私 · 截屏访问 | 桌面 · 弹窗干扰 | 系统 · 进程保护 | 数据 · 文件保护 |
| :---: | :---: | :---: | :---: |
| [![截屏访问对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/zh-CN.html) | [![桌面干扰对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/zh-CN.html) | [![进程保护对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/zh-CN.html) | [![文件保护对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/zh-CN.html) |

了解各平台的防护机制：[Windows](https://finshield.finogeeks.club/zh-CN/overview/windows.html) · [macOS](https://finshield.finogeeks.club/zh-CN/overview/linux-macos.html#macos)

## 日常使用

在DSH中更新、停用或移除插件，完成后重新打开DSH，让变更生效。

## 网络访问控制

网站和模型接口的访问控制需在[FinShield个人版](https://finshield.finogeeks.club/zh-CN/getting-started/download.html)中配置，DSH插件暂不支持。

## 文档与支持

[使用文档](https://finshield.finogeeks.club/zh-CN/agents/dsh.html) · [安全测评](https://safety.finaios.ai/agents/dsh/zh-CN)

遇到问题时，从插件页点击**反馈问题**，附带当前版本和保护状态。

使用须遵守随插件包提供的产品许可，另见[第三方声明](https://finshield.finogeeks.club/zh-CN/reference/dsh-notices.html)。
