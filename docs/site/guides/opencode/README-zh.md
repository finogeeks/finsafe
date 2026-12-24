---
pageType: capability
---

<a id="opencode-desktop"></a>
<a id="接入opencode-desktopwindows"></a>
<a id="给-opencode-desktop-加沙箱需要-wsl-吗"></a>
<a id="适用于-opencode-desktop-的-finshield"></a>

# 接入OpenCode Desktop：Windows 沙箱与文件防护

FinShield 通过 Windows 原生沙箱限制 OpenCode Desktop 执行 Host 的文件与系统访问，桌面窗口 Main 留在外面。你可以在桌面版安装安全插件，也可以从个人版桌面入口启动 OpenCode；本页面向本机 Desktop，无需 WSL。

Windows x64 · OpenCode Desktop V2；版本和形态见[兼容范围](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/agents/compatibility.md)。

<div class="fs-actions">

[安装安全插件](#plugin) [使用个人版](#personal-edition)

</div>

[English](README.md)

## 插件和个人版怎么选

| 比较什么 | 安全插件 | FinShield 个人版 |
| --- | --- | --- |
| 安装与启动 | 用 Desktop 自带 CLI 安装，插件准备原生组件 | 独立安装并准备 FinShield，再从辅助控制台或悬浮控件选择 OpenCode |
| 文件策略 | 插件这份安装的默认或所选策略 | 独立安装准备好的策略与授权 |
| 网站和模型接口 | 默认宿主网络，没有网站过滤或 PII 脱敏 | 另配受支持的目标与内容控制，并满足授权和检查条件 |
| 保护状态 | 退出重开后，在 **Settings → FinShield** 看当前 Host | 核对由这次安全入口启动的 Host |

插件配置和独立个人版是不同目标，文件、网络和内容规则要对上实际启动的入口。OpenCode 的[原生权限规则](https://opencode.ai/docs/permissions/)也会决定工具能否执行；本页说明 FinShield 的系统资源边界，云端 OpenCode CLI 模板使用另一套部署方式。

<a id="在-windows-上保护私人文件"></a>
<a id="已发布的防护示例"></a>
<a id="开始前"></a>
<a id="文件保护也会阻止网络上传或自动脱敏模型请求吗"></a>
<a id="默认保护哪些-ssh-密钥和浏览器资料目录"></a>
<a id="默认防什么"></a>

## 默认文件与进程范围

插件拒绝列出的凭据和浏览器目录，包括 SSH、AWS 路径及 Chrome、Edge 资料目录。其他位置仍可读写；这不是只允许工作区的配置，也没有通用的 `.env` 文件名规则。完整规则见[插件默认防护](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/defaults.md)。

Host 和经受保护入口启动的工具使用有效资源权限。桌面 Main、已运行的外部应用与独立服务各有自己的权限。可写任务文件仍可修改或删除；文件限制不会自动拦住上传或检查模型请求，条件见[网络与 PII](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/network-pii.md)。

<a id="不使用-cli-安装"></a>
<a id="启动"></a>
<a id="步骤"></a>

## 安装并准备插件 {#plugin}

按[插件安装指南](/zh-CN/agents/opencode-plugin.html)使用 Desktop 自带 CLI。终端里已经能使用匹配的 OpenCode V2 CLI 时，原有安装命令是：

```sh
opencode plugin add @finogeeks2026/finshield-opencode
```

不用另装 CLI 或修改 PATH。重新打开 Desktop，在 **Settings → FinShield** 完成准备与 Windows 授权，再退出重开，看当前 Host 的保护状态。详细的 [CLI 路径](/zh-CN/agents/opencode-plugin.html#步骤)、[配置文件安装方式](/zh-CN/agents/opencode-plugin.html#不使用-cli-安装)、更新和排错留在安装指南中。

<a id="personal-edition"></a>

## 从个人版启动 OpenCode

[安装 Windows 个人版](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/getting-started/install.md#windows)并完成准备，在辅助控制台或悬浮控件选择已发现的 OpenCode Desktop，使用安全启动入口，再看 Host 状态。入口操作见[桌面接入说明](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/agents/README.md)。

需要资料只读、任务输出可写时，使用[独立安装的配置](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/configuration-windows.md)。改完后为这份安装重新准备和授权，再重启执行 Host。网站目标和敏感文本分别按受支持的[网络规则](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/network-rules.md)和 [PII 路径](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/pii.md)配置。

<a id="检查一次"></a>
<a id="验证"></a>

## 分别验证允许与拒绝

先用可读写的测试工作区，让 OpenCode 创建 `finshield-demo.txt`、写入测试文字并读回，再自己打开文件核对。然后用只读、禁止目录中的自有文件做[防护自检](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/verify.md)。进程状态、操作成功和实际拒绝分别核对。

<a id="开发与维护参考"></a>
<a id="故障排查"></a>
<a id="更新"></a>
<a id="更新与停用"></a>
<a id="构建与打包"></a>
<a id="维护者说明"></a>
<a id="获取帮助"></a>
<a id="适用范围与许可"></a>

## 更新、证据与反馈

更新或重启前先保存工作。停用或移除插件后，正在运行的 Host 在退出前仍受原限制。原生组件需要另外卸载，见[插件更新与停用](/zh-CN/agents/opencode-plugin.html#更新与停用)。

公开的 [DSH 评测](https://safety.finaios.ai/agents/dsh/)使用另一种 Agent，不能当作 OpenCode 的测试结果。跨原生版本授权、模型、MCP、网络和恢复流程的验收缺口，继续保留在[插件指南](/zh-CN/agents/opencode-plugin.html#故障排查)。

> **限制**
>
> - 这两种入口面向 Windows OpenCode Desktop；CLI、IDE 和其他系统另查[兼容范围](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/agents/compatibility.md)。
> - 可写路径仍可改写，用临时文件核对规则，并保留重要资料的备份。
> - 模型、MCP、网络与恢复验收仍未完成；先验证自己需要的路径，反馈时提供脱敏错误。

[插件安装与验证](/zh-CN/agents/opencode-plugin.html) · [下载个人版](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/getting-started/download.md) · [报告问题](https://github.com/finogeeks/finsafe/issues/new/choose)
