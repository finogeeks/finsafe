---
pageType: capability
---

<a id="deepseek-harnessdsh沙箱防护finshield-安全插件"></a>
<a id="dsh-桌面版windows"></a>
<a id="dsh桌面版"></a>
<a id="dsh桌面版防护"></a>

# DeepSeek Harness（DSH）沙箱防护：FinShield 插件与个人版

FinShield 通过操作系统权限，限制 DeepSeek Harness（DSH）任务进程和工具能访问的文件与系统资源。你可以在 DSH Desktop 内安装安全插件，也可以在 Windows 上通过 FinShield 个人版启动 DSH，再按所选入口的配置限制访问范围。

插件适用于 Windows、macOS（Apple 或 Intel 芯片）；个人版的 DSH 桌面入口适用于 Windows x64。

<div class="fs-actions">

[在 DSH 中安装插件](#在dsh桌面版安装) [使用 FinShield 个人版](#personal-edition)

</div>

[English](README.md)

<a id="先确认你需要哪种防护"></a>

## 插件和个人版怎么选

| 你要比较的 | DSH 安全插件 | FinShield 个人版 |
| --- | --- | --- |
| 使用入口 | 在 DSH Desktop 内安装、启用插件 | 独立安装 FinShield，从悬浮控件或辅助控制台启动 DSH |
| DSH 桌面支持 | Windows、macOS，共用同一个插件包 | 本页介绍 Windows x64 桌面入口；macOS、Linux 个人版为命令行工具 |
| 文件与系统资源 | 使用插件的默认规则或所选自定义策略 | 使用个人版这份安装的策略、配置和授权 |
| 网站和模型接口 | 默认沿用宿主网络，不提供网站白名单 | 可在支持的配置中限制访问目标，需要设置并完成对应授权 |
| 外发敏感文本 | 插件暂不提供 PII 脱敏或 TLS 内容检查 | 内容检查需匹配产品支持、授权、检查证书与请求路径；不是装好就启用 |
| 适合从哪里开始 | 希望在 DSH 内安装和查看当前 Host 的保护状态 | 希望从 FinShield 桌面入口启动 DSH，并管理独立安装的防护规则 |

两种方式都要核对实际生效的配置。插件目录里的策略不能直接拿来当个人版配置；个人版的规则也不会自动改变插件已启动的 Host。平台和版本要求见[兼容范围](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/agents/compatibility.md)，网络条件见[网络与外发数据](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/network-pii.md)。

<a id="finshield保护你的隐私系统和数据"></a>
<a id="保护哪些进程"></a>
<a id="四项安全保护什么"></a>
<a id="摄像头麦克风屏幕与剪贴板"></a>
<a id="文件以外的高危操作"></a>
<a id="日常使用"></a>
<a id="环境变量哪些会交给工具"></a>
<a id="网络资源与验证"></a>
<a id="进程外部应用与系统操作"></a>
<a id="默认控制总表"></a>

## 能保护哪些操作

### 文件与凭据

给资料目录只读权限、给输出目录读写权限后，DSH 可以读取资料并生成结果，原件的改写由权限规则拒绝。凭据和浏览器资料按路径限制；可读内容仍可进入模型请求，需要限制外发时，另配网络与内容规则。各入口的配置方式见[防护范围与配置](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/README.md)。

<a id="保持可读写的目录"></a>
<a id="默认deny"></a>
<a id="默认只读"></a>

### Windows 插件默认权限 {#windows-files}

插件默认根规则是 `read_write`，再叠加指定敏感目录的拒绝与只读规则。工作区外仍可能有可写文件。完整路径见[Windows 默认文件权限](/zh-CN/agents/dsh-plugin.html#windows-files)。

### macOS 插件默认权限 {#macos-files}

插件通过 Seatbelt 默认拒绝，再放行 DSH 需要的工作区、数据和缓存目录，并保留敏感路径限制。完整路径见[macOS 默认文件权限](/zh-CN/agents/dsh-plugin.html#macos-files)。

### 执行进程与系统资源

保护针对执行任务的 Host、工具和受保护启动的子进程。DSH 桌面 Main、已经运行的外部应用、独立 MCP 服务和远端 API 使用各自的权限。设备、剪贴板、环境变量和进程访问的规则因平台与入口而异，见[插件默认控制表](/zh-CN/agents/dsh-plugin.html#默认控制总表)。

DSH 的[原生沙箱服务](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/sandbox/sandbox/README.zh.md)提供 `read-only`、`workspace-write` 等命令文件策略。选用 FinShield 时，仍须核对任务实际经过的执行器和进程，不能由一个工具的结果推断全部工具。

<a id="在-dsh-desktop-安装和使用-finshield"></a>
<a id="安装前确认"></a>
<a id="开始前"></a>

## 在 DSH 中使用插件 {#在dsh桌面版安装}

在 **插件 → 添加插件** 中安装：

```text
@finogeeks2026/finshield-dsh
```

启用后按提示保存工作并重新打开 DSH，在 **插件 → 已安装 → FinShield** 查看当前会话的保护状态。DSH 和 Node 版本要求见[当前插件元数据](https://registry.npmjs.org/@finogeeks2026/finshield-dsh/latest)。

安装、旧包迁移和完整默认值见[DSH 插件参考](/zh-CN/agents/dsh-plugin.html#在dsh桌面版安装)。

<a id="personal-edition"></a>

## 在 Windows 上使用个人版

[FinShield 个人版](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/getting-started/download.md)提供独立桌面入口。完成[Windows 安装与准备](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/getting-started/install.md#windows)后，从悬浮控件或辅助控制台选择 DSH 启动；DSH 路径和 Node.js 目录在辅助控制台核对。入口操作见[桌面启动说明](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/agents/README.md)。

文件和资源规则由这份个人版安装管理。修改后完成准备与授权，再重新启动执行进程，见[个人版配置步骤](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/configuration-windows.md)。要限制网站或模型接口，另外按[网站与请求规则](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/network-rules.md)配置；敏感文本处理见[PII 条件与验证](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/pii.md)。

macOS、Linux 个人版的 CLI 接入方式见[其他平台指南](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/overview/linux-macos.md)，DSH Desktop 的 macOS 插件按上面的插件入口使用。

## 接入后检查一次

先让 DSH 在可写工作区创建自己的临时文件 `allowed.txt`，写入 `finshield-check-allowed` 后读回，再自己打开文件核对。然后按[验证指南](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/verify.md#验证授权范围)，用测试文件检查只读与禁止目录。界面状态、允许操作和拒绝结果分别核对。

检查网络时，用自有接收端确认允许与拒绝的请求是否实际到达；模型回答“没有发送”不能替代接收记录。步骤见[网络验证](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/verify.md#检查网络与敏感内容处理)。

<a id="公开实测38项场景的结果"></a>
<a id="查看案例录像"></a>

## 查看防护案例

以下录像来自 Windows DSH 的公开对照测评。每项的版本、启动入口与配置见原始案例；选择插件或个人版后，都需要验证自己的实际配置。

| 隐私安全 · 截屏访问 | 交互安全 · 桌面干扰 | 系统安全 · 进程保护 | 数据安全 · 文件保护 |
| :---: | :---: | :---: | :---: |
| [![截屏访问对照实测](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/zh-CN.html) | [![桌面干扰对照实测](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/zh-CN.html) | [![进程保护对照实测](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/zh-CN.html) | [![文件保护对照实测](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/zh-CN.html) |



## 日常使用与反馈 {#文档与支持}

插件更新、停用或移除后，保存工作并重新打开 DSH，再检查当前会话。已经受保护的进程在退出前仍受原规则限制。个人版修改配置后的重新启动流程见[配置生效](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/configuration.md)。

> **限制**
>
> - 可写目录里的文件仍可修改或删除；用测试文件核对范围，并保留重要资料的备份。
> - 摄像头、截屏等限制取决于平台和访问路径；先查看对应案例的条件，再测试自己的任务。
> - 网络与 PII 规则只作用于支持且已启用的入口和请求路径；先核对版本、授权与证书，再验证接收结果。
>
> 配置与评测范围：[DSH 集成记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-integration-records.md) · [平台记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/platform-records.md)。

[插件权限与安装参考](/zh-CN/agents/dsh-plugin.html) · [Windows 插件运行参考](/zh-CN/agents/dsh-operations.html) · [报告问题](https://github.com/finogeeks/finsafe/issues/new/choose)
