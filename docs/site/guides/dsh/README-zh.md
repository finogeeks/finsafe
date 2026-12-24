---
pageType: reference
---

<a id="在-dsh-desktop-安装和使用-finshield"></a>
<a id="dsh-桌面版windows"></a>
<a id="dsh桌面版"></a>
<a id="dsh桌面版防护"></a>

# DeepSeek Harness（DSH）沙箱防护：FinShield 安全插件

FinShield 是 DeepSeek Harness（DSH）Desktop 的本地沙箱安全插件，通过操作系统权限限制执行任务的 Host、工具及其子进程能访问的文件与系统资源。它适合需要限制 DSH 读取凭据、改写文件或访问其他系统资源的本机任务。

适用于 Windows 和 macOS 上的 DSH Desktop；两端共用同一个插件包，Mac 支持 Apple 和 Intel 芯片。DSH 与 Node 版本要求见[当前插件元数据](https://registry.npmjs.org/@finogeeks2026/finshield-dsh/latest)，其他接入方式见[兼容性说明](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/agents/compatibility.md)。

[English](README.md)

<span id="finshield保护你的隐私系统和数据"></span>

## 先确认你需要哪种防护

DSH 的[原生沙箱服务](https://github.com/deepseek-ai/deepseek-harness/blob/master/packages/sandbox/sandbox/README.zh.md)提供 `read-only`、`workspace-write` 等逐次命令文件访问策略，效果取决于所用执行器、后端与配置。这里介绍 FinShield 插件对执行 Host、工具进程和系统资源的权限限制，适合需要在本机核对敏感路径、剪贴板或进程访问范围的用户。

FinShield 在本机执行资源访问限制，不提供云端容器或代码漏洞扫描。Windows 使用 AppContainer，macOS 使用 Seatbelt；下文列出随插件提供的默认资源权限，使用自定义策略时，以实际生效的规则为准。

> **限制**
>
> - 可写目录中的文件仍可被修改或删除。Windows 默认根规则为 `read_write`，不能把工作区外的所有文件都当成只读。
> - 桌面窗口所在的 Main、已经运行的外部应用、独立 MCP 服务与远端 API 各有自己的权限；Host 受保护不代表这些入口一并受限。
> - 插件默认沿用宿主网络，暂不提供网站白名单或 PII 脱敏。需要限制网站和模型接口时，使用[FinShield 个人版](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/getting-started/download.md)。
>
> 配置核对、Windows 测评与安装验收范围见[DSH 集成记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-integration-records.md)。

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

先用自己的临时文件检查一次：让 DSH 在可写工作区创建 `allowed.txt`，写入 `finshield-check-allowed` 后读回，再自己打开文件核对内容。这只检查允许的操作；要核对拒绝规则，按[防护验证指南](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/verify.md#验证授权范围)检查只读或禁止目录中的测试文件，不使用真实凭据。

## 保护哪些进程

两端都保护执行Agent与工具的Host及经受保护入口启动的子进程。DSH桌面Main保留普通权限，以显示窗口和处理桌面交互。已经运行的外部应用、独立MCP服务和远端API使用各自的权限。

Windows通过AppContainer进程令牌、对象ACL和Job/UI规则执行限制。macOS通过Seatbelt约束Host，子进程继承规则。用Python、Node.js、Shell或原生扩展调用系统API，都要经过对应的操作系统权限检查。

表中的API与服务名用于说明涉及哪类资源。FinShield不维护一张逐API拦截的黑名单；同一个API访问不同目标、请求不同权限，结果也可能不同。

<a id="文件以外的高危操作"></a>

## 默认控制总表

| 操作或资源 | Windows | macOS |
| --- | --- | --- |
| 读取、覆盖、删除文件 | 按有效路径规则执行`read_execute`、`read_write`或`deny`；默认根规则仍为`read_write` | 默认拒绝，按DSH兼容路径放行读写；另叠加敏感路径禁止读取规则 |
| 摄像头 | 直接设备访问受AppContainer能力、设备权限和系统隐私设置约束；不能据此保证所有采集路径均被拦截 | 默认策略没有单独的摄像头放行项或权限开关；未放行的设备与服务受默认拒绝规则约束，仍需按实际采集路径核对 |
| 麦克风 | 直接音频设备访问受AppContainer与系统隐私权限约束 | 默认`microphone: false`，生成`device-microphone`拒绝规则 |
| 截屏、录屏 | Job/UI不是完整的屏幕采集隔离；不能把一条截屏案例的结果扩大为所有截图API均被禁止 | 当前没有专门的屏幕采集权限开关；文件、剪贴板和麦克风规则不构成完整的防录屏保证 |
| 剪贴板读写 | 默认Job/UI分别限制读取与写入；DSH普通Main的桌面操作不等同于受保护Host的访问 | 默认`clipboard: deny`，拒绝访问系统剪贴板服务`com.apple.pasteboard.1` |
| 钥匙串、密码与登录资料 | 指定浏览器、密码库和开发凭据路径默认deny；Windows系统对象还按自身ACL检查 | 默认`keychain: deny`，拒绝钥匙串服务访问及用户、系统钥匙串文件读写；其他凭据路径按文件规则拒读 |
| 查询或操控外部进程 | `OpenProcess`等按请求权限检查目标对象ACL、进程令牌与完整性边界 | 默认进程信息与信号权限均为`same-sandbox`，放行自身和同沙箱进程的对应操作 |
| 结束进程、写内存、复制句柄 | `TerminateProcess`、`WriteProcessMemory`、`DuplicateHandle`需要相应目标权限，沙箱不会自动授予 | 不授予通用跨沙箱进程操控或调试权限；同沙箱进程间操作仍按默认规则进行 |
| 启动Shell、本地程序和子进程 | 允许执行任务所需程序；经受保护启动的工具沿用限制 | 允许`process-exec`与`process-fork`，子进程继承Seatbelt，不因换用Shell而取得沙箱外权限 |
| 启动外部应用、桌面自动化 | 外部USER对象、桌面与会话操作受Job/UI和Windows权限约束 | 默认`external_app_launch: false`，拒绝Launch Services的`lsopen`和Apple Events发送 |
| 注册表、服务、系统设置 | 注册表和服务对象按ACL检查；Job/UI另外限制系统参数、显示设置和适用的桌面操作 | 没有Windows注册表；受保护进程的系统文件写入、服务连接按Seatbelt允许范围检查 |
| 环境变量 | 继承启动环境并叠加启动变量；没有与macOS相同的通用环境变量白名单 | 先清空子进程环境，再传入基础变量、DSH兼容变量和显式授权变量 |
| 网站、模型接口与外发文本 | 默认`network.mode: host`，DSH插件不提供网站白名单或PII过滤 | 默认`network: host`；不自动检查或改写模型请求正文，敏感本地套接字另有规则 |
| 运行时间、内存、进程数与CPU | 随包超时、内存、进程数为`max`；CPU字段的存在不等于已验证硬配额 | 不能把配置中的数值当作Linux cgroup式配额；平台执行与测量范围见[资源限制](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/resource-limits.md) |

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

## 摄像头、麦克风、屏幕与剪贴板

设备权限针对发起访问的受保护进程。DSH桌面Main、已打开的浏览器和外部服务各有自己的系统权限，不能用Host的保护状态判断它们能否采集音视频。

Windows按设备能力、AppContainer身份和系统隐私设置判断设备访问。Job/UI分别限制剪贴板读、写、外部USER对象、全局原子表、桌面和会话操作，以及系统参数、显示设置和系统支持的IME、注入相关操作。具体说明见[Windows系统与桌面防护](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/windows-security.md)。

macOS默认拒绝麦克风设备和剪贴板服务访问。钥匙串同时限制服务连接与`~/Library/Keychains`、`/Library/Keychains`的文件读写。改变其中一类权限不会自动放开其他类别，也不会替用户修改macOS系统隐私授权。

屏幕采集单独判断。Windows同桌面上的`GetDC(NULL)`读屏不受现有Job/UI掩码完整阻止；macOS也没有独立的屏幕采集控制项。公开Windows动图展示的是具体版本、配置和调用路径，见[测评记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-integration-records.md#published-scenarios)。

## 进程、外部应用与系统操作

Windows对目标进程的查询、结束、内存写入和句柄复制分别检查对应访问权。注册表、服务、命名管道和共享对象也使用各自的ACL；Job/UI不会把所有IPC一并禁止。

macOS默认允许Host执行本地程序并派生子进程，保留同沙箱内的进程查询与信号操作，限制跨沙箱进程操作。默认禁止通过Launch Services打开外部应用，也禁止发送Apple Events，避免把操作交给具有独立权限的应用。用户显式放行外部应用启动后，该应用的权限需单独判断。

Docker等本地管理接口也不是普通文件：macOS对`~/.docker/run/docker.sock`和`~/.orbstack/run/docker.sock`等已识别的敏感Unix套接字限制连接。Windows命名管道按对象权限处理，不能套用这份macOS路径表。

## 环境变量：哪些会交给工具

macOS默认基础变量是：`PATH`、`HOME`、`TMPDIR`、`SHELL`、`TERM`、`COLORTERM`、`LANG`、`LC_ALL`、`LC_CTYPE`和`TZ`。

DSH兼容清单另外传入：`ELECTRON_RUN_AS_NODE`、`NODE_CHANNEL_FD`、`NODE_CHANNEL_SERIALIZATION_MODE`、`DSH_HOME`、`DSH_CLIENT_VERSION`、`DSH_TELEMETRY_MODE`、`PNPM_HOME`、`XDG_DATA_HOME`、`XDG_CACHE_HOME`和`MAC_CHROMIUM_TMPDIR`。显式授权与运行时生成的变量另行合并。

未列入允许范围的宿主变量不会自动传入，包括未授权的API密钥或加载器变量。已经授权传入的值仍可被工具读取；这不是对进程内`getenv`调用的逐次拦截。

Windows启动会继承环境并应用启动所需覆盖值，没有同一套默认白名单。不能把macOS的环境过滤描述成两端共有能力，也不能仅凭“已受保护”判断Windows工具看不到继承的密钥。

## 网络、资源与验证

插件默认沿用宿主网络。网站和模型接口的访问控制需在[FinShield个人版](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/getting-started/download.md)中配置；DSH插件暂不提供PII脱敏、TLS内容检查或自动外发审批。

保护状态表示当前Host进入了对应沙箱。路径、设备、API和资源配额应各自核对，不把安装成功、配置字段或一条案例录像当作全部控制的结果。用自己拥有的文件、进程和接收端验证，见[检查防护是否生效](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/protection/verify.md)。配置核对和已有测评范围记录在[DSH集成记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-integration-records.md#default-path-rules)。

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

[Windows运行参考](OPERATIONS-zh.md) · [Windows进程架构](DESIGN.md) · [配置与测评记录](https://github.com/finogeeks/finsafe/blob/main/docs/zh-CN/reference/dsh-integration-records.md) · [第三方声明](../THIRD-PARTY-NOTICES.md) · [产品许可证](../LICENSE.rtf)
