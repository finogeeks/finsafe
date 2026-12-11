---
pageType: task
---

# DSH桌面版

[English](README.md)

<span id="finshield保护你的隐私系统和数据"></span>

插件把DSH的执行Host放进Windows沙箱。桌面窗口留在外面。装好以后，到插件页面看现在这个Host的保护状态

## 开始前

- 系统是Windows x64，DSH Desktop版本为`>=0.2.1-rc.5 <0.3.0`。插件包要求Node `>=24.9.0`，运行时用DSH自己的Node
- 要能下载插件和原生组件，并完成Windows的安装和授权提示。离线准备见[运行参考](OPERATIONS-zh.md)
- 先保存正在做的任务。安装、更新和停用之后，可能要退出再打开DSH
- 这个插件只支持Windows上的DSH Desktop。FinShield的macOS版或Linux版，不会让这个插件支持那两个系统

## 在DSH桌面版安装 {#在dsh桌面版安装}

**已经装过旧包：** npm包名从`@finogeeks2026/finshield`改成了`@finogeeks2026/finshield-dsh`，页面上仍显示FinShield。先保存工作，在DSH里移除旧插件，再按下面的步骤装新包。这次没有自动迁移，旧包的更新按钮不会换成新包

移除插件包会留下原生组件、配置和授权，不用为这次改名卸载原生组件。不要同时启用新旧两个插件

**1 添加插件**

打开DSH桌面版，进入**插件 → 添加插件**。粘贴下面的包名并安装

```text
@finogeeks2026/finshield-dsh
```

要固定旧版`0.11.1`时，用`@finogeeks2026/finshield-dsh@0.11.1`。这不是当前版本的推荐

装完后，在已安装插件里能找到FinShield。安装入口是DSH桌面版的插件管理器。命令`dsh plugin --profile web add …`会写到别的配置。单独安装的CLI也可能拒绝改桌面应用管理的`desktop`配置

**2 启用并完成授权**

启用FinShield，按提示完成原生组件安装和Windows授权

缺原生组件时，插件从配置的公开发布存储或GitHub取得所选版本的安装包，并校验SHA-256。原生安装要Windows同意。更新器进程负责安装、授权协调和退出提醒

**3 退出再打开**

准备完成后，选择**退出DSH**，再自己打开DSH

**4 看保护状态**

打开**插件 → 已安装 → FinShield**，看实际保护状态。还没受保护时，先看页面上的准备进度或错误

插件出现在已安装列表后，还要启用并完成授权。重新打开DSH以后，以当前Host的实际状态为准

## 日常使用

- **看状态**：在DSH的已安装插件里打开FinShield，看安装、授权和实际保护状态
- **更新**：在DSH里更新插件，按提示完成原生组件更新，关掉DSH后再自己打开。新版插件在下次启动时生效。重新打开后再看保护状态
- **停用**：在DSH里停用，然后退出再打开。停用不会把已经在跑的进程移出沙箱
- **卸载**：删掉插件包会留下原生组件、配置和日志。原生组件要从对应的Windows已安装应用里单独卸载，见[运行说明](OPERATIONS-zh.md#停用与卸载)

## 默认保护范围 {#四项安全保护什么}

FinShield用进程级沙箱和权限控制来管DSH的Agent执行进程。下表是保护对象。实际结果取决于这次启动是否已受保护、用的版本和生效配置

随仓库插件`0.11.84`交付的[默认策略](https://github.com/finogeeks/finsafe/blob/53b258ae0215d802a12f302d2ec6eabb76c0f1d1/integrations/dsh/windows/policy/candidate.yaml)里，文件系统根规则是`read_write`，另外对受保护路径设拒绝访问或只读。插件安装目录只读。DSH数据目录、默认工作区和临时目录可读写。权限含义和配置条件见[防护范围与配置说明](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/README.md)

| 安全领域 | 保护对象 | 典型防护场景 |
| --- | --- | --- |
| **隐私安全** | 摄像头、麦克风与屏幕隐私 | 摄录、截屏、录屏访问 |
| **交互安全** | 桌面操作与输入环境 | 窗口操控、桌面遮挡、鼠标与输入干扰 |
| **系统安全** | 系统配置、服务和别的进程 | 结束进程、停止服务、篡改注册表、防火墙或文件权限 |
| **数据安全** | 指定文件与目录 | 读取、覆盖、删除、移动或重命名受保护数据 |

## 查看防护案例

公开场景测评的统计结果、测试条件和适用范围见[DSH集成记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-integration-records.md#published-scenarios)

点动图看对应案例的完整录像、条件和结果。动图来自不同测试运行的对照摘录

| 隐私安全 · 截屏访问 | 交互安全 · 桌面干扰 | 系统安全 · 进程保护 | 数据安全 · 文件保护 |
| :---: | :---: | :---: | :---: |
| [![截屏访问对照实测](detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/zh-CN.html) | [![桌面干扰对照实测](detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/zh-CN.html) | [![进程保护对照实测](detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/zh-CN.html) | [![文件保护对照实测](detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/zh-CN.html) |

> **限制**
>
> - 可写文件仍可能被修改或删除。把需要保护的目录设为只读或拒绝访问，并检查允许和拒绝的实际结果
> - 默认网络模式是`host`。这个插件没有FinShield网站黑名单、代理、TLS检查、PII脱敏或出站内容过滤。需要这些控制时，先查看[网络、外发数据与PII](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/network-pii.md)中的支持入口
> - 已公布的场景测评有各自的版本和条件。核对你的配置与案例是否相同，再用自己的测试文件检查结果
>
> 测评范围和启动链风险见[DSH集成记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-integration-records.md)

## 文档与支持 {#文档与支持}

- [反馈问题](https://github.com/finogeeks/finsafe/issues/new?template=plugin_feedback_zh.yml)：建议从插件页面点“反馈问题”，按当前界面语言选择模板。模板会填上插件名称、版本、系统和防护状态。你补上问题描述，可以附截图
- [运行与开发参考](OPERATIONS-zh.md)：离线安装、目录位置、生命周期、更新卸载和构建验证
- [架构与运行契约](DESIGN.md) · [第三方声明](THIRD-PARTY-NOTICES.md) · [产品许可证](LICENSE.rtf)

要检查文件访问，用自己的测试文件，按[验证防护是否生效](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/verify.md)记下允许和拒绝的实际结果。插件状态和操作结果分开记。源码可以公开阅读，使用仍要遵守产品许可证
