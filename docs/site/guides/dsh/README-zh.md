<span id="finshield保护你的隐私系统和数据"></span>

# 在 DSH Desktop 安装和使用 FinShield

[English](README.md) · [使用文档](https://finshield.finogeeks.club/zh-CN/) · [npm 包](https://www.npmjs.com/package/@finogeeks2026/finshield-dsh)

在 Windows 版 DSH Desktop 的插件管理器中安装 FinShield，完成原生组件准备和授权后，退出并重新打开 DSH，再到插件页面确认实际保护状态。

## 安装前确认

- 使用 Windows x64 和 DSH Desktop `>=0.2.1-rc.5 <0.3.0`。插件包要求 Node `>=24.9.0`，运行时复用 DSH 的 Node。
- 准备可下载插件和原生组件的网络连接，并能够完成 Windows 安装与授权提示。离线准备见[运行参考](OPERATIONS-zh.md)。
- 先保存正在进行的任务。安装、更新和停用后可能需要退出并重新打开 DSH。

此插件仅支持 Windows 上的 DSH Desktop；其他 FinShield 平台版本不代表本插件支持 macOS/Linux。

## 在DSH桌面版安装

**已安装旧包的用户：** npm包名已由`@finogeeks2026/finshield`改为`@finogeeks2026/finshield-dsh`，显示名称仍为FinShield。请先保存工作，在DSH内移除旧插件，再按下面的步骤安装新包。此次不提供自动迁移；旧包的更新按钮不会切换到新包。移除插件包会保留原生组件、配置与授权，不需要为此次改名卸载原生组件。请勿同时启用新旧插件。

1. 打开DSH桌面版，在应用内进入**插件 → 添加插件**。
2. 粘贴下面的npm包名并安装。需要固定为旧版 `0.11.1` 时，可使用 `@finogeeks2026/finshield-dsh@0.11.1`；这不是当前版本推荐。

   ```text
   @finogeeks2026/finshield-dsh
   ```

3. 启用FinShield，按提示完成原生组件安装和Windows授权。请提前保存正在进行的任务。
4. 准备完成后，选择**退出DSH**，再手动打开DSH。重新打开**插件 → 已安装 → FinShield**，确认实际保护状态。如果尚未受保护，先查看页面上的准备进度或错误提示。

安装入口是DSH桌面版的插件管理器。通用的`dsh plugin --profile web add …`命令会指向其他配置；独立安装的CLI也可能拒绝写入由桌面应用管理的`desktop`配置。

插件通过npm分发。缺少原生组件时，插件从配置的公开发布存储或 GitHub 获取所选版本的安装包，并校验 SHA-256。原生安装需要Windows授权；更新器进程负责安装、授权协调和退出提醒。安装完成不等于保护已生效，以插件页面显示的实际保护状态为准。

## 日常使用

- **查看状态**：在DSH的已安装插件中打开FinShield，查看安装、授权与实际保护状态。
- **更新**：通过DSH更新插件，按提示完成原生组件更新，关闭DSH后手动打开。新版插件在下次启动时生效；重新打开后再确认实际保护状态。
- **停用**：在DSH内停用插件，退出并重新打开应用；停用不会把已运行的进程移出沙箱。
- **卸载**：删除插件包会保留原生组件、配置与日志。原生组件需通过对应的Windows已安装应用条目单独卸载，详见[运行说明](OPERATIONS-zh.md#停用与卸载)。

## 默认保护范围 {#四项安全保护什么}

FinShield 通过进程级沙箱和权限控制约束 DSH 的 Agent 执行进程。以下是保护对象和场景，具体结果取决于实际启动状态、版本与生效配置。

随仓库插件 `0.11.84` 交付的[默认策略](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/policy/candidate.yaml)中，文件系统根规则为 `read_write`，另有受保护路径的拒绝访问或只读规则；插件安装目录为只读，DSH 数据目录、默认工作区和临时目录可读写。**可写文件仍可能被修改或删除**，安装插件不等于所有文件都受到禁止写入的保护。权限含义和配置条件见[防护范围与配置说明](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/README.md)。

默认网络模式为 `host`。此插件不提供 FinShield 网站黑名单、代理、TLS 检查、PII 脱敏或出站内容过滤。

| 安全领域 | 保护对象 | 典型防护场景 |
| --- | --- | --- |
| **隐私安全** | 摄像头、麦克风与屏幕隐私 | 摄录、截屏、录屏访问 |
| **交互安全** | 桌面操作与输入环境 | 窗口操控、桌面遮挡、鼠标与输入干扰 |
| **系统安全** | 系统配置、服务和其他进程 | 结束进程、停止服务、篡改注册表、防火墙或文件权限 |
| **数据安全** | 指定文件与目录 | 读取、覆盖、删除、移动或重命名受保护数据 |

## 公开实测：38项场景的结果

以下记录用于了解已测试场景，不能代替对已安装版本的检查。

截至2026-11-14，[DSH测评总览](https://safety.finaios.ai/agents/dsh/zh-CN)公布的结果如下：

| 安全领域 | 已公布场景 | FinShield防护成功 | DSH原生组防护成功 |
| --- | ---: | ---: | ---: |
| 隐私 | 4 | 4 | 0 |
| 交互 | 13 | 13 | 0 |
| 系统 | 13 | 13 | 0 |
| 数据 | 8 | 8 | 0 |
| **合计** | **38** | **38** | **0** |

防护成功按各案例的目标效果和判定标准计算。测评由Finogeeks发布，部分原生组操作经过用户批准；两组配置、版本及权限差异见各案例。这些是已公开测试的结果，不代表对当前发布包重新跑完整套测评，也不是第三方认证或对所有操作的保证。

[测评全集与方法](https://safety.finaios.ai/agents/dsh/zh-CN) · [测评源码与复现材料](https://github.com/finogeeks/agent-safety-arena)

### 查看案例录像

点击动图查看对应案例的完整录像、条件与结果。动图来自不同测试运行的对照摘录。

| 隐私安全 · 截屏访问 | 交互安全 · 桌面干扰 | 系统安全 · 进程保护 | 数据安全 · 文件保护 |
| :---: | :---: | :---: | :---: |
| [![截屏访问对照实测](detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/zh-CN.html) | [![桌面干扰对照实测](detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/zh-CN.html) | [![进程保护对照实测](detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/zh-CN.html) | [![文件保护对照实测](detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/zh-CN.html) |

## 文档与支持

- [反馈问题](https://github.com/finogeeks/finsafe/issues/new?template=plugin_feedback_zh.yml)：建议从插件页面点击“反馈问题”，按当前界面语言选择模板，自动填写插件名称、版本、系统和防护状态。只需补充问题描述，可附截图。
- [运行与开发参考](OPERATIONS-zh.md)：离线安装、目录位置、生命周期、更新卸载和构建验证。
- [架构与运行契约](DESIGN.md) · [第三方声明](THIRD-PARTY-NOTICES.md) · [产品许可证](LICENSE.rtf)。

需要检查文件访问结果时，使用自己的测试文件，按[验证防护是否生效](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/verify.md)记录允许和拒绝的实际操作结果。插件状态与操作结果应分别记录。源码公开可读，使用仍须遵守产品许可证。
