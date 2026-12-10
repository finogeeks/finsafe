# 在 OpenCode Desktop 中安装并启用 FinShield

<span id="opencode-desktop"></span>
<span id="适用于-opencode-desktop-的-finshield"></span>
<span id="给-opencode-desktop-加沙箱需要-wsl-吗"></span>

[English](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md) · [产品 GitHub](https://github.com/finogeeks/finsafe) · [npm](https://www.npmjs.com/package/@finogeeks2026/finshield-opencode)

FinShield 插件为 OpenCode Desktop 的执行 Host 增加 Windows 沙箱防护，桌面界面 Main 保留在沙箱外。下面按安装、权限准备、重新打开和检查结果的顺序操作，无需 WSL，也无需先安装独立的 FinShield 悬浮控件。

## 环境要求

- Windows x64。
- 已安装 OpenCode Desktop V2；本文所述集成面向 Desktop/SDK **2.3.0**。其他版本先核对[兼容矩阵](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/agents/compatibility.md)。
- 能够下载插件及配套原生组件；权限准备时，Windows 可能请求管理员同意。

如果尚未安装桌面应用，先安装 [OpenCode Desktop](https://opencode.ai/)。开始前保存工作并退出 OpenCode。

## 安装

在 PowerShell 中使用 Desktop 自带的 CLI 安装插件。默认按用户安装时，运行：

```powershell
$openCodeCli = "$env:LOCALAPPDATA\Programs\ai.opencode.desktop\resources\opencode-cli.exe"
& $openCodeCli plugin add '@finogeeks2026/finshield-opencode'
```

全机安装或自定义安装时，先替换 `$openCodeCli` 的值，再运行 `plugin add`：

| Desktop 安装方式 | 自带 CLI 路径 |
| --- | --- |
| 默认按用户安装 | `$env:LOCALAPPDATA\Programs\ai.opencode.desktop\resources\opencode-cli.exe` |
| 全机安装 | `$env:ProgramFiles\ai.opencode.desktop\resources\opencode-cli.exe` |
| 自定义目录 | `<Desktop 安装目录>\resources\opencode-cli.exe` |

无需额外安装命令行版或修改 PATH；如果当前终端已经能够运行对应的 OpenCode V2 CLI，也可以使用：

```sh
opencode plugin add @finogeeks2026/finshield-opencode
```

安装命令完成后，重新打开 OpenCode Desktop，在 **Settings → FinShield** 中查看插件。找不到 CLI 时，可使用下方的[配置文件安装方式](#不使用-cli-安装)。

不使用插件时，先[安装并准备独立 FinShield](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/getting-started/install.md#windows)，在辅助控制台或悬浮控件选择发现的 OpenCode Desktop，通过安全启动入口运行，并核对实际 Host 保护状态。

<span id="启动"></span>

## 首次启动时的行为

1. 打开 **Settings → FinShield**，查看原生组件下载、安装和权限准备进度。插件负责匹配原生组件版本；按页面和 Windows 提示完成授权。
2. 等待准备就绪。准备期间 OpenCode 可以继续使用，但当前普通 Host 尚未因此进入保护。
3. 保存工作，按提示选择 **Exit OpenCode**，再手动打开 OpenCode。如果选择 **Later**，先继续当前会话，之后仍需退出并重新打开。
4. 回到 **Settings → FinShield**，检查当前防护状态。页面显示准备失败或防护未开启时，先处理所列错误，再开始需要保护的任务。

准备就绪表示下次启动所需组件和权限已备好；重新打开后的状态才对应当前执行 Host。以后正常启动会使用已准备的防护。

<span id="验证"></span>

## 检查结果

先确认工作区仍可正常使用：

1. 在 OpenCode 中打开一个已获准读写、只包含测试资料的工作区。
2. 让 Agent 创建 `finshield-demo.txt`，写入“测试完成”，再读取该文件并展示工具返回。
3. 从普通文件管理器或编辑器打开该文件，核对内容。测试结束后删除这个测试文件。

文件操作成功说明这条工作区操作可用，还需结合 Settings 中的当前保护状态判断接入是否就绪。要检查只读和拒绝访问规则，使用自己准备的测试文件，按[防护自检](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/verify.md)操作；不要拿真实密钥测试。

<span id="在-windows-上保护私人文件"></span>
<span id="默认保护哪些-ssh-密钥和浏览器资料目录"></span>
<span id="文件保护也会阻止网络上传或自动脱敏模型请求吗"></span>

### 默认保护范围

随包配置拒绝访问列出的凭据和浏览器资料目录，包括 `%USERPROFILE%\.ssh`、`.aws` 和 Chrome／Edge 用户资料目录。其他位置仍可能可读或可写；它不是“只允许工作区”的配置，也没有通用的 `.env` 文件名拒绝规则。自定义位置中的私钥需要核对该路径是否被规则覆盖。完整目录见[插件默认防护](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/defaults.md)。

插件默认使用宿主网络。文件保护不会自动阻止上传，也不启用目标网站过滤、HTTPS 内容检查或 PII 脱敏。外发内容保护的配置条件见[网络与 PII 范围](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/network-pii.md)。

<span id="更新"></span>

## 更新与停用

通过 FinShield 页面的 **Check for updates** 检查更新。有更新时选择 **Install update**，按提示完成准备；需要重新打开时，保存工作、退出 OpenCode，再手动打开并检查保护状态。

停用或移除插件不会解除正在运行的 Host 的隔离，也不会卸载原生 FinShield。移除插件后，原生程序、配置和授权仍保留；如需卸载原生程序，按[安装指南中的卸载说明](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/lifecycle.md#升级与卸载)处理。

## 故障排查

### 不使用 CLI 安装

在 `%USERPROFILE%\.config\opencode\opencode.json` 的 `plugins` 中添加 FinShield，保留已有设置和其他插件条目。下面只展示所需字段：

```json
{
  "plugins": ["@finogeeks2026/finshield-opencode"]
}
```

如果文件夹或文件不存在，请创建它。如果已使用 `opencode.jsonc` 或自定义配置目录，编辑该 Desktop 实际使用的配置。重启后，OpenCode 会下载并加载插件，再按上面的首次启动步骤完成准备。另见 [OpenCode 插件文档](https://opencode.ai/docs/plugins/)。

### 设置中没有显示 FinShield

确认安装命令使用的是该 Desktop 自带的 CLI，或编辑的是该 Desktop 使用的全局配置。V2 的字段名为 `plugins`，包名为 `@finogeeks2026/finshield-opencode`。检查 JSON、下载和插件加载错误，修正后重新打开 Desktop。

### 插件已安装，但防护未开启

查看 **Settings → FinShield** 中的准备进度或错误。准备完成后仍需退出并重新打开 OpenCode；仅关闭设置页不会替换当前 Host。重新打开后仍未受保护时，保留错误信息并报告问题。

### 工作区文件操作失败

核对工具实际访问的绝对路径、该工作区的有效权限和工具原始错误。文件不存在、路径拼错或模型没有调用工具，与沙箱拒绝访问是不同情况。不要通过授予全盘权限排查；报告问题时附上最小测试步骤和所选工作区的脱敏路径。

<span id="适用范围与许可"></span>

## 链接与支持

- [报告问题](https://github.com/finogeeks/finsafe/issues/new/choose)：附 OpenCode、插件和原生 FinShield 版本，Windows 版本、准备或保护状态、复现步骤及脱敏后的错误。
- 本指南所依据的记录尚未完成跨原生版本授权复用、模型/MCP/网络场景、完整崩溃恢复和多窗口恢复的验收。安装与文件自检步骤不能证明这些项目已通过；平台与版本范围见[兼容矩阵](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/agents/compatibility.md)。
- [最新产品版本](https://github.com/finogeeks/finsafe/releases)。
- [产品许可](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/LICENSE.rtf)。

<span id="已发布的防护示例"></span>

## 相关防护示例

下面的 GIF 摘自已发布的 **DSH 评测，并非 OpenCode 测试**。它们展示 FinShield 在指定环境下的防护效果；点击可查看各自的测试条件、录像和结果。

| 隐私 | 桌面 | 系统 | 数据 |
| :---: | :---: | :---: | :---: |
| [![屏幕截图对比](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/index.html) | [![桌面干扰对比](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/index.html) | [![进程防护对比](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/index.html) | [![文件防护对比](https://raw.githubusercontent.com/finogeeks/finsafe/main/integrations/dsh/windows/detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/index.html) |
| 屏幕截图 | 干扰性弹窗 | 终止进程 | 删除受保护目录 |

[浏览 DSH 评测](https://safety.finaios.ai/agents/dsh/) · [评测源码与方法](https://github.com/finogeeks/agent-safety-arena)

<span id="维护者说明"></span>
<span id="构建与打包"></span>

## 开发与维护参考

<details>
<summary>配置位置与接入资料</summary>

插件通过 OpenCode 的全局配置加载。原生程序默认位于 `%ProgramFiles%\FinSAFE\opencode-plugin-versions\<version>`，原生配置位于 `%ProgramData%\FinSAFE\opencode-plugin-versions\<version>\config`；下载和更新暂存位于 `%LOCALAPPDATA%\FinSAFE` 下。插件根据发行版本和 Windows 已知文件夹选择路径。

手动覆盖原生可执行文件、YAML 和版本根目录的入口已停用。插件不读取或写入旧的 `finsafe-windows/config.json`；不要用该文件调整当前实例。

为自己的应用接入保护，请阅读[应用接入指南](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/development/integration-guide.md)；第三方声明见[许可说明](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/THIRD-PARTY-NOTICES.md)。

</details>
