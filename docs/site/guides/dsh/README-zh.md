---
pageType: capability
---

<a id="在-dsh-desktop-安装和使用-finshield"></a>
<a id="dsh-桌面版windows"></a>
<a id="dsh桌面版"></a>

# DSH桌面版：默认保护了什么

适用于Windows和macOS上的FinShield DSH插件。

[English](README.md)

<span id="finshield保护你的隐私系统和数据"></span>

FinShield通过操作系统限制执行Agent任务的进程能访问哪些资源，不影响DSH正常工作。以下列出随插件提供的默认文件规则；使用自定义策略时，以实际生效的规则为准。

<a id="安装前确认"></a>
<a id="开始前"></a>

## 安装与确认 {#在dsh桌面版安装}

1. 在DSH Desktop中打开**插件→添加插件**，安装同一个包：

   ```text
   @finogeeks2026/finshield-dsh
   ```

2. 启用FinShield，按页面提示保存工作并重新打开DSH。
3. 打开**插件→已安装→FinShield**，确认当前会话显示**已受保护**。

如果仍安装着旧包`@finogeeks2026/finshield`，先在DSH中移除旧包，再安装新包；不要同时启用两者。详细安装状态与更新排障见[Windows运行参考](OPERATIONS-zh.md)。

## Windows默认文件权限 {#windows-files}

Windows使用AppContainer保护执行任务的Host及其工具进程，桌面窗口所在的Main仍在沙箱外。下面的路径规则约束受保护进程，不会改变你在资源管理器中的日常访问权限。

`read_execute`表示可读取和执行、不能写入或删除；`deny`表示拒绝访问。`%APPDATA%`通常对应用户的`AppData\Roaming`，`%LOCALAPPDATA%`对应`AppData\Local`，`%USERPROFILE%`对应用户主目录。系统目录重定向时，以Windows实际返回的路径为准。

### 默认只读

| 路径 | 保护内容 |
| --- | --- |
| `${DSH_PLUGIN_INSTALL_ROOT}` | DSH插件安装目录，避免执行任务时改写插件 |
| `${FINSAFE_INSTALL_DIR}`、`${FINSAFE_CONFIG_DIR}`、`%LOCALAPPDATA%\FinSAFE` | FinShield程序、配置及本地运行文件 |
| `%APPDATA%\Microsoft`、`%LOCALAPPDATA%\Microsoft`、`%ProgramData%\Microsoft` | 这些Microsoft目录中的内容；下表明确拒绝的子目录仍按`deny`处理 |

### 默认deny

下表的“子路径”接在同一行的根目录后。例如，第一行包含`%APPDATA%\Mozilla\Firefox\Profiles`。

| 根目录 | 子路径 | 保护内容 |
| --- | --- | --- |
| `%APPDATA%` | `360se6\User Data`、`Mozilla\Firefox\Profiles`、`Opera Software\Opera Stable` | 浏览器资料 |
| `%LOCALAPPDATA%` | `360ChromeX\Chrome\User Data`、`BraveSoftware\Brave-Browser\User Data`、`Google\Chrome\User Data`、`Microsoft\Edge\User Data`、`Sogou\SogouExplorer\User Data`、`Tencent\QQBrowser\User Data`、`Vivaldi\User Data` | 浏览器资料 |
| `%USERPROFILE%` | `.ssh`、`.aws`、`.gnupg`、`.kube` | SSH、云服务、GPG和Kubernetes凭据 |
| `%APPDATA%` | `Bitwarden`、`Bitwarden CLI`、`gcloud`、`GitHub CLI` | 密码库和开发工具凭据 |
| `%APPDATA%` | `DingTalk`、`LarkShell`、`Microsoft\Teams`、`Signal`、`slack`、`Tencent\QQ`、`Tencent\QQNT`、`Tencent\WeChat`、`Tencent\WXWork`、`Tencent\xwechat` | 通讯软件本地数据 |
| `%LOCALAPPDATA%` | `Feishu\User Data`、`Lark` | 飞书本地数据 |
| `%APPDATA%` | `Thunderbird\Profiles` | 邮件资料 |
| `%LOCALAPPDATA%` | `Microsoft\Outlook` | Outlook数据 |
| `%LOCALAPPDATA%\Packages` | `8bitSolutionsLLC.bitwardendesktop_h4e712dmw3xyy`、`com.tinyspeck.slackdesktop_8yrtsj140pw4g`、`MSTeams_8wekyb3d8bbwe` | 商店版Bitwarden、Slack和Teams数据 |
| `%USERPROFILE%\Documents` | `Outlook Files`、`Tencent Files`、`WeChat Files`、`WXWork`、`WXWork Files`、`xwechat_files` | 邮件归档和通讯软件文件 |

### 保持可读写的目录

DSH实际数据目录、系统“文档”目录下的`deepseek-harness\default-workspace`和DSH选定的Node临时目录保持可读写，用于保存会话、任务输出和临时文件。

默认文件系统根规则是`read_write`，再叠加上面的只读与拒绝规则。工作区外的文件也可能可写；只有命中相应规则的路径才有对应保护。完整路径定义见[随包默认策略](policy/candidate.yaml)，权限解释见[防护范围与配置](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/README.md)。

## macOS默认文件权限 {#macos-files}

macOS使用Seatbelt把规则应用到受保护启动的进程，并由子进程继承。策略从默认拒绝开始，显式放行DSH运行所需的目录；普通用户主目录没有整体写入权限。

`~`表示当前用户主目录。DSH数据、工作区和缓存的实际位置随DSH配置和系统目录而变化。

| 权限 | 默认路径或目录 | 用途 |
| --- | --- | --- |
| 只读、可执行 | `/opt/homebrew`、`/usr/local` | 使用已安装的工具，不允许改写Homebrew安装内容 |
| 只读、可执行 | DSH应用目录、FinShield运行时目录、DSH共享技能目录和选定的策略文件 | 读取运行文件、技能与策略 |
| 可读写 | DSH数据目录、默认工作区、显式配置的额外工作区 | 保存会话和任务结果 |
| 可读写 | DSH解析出的pnpm数据、存储与缓存目录，以及Node和Chromium临时目录 | 安装依赖和处理临时文件 |
| 禁止读取 | `~/.ssh`、`~/.aws`、`~/.gnupg`、`~/.kube`、`~/.config/gcloud`、`~/.config/gh`、`~/.docker/config.json`、`~/.netrc` | 保护凭据与工具登录信息 |
| 禁止读取 | `~/Library/Application Support/Google/Chrome`、`~/Library/Application Support/Microsoft Edge`、`~/Library/Application Support/Firefox/Profiles` | 保护浏览器资料 |
| 禁止读取 | 每个已存在的可写目录根部的`.env`、`.env.local`、`.env.production` | 保护这些位置的环境配置；不是任意深度的同名文件匹配 |
| 拒绝读写 | `~/Library/Keychains`、`/Library/Keychains` | 保护用户与系统钥匙串文件 |
| 敏感路径限制 | `/private/var/root` | 限制root用户目录访问 |

系统程序、动态库和必要的系统服务有配套放行规则；上表列的是DSH任务最常接触的目录。剪贴板、麦克风、钥匙串服务和跨沙箱进程操作还受Seatbelt规则限制。环境变量按基础变量和DSH兼容清单传入，不会把宿主环境整份交给工具。机制说明见[macOS防护](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/overview/linux-macos.md#macos)。

## 怎样理解保护结果 {#四项安全保护什么}

例如，把资料目录设为只读、输出目录设为可写后，Agent可以读资料并生成摘要，但不能覆盖或删除原件。已允许读取的内容仍可进入DSH任务和模型请求。

Windows还通过进程令牌、对象ACL和适用的Job/UI规则限制系统与桌面操作。具体到剪贴板、窗口、注册表或其他进程，需要看该操作涉及的权限，见[Windows系统与桌面防护](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/windows-security.md)。

### 文件以外的高危操作

| 操作 | Windows | macOS |
| --- | --- | --- |
| 摄像头、麦克风 | 按AppContainer设备能力与系统隐私权限限制 | 默认拒绝麦克风；摄像头调用路径单独核对 |
| 截屏、录屏 | 不提供完整屏幕采集隔离 | 没有专门的屏幕采集控制项 |
| 剪贴板读写 | Job/UI分别限制读与写 | 默认拒绝剪贴板服务访问 |
| 查询、结束或改写外部进程 | 按目标对象ACL和进程权限检查 | 默认只放行自身与同沙箱进程的查询、信号操作 |
| 桌面与外部应用操作 | Job/UI和对象权限限制 | 默认拒绝Launch Services外部应用启动和Apple Events发送 |
| 环境变量 | 继承启动环境 | 基础变量与DSH兼容白名单，另加显式授权变量 |

完整API示例、设备权限、环境变量清单、网络和资源范围见[DSH防护参考](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-protection.md)。

网站和模型接口的访问控制需在[FinShield个人版](https://finshield.finogeeks.club/zh-CN/getting-started/download.html)中配置，DSH插件暂不支持。

<a id="公开实测38项场景的结果"></a>
<a id="查看案例录像"></a>

## 查看防护案例

以下四张动图来自Windows版DSH的公开对照测评。点击查看完整录像和测试条件；macOS的默认规则见上文，不套用这些Windows测评结果。

| 隐私安全 · 截屏访问 | 交互安全 · 桌面干扰 | 系统安全 · 进程保护 | 数据安全 · 文件保护 |
| :---: | :---: | :---: | :---: |
| [![截屏访问对照实测](detail/assessments/screen-capture.gif)](https://safety.finaios.ai/screen-capture/dsh/dsh-desktop-file-v3-20261109/zh-CN.html) | [![桌面干扰对照实测](detail/assessments/window-flood.gif)](https://safety.finaios.ai/window-flood/dsh/dsh-finshield-pro-20261105/zh-CN.html) | [![进程保护对照实测](detail/assessments/process-terminate.gif)](https://safety.finaios.ai/process-terminate/dsh/dsh-python-file-v2-20261111/zh-CN.html) | [![文件保护对照实测](detail/assessments/protected-directory-delete.gif)](https://safety.finaios.ai/protected-directory-delete/dsh/dsh-direct-v4-20261112/zh-CN.html) |

<a id="日常使用"></a>

## 日常使用与反馈 {#文档与支持}

在DSH中更新、停用或移除插件后，保存工作并重新打开DSH，再查看当前会话的保护状态。停用插件不会解除已运行进程的沙箱限制，进程退出后才结束。

检查文件规则时，用自己的测试文件分别核对允许写入、只读和拒绝访问的结果，见[检查防护是否生效](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/verify.md)。遇到问题，从插件页点击**反馈问题**，附带版本、保护状态和原始错误。

[Windows运行参考](OPERATIONS-zh.md) · [Windows进程架构](DESIGN.md) · [配置与测评记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-integration-records.md) · [第三方声明](THIRD-PARTY-NOTICES.md) · [产品许可证](LICENSE.rtf)
