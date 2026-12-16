---
pageType: capability
---

# 适用于 DSH Desktop 的 FinShield

发布预览：Windows 与 macOS 统一插件，尚待发布。

**[使用文档](https://finshield.finogeeks.club/zh-CN/agents/dsh.html) · [安全测评](https://safety.finaios.ai/agents/dsh/zh-CN) · [English](README.md)**

**让 Agent 帮你做事，也给它划清边界。**

FinShield 为 Windows 和 macOS 上的 DSH（DeepSeek Harness）Desktop 提供沙箱隔离与权限控制，约束 Agent 对文件和系统资源的访问，保护隐私与指定文件，保留你原有的 DSH 使用流程。

## 包名与安装入口

统一版在两个系统上使用同一个包，安装入口都是 DSH 桌面版的**插件 → 添加插件**：

```text
@finogeeks2026/finshield-dsh
```

准备前先保存正在进行的工作。请使用桌面版插件管理器，让插件装入桌面版配置。

- **Windows：** 启用 FinShield，按插件页提示安装原生组件并完成 Windows 授权。准备就绪后退出并重新打开 DSH，再到**插件 → 已安装 → FinShield**查看实际保护状态。[现有 Windows 安装说明](windows/README-zh.md)适用于已发布的插件包。
- **macOS：** 先通过原生包安装入口单独安装匹配的运行时，完成后从 DSH 菜单退出并重新打开应用，再到插件页查看当前会话的保护状态。

已安装旧包 `@finogeeks2026/finshield` 的用户，请先按[旧包迁移说明](https://finshield.finogeeks.club/zh-CN/agents/dsh.html#在dsh桌面版安装)处理，再安装新包，避免同时启用。

## 看看防护效果

下面是已公开的 Windows DSH 防护案例，对照普通运行与 FinShield 保护下的结果。点击动图可查看完整录像、测试条件和结果。

| 隐私 · 截屏访问 | 桌面 · 弹窗干扰 | 系统 · 进程保护 | 数据 · 文件保护 |
| :---: | :---: | :---: | :---: |
| [![截屏访问对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/zh-CN.html) | [![桌面干扰对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/zh-CN.html) | [![进程保护对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/zh-CN.html) | [![文件保护对照实测](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/zh-CN.html) |

## 网络访问控制

FinShield 支持控制对指定网站、模型接口和其他网络服务的访问。这项功能目前需要在 FinShield 个人版中配置使用，插件暂不支持。

**[下载 FinShield 个人版 ↗](https://finshield.finogeeks.club/zh-CN/getting-started/download.html)**

> **限制**
>
> - 统一插件尚待发布。安装当前可用的插件包，请使用上面的 Windows 安装说明。
> - 保护范围取决于当前会话和实际生效的策略。可写文件仍可能被改动或删除，请检查敏感目录的规则。
> - 录像来自不同的 Windows 测试运行。请先核对案例的版本和配置，再判断结果是否适用于自己的使用场景。
>
> 包的发布状态、测评范围和验收缺口见 [DSH 集成记录](../../docs/zh-CN/reference/dsh-integration-records.md)。

## 文档与支持

从插件页查看准备进度和当前保护状态。已发布插件包的更新、停用和移除见 [Windows 运行指南](https://finshield.finogeeks.club/zh-CN/agents/dsh-operations.html)。

遇到问题时，从插件页点击**反馈问题**以附带版本和状态，也可[直接反馈](https://github.com/finogeeks/finsafe/issues/new?template=plugin_feedback_zh.yml)。

使用须遵守随插件包提供的产品许可，另见[已发布的第三方声明](https://finshield.finogeeks.club/zh-CN/reference/dsh-notices.html)。
