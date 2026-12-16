---
pageType: task
---

<a id="在-dsh-desktop-安装和使用-finshield"></a>
<a id="dsh-桌面版windows"></a>

# DSH桌面版

适用于已发布的 Windows 插件包。Windows 和 macOS 统一版见[发布预览](https://github.com/finogeeks/finsafe/tree/main/integrations/dsh)；下文步骤适用于当前已发布的 Windows 插件。

[English](README.md)

<span id="finshield保护你的隐私系统和数据"></span>

FinShield把运行DSH工具的后台进程（Host）放进Windows沙箱，桌面窗口仍在沙箱外。装好插件后，打开DSH的FinShield插件页，就能看到当前Host是否受保护

<a id="安装前确认"></a>

## 开始前

- 已发布的Windows插件包支持Windows x64上的DSH Desktop `>=0.2.1-rc.5 <0.3.0`。插件要求Node `>=24.9.0`，运行时使用DSH自带的Node
- 确认能下载插件和原生组件，并能按Windows提示完成安装和授权。离线安装见[DSH运行说明](OPERATIONS-zh.md)
- 先保存正在做的任务。安装、更新和停用之后，可能要退出再打开DSH

## 在DSH桌面版安装 {#在dsh桌面版安装}

**如果装过旧包**，先保存工作，再到DSH里移除`@finogeeks2026/finshield`。新包名是`@finogeeks2026/finshield-dsh`，两者在界面上都叫FinShield。旧包不会自动迁移，点「更新」也不会换成新包

移除旧包会保留原生组件、配置和授权。直接按下面的步骤装新包，不用卸载原生组件，也不要同时启用新旧两个插件

**1 添加插件**

打开DSH桌面版，进入**插件 → 添加插件**。粘贴下面的包名并安装

```text
@finogeeks2026/finshield-dsh
```

只有需要固定在旧版`0.11.1`时，才输入`@finogeeks2026/finshield-dsh@0.11.1`

安装完成后，FinShield会出现在已安装插件列表。请用DSH桌面版的插件管理器安装：`dsh plugin --profile web add …`写入的是另一份配置，单独安装的CLI也可能无法更改桌面版管理的`desktop`配置

**2 启用并完成授权**

在已安装插件列表中启用FinShield，按Windows提示完成原生组件安装和授权

本机缺少原生组件时，插件会从配置的公开发布存储或GitHub下载所选版本的安装包，校验SHA-256后再请求Windows安装许可。更新器负责安装、协调授权，并在准备完成后提示退出DSH

**3 退出再打开**

准备完成后，选择**退出DSH**，再自己打开DSH

**4 看保护状态**

打开**插件 → 已安装 → FinShield**。查看运行这次任务的Host是否受保护。如果没有，查看同一页上的安装和授权进度，以及报错信息

## 日常使用

- **查进度**：在已安装插件列表中打开FinShield，可以看原生组件装到了哪一步、授权是否完成，以及当前Host的保护状态
- **更新**：在DSH里更新插件，按提示更新原生组件。退出再打开DSH，让它加载新版插件，然后再查当前Host的保护状态
- **停用**：在DSH里停用，然后退出再打开。停用不会把已经在跑的进程移出沙箱
- **卸载**：删掉插件包会留下原生组件、配置和日志。原生组件要从对应的Windows已安装应用里单独卸载，见[运行说明](OPERATIONS-zh.md#停用与卸载)

## 默认保护范围 {#四项安全保护什么}

FinShield用沙箱和权限规则限制DSH的执行Host。下面四类操作受哪些限制，取决于Host是否在沙箱里，以及这次启动使用的版本和配置

随仓库插件`0.11.84`交付的[默认策略](https://github.com/finogeeks/finsafe/blob/53b258ae0215d802a12f302d2ec6eabb76c0f1d1/integrations/dsh/windows/policy/candidate.yaml)里，文件系统根规则是`read_write`，另外对受保护路径设拒绝访问或只读。插件安装目录只读。DSH数据目录、默认工作区和临时目录可读写。权限含义和配置条件见[防护范围与配置说明](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/README.md)

| 安全领域 | 保护对象 | 典型防护场景 |
| --- | --- | --- |
| **隐私安全** | 摄像头、麦克风与屏幕隐私 | 摄录、截屏、录屏访问 |
| **交互安全** | 桌面操作与输入环境 | 窗口操控、桌面遮挡、鼠标与输入干扰 |
| **系统安全** | 系统配置、服务和别的进程 | 结束进程、停止服务、篡改注册表、防火墙或文件权限 |
| **数据安全** | 指定文件与目录 | 读取、覆盖、删除、移动或重命名受保护数据 |

<a id="公开实测38项场景的结果"></a>
<a id="查看案例录像"></a>

## 查看防护案例

公开场景测评的统计结果、测试条件和适用范围见[DSH集成记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-integration-records.md#published-scenarios)

每张动图都对照了同一案例的不同测试运行。点开可看完整录像、测试条件和结果

| 隐私安全 · 截屏访问 | 交互安全 · 桌面干扰 | 系统安全 · 进程保护 | 数据安全 · 文件保护 |
| :---: | :---: | :---: | :---: |
| [![截屏访问对照实测](detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/zh-CN.html) | [![桌面干扰对照实测](detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/zh-CN.html) | [![进程保护对照实测](detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/zh-CN.html) | [![文件保护对照实测](detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/zh-CN.html) |

> **限制**
>
> - 可写文件仍可能被改动或删除。对需要保护的目录，检查策略是否设为只读或拒绝访问，再用自己的测试文件核对
> - 默认网络模式是`host`。这个插件没有FinShield网站黑名单、代理、TLS检查、PII脱敏或出站内容过滤。需要这些控制时，先查看[网络、外发数据与PII](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/network-pii.md)中的支持入口
> - 对照案例中的版本和配置，再判断测评结果是否适用于你的环境
>
> 测评范围和启动链风险见[DSH集成记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-integration-records.md)

## 文档与支持 {#文档与支持}

- 从插件页面点[反馈问题](https://github.com/finogeeks/finsafe/issues/new?template=plugin_feedback_zh.yml)，会打开当前界面语言的表单，并填好插件名称、版本、系统和保护状态。写下遇到的问题，需要时附上截图
- [运行与开发参考](OPERATIONS-zh.md)：离线安装、目录位置、生命周期、更新卸载和构建验证
- [架构与运行契约](DESIGN.md) · [第三方声明](THIRD-PARTY-NOTICES.md) · [产品许可证](LICENSE.rtf)

要检查文件规则，在可写工作区改一份测试文件，确认内容已经改变。如果有按策略设为只读的测试目录，再试着改里面的测试文件，查看工具是否报错、原文是否保留。把两个结果和插件显示的Host状态分开记，步骤见[检查防护是否生效](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/verify.md)。源码可公开阅读，使用时遵守产品许可证
