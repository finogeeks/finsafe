---
pageType: task
---

# 接入OpenCode Desktop（Windows）

[English](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md)

<span id="opencode-desktop"></span>
<span id="适用于-opencode-desktop-的-finshield"></span>
<span id="给-opencode-desktop-加沙箱需要-wsl-吗"></span>

插件把OpenCode Desktop的执行Host放进Windows沙箱。桌面窗口Main留在外面。不用WSL，也不用先装独立的FinShield悬浮控件

| 项 | 范围 |
| --- | --- |
| 系统 | Windows x64 |
| Agent | OpenCode Desktop V2。接入目标是Desktop/SDK 2.3.0。别的版本看[兼容范围](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/agents/compatibility.md) |
| FinShield | 插件[@finogeeks2026/finshield-opencode](https://www.npmjs.com/package/@finogeeks2026/finshield-opencode)。它会下载匹配的原生组件 |

## 开始前

- [OpenCode Desktop](https://opencode.ai/)已经装好
- 要能下载插件和配套的原生组件。准备权限时，Windows可能要求管理员同意
- 先保存工作，退出OpenCode

## 步骤

**1 用Desktop自带的CLI安装插件**

默认按用户安装时，在PowerShell里运行

```powershell
$openCodeCli = "$env:LOCALAPPDATA\Programs\ai.opencode.desktop\resources\opencode-cli.exe"
& $openCodeCli plugin add '@finogeeks2026/finshield-opencode'
```

全机安装或自定义目录时，先换掉`$openCodeCli`，再运行`plugin add`

| Desktop安装方式 | 自带CLI路径 |
| --- | --- |
| 默认按用户安装 | `$env:LOCALAPPDATA\Programs\ai.opencode.desktop\resources\opencode-cli.exe` |
| 全机安装 | `$env:ProgramFiles\ai.opencode.desktop\resources\opencode-cli.exe` |
| 自定义目录 | `<Desktop 安装目录>\resources\opencode-cli.exe` |

不用另外装命令行版，也不用改PATH。终端里已经能跑对应的OpenCode V2 CLI时，也可以用

```sh
opencode plugin add @finogeeks2026/finshield-opencode
```

找不到CLI时，用下面的[配置文件安装](#不使用-cli-安装)

<span id="启动"></span>

**2 重新打开，让它准备**

重新打开OpenCode Desktop，打开**Settings → FinShield**。看原生组件的下载、安装和权限准备，按页面和Windows的提示完成授权

准备期间OpenCode还能用。现在这个普通Host还没有进入保护

**3 退出再打开**

保存工作。提示里选**Exit OpenCode**，再手动打开OpenCode。选**Later**就先留在当前会话，之后还是要退出再打开

**4 看保护状态**

回到**Settings → FinShield**看保护状态。准备失败或保护没开，先处理页面上的错误

显示准备好，只说明下次启动要用的组件和权限备齐了。重新打开之后看到的状态，才是现在这个Host的状态。以后正常启动，都用这份准备好的防护

不用插件时，先[安装并准备独立FinShield](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/getting-started/install.md#windows)。在辅助控制台或悬浮控件里选已发现的OpenCode Desktop，走安全启动入口，再看Host的保护状态

<span id="验证"></span>

## 检查一次

1. 在OpenCode里打开一个允许读写、只有测试资料的工作区
2. 让Agent创建`finshield-demo.txt`，写入“测试完成”，再读这个文件，看工具返回
3. 用普通的文件管理器或编辑器打开这个文件，核对内容。测完删掉它

文件操作成功，说明这条工作区操作能用。再看Settings里的保护状态。只读和拒绝访问用自己的测试文件，按[防护自检](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/verify.md)做。不要拿真实密钥做测试

<span id="在-windows-上保护私人文件"></span>
<span id="默认保护哪些-ssh-密钥和浏览器资料目录"></span>
<span id="文件保护也会阻止网络上传或自动脱敏模型请求吗"></span>

## 默认防什么

- 随包配置拒绝列出的凭据目录和浏览器资料目录，包括`%USERPROFILE%\.ssh`、`.aws`，以及Chrome和Edge的用户资料目录
- 别的位置仍可能可读可写。不是只允许工作区的配置，也没有通用的`.env`文件名规则。自定义位置的私钥，要核对路径是否在规则里。目录见[插件默认防护](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/defaults.md)
- 插件默认走宿主网络。文件保护不会自动拦住上传，也没有网站过滤、HTTPS内容检查、PII脱敏。条件见[网络与PII范围](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/network-pii.md)

<span id="更新"></span>

## 更新与停用

在FinShield页面点**Check for updates**。有更新时选**Install update**，按提示做完准备。需要重新打开时，保存工作，退出OpenCode，再手动打开，看保护状态

停用或移除插件，不会解除正在运行的Host的隔离，也不会卸载原生FinShield。原生程序、配置和授权都还在。要卸载原生程序，见[卸载说明](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/lifecycle.md#升级与卸载)

## 常见问题 {#故障排查}

| 你看到的 | 怎么做 |
| --- | --- |
| Settings里没有FinShield | 用这台Desktop自带的CLI，或改它实际用的全局配置。V2字段是`plugins`，包名是`@finogeeks2026/finshield-opencode`。检查JSON、下载和插件加载的报错，改好后重新打开Desktop |
| 插件装了，保护没开 | 看**Settings → FinShield**的进度或报错。准备好以后还要退出再打开OpenCode，只关设置页换不掉当前的Host。重新打开后还是没保护，留着报错，[报告问题](#获取帮助) |
| 工作区文件操作失败 | 核对工具的绝对路径、工作区权限和原始报错。文件不在、路径错了，或模型没调工具，和沙箱拒绝要分开看。不要给全盘权限。报告里写最小步骤和脱敏后的路径 |

### 不使用CLI安装 {#不使用-cli-安装}

在`%USERPROFILE%\.config\opencode\opencode.json`的`plugins`里加上FinShield。保留已有设置和别的插件。下面只写要加的字段

```json
{
  "plugins": ["@finogeeks2026/finshield-opencode"]
}
```

没有文件夹或文件就建一个。用了`opencode.jsonc`或自定义配置目录时，改这台Desktop实际用的那份。重启后OpenCode会下载并加载插件，再按上面的步骤准备。见[OpenCode插件文档](https://opencode.ai/docs/plugins/)

<span id="适用范围与许可"></span>

## 获取帮助

- [报告问题](https://github.com/finogeeks/finsafe/issues/new/choose)：附上OpenCode、插件和原生FinShield的版本，Windows版本，准备或保护状态，复现步骤，以及脱敏后的报错
- [最新产品版本](https://github.com/finogeeks/finsafe/releases)
- [产品许可](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/LICENSE.rtf)

<span id="已发布的防护示例"></span>

已发布的防护评测是用DSH做的，不是OpenCode测试。[DSH评测](https://safety.finaios.ai/agents/dsh/) · [评测源码与方法](https://github.com/finogeeks/agent-safety-arena)

<span id="维护者说明"></span>
<span id="构建与打包"></span>

## 开发与维护参考

<details>
<summary>配置位置和接入资料</summary>

插件从OpenCode的全局配置加载。原生程序默认在`%ProgramFiles%\FinSAFE\opencode-plugin-versions\<version>`，原生配置在`%ProgramData%\FinSAFE\opencode-plugin-versions\<version>\config`。下载和更新的暂存在`%LOCALAPPDATA%\FinSAFE`。插件按发行版本和Windows已知文件夹选路径

手动改原生可执行文件、YAML和版本根目录的入口已停用。插件不读、不写旧的`finsafe-windows/config.json`。不要用这个文件改当前实例

给自己的应用接保护，看[应用接入指南](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/development/integration-guide.md)。第三方声明见[许可说明](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/THIRD-PARTY-NOTICES.md)

</details>

> **限制**
>
> - 跨原生版本复用授权，以及模型、MCP、网络场景、完整崩溃恢复、多窗口恢复，这些验收还没做完。要依赖这些，先在自己的流程里试一遍
