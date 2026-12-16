---
pageType: reference
---

# DSH防护参考：文件、设备与高危操作

适用于Windows和macOS上的FinShield DSH插件默认策略。

[English](../../en/reference/dsh-protection.md)

这页按资源和操作列出默认防护。先在**插件→已安装→FinShield**确认当前会话已受保护，再对照相应平台的规则。自定义策略或显式兼容放行会改变结果。

## 保护哪些进程

两端都保护执行Agent与工具的Host及经受保护入口启动的子进程。DSH桌面Main保留普通权限，以显示窗口和处理桌面交互。已经运行的外部应用、独立MCP服务和远端API使用各自的权限。

Windows通过AppContainer进程令牌、对象ACL和Job/UI规则执行限制。macOS通过Seatbelt约束Host，子进程继承规则。用Python、Node.js、Shell或原生扩展调用系统API，都要经过对应的操作系统权限检查。

表中的API与服务名用于说明涉及哪类资源。FinShield不维护一张逐API拦截的黑名单；同一个API访问不同目标、请求不同权限，结果也可能不同。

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
| 运行时间、内存、进程数与CPU | 随包超时、内存、进程数为`max`；CPU字段的存在不等于已验证硬配额 | 不能把配置中的数值当作Linux cgroup式配额；平台执行与测量范围见[资源限制](../protection/resource-limits.md) |

## 文件：具体保护哪些路径

[DSH使用文档](https://finshield.finogeeks.club/zh-CN/agents/dsh.html#windows-files)完整列出Windows的七条只读规则、41条deny规则和显式可写目录。[macOS路径表](https://finshield.finogeeks.club/zh-CN/agents/dsh.html#macos-files)列出Homebrew、应用与运行时、工作区、缓存、浏览器和凭据目录。

- **Windows只读示例**：`%APPDATA%\Microsoft`、`%LOCALAPPDATA%\Microsoft`、`%ProgramData%\Microsoft`及FinShield安装与配置目录。更具体的Teams、Edge、Outlook deny子目录仍拒绝访问。
- **Windows deny示例**：`%USERPROFILE%\.ssh`、`.aws`、`.gnupg`、`.kube`，以及Chrome、Firefox、密码库、通讯软件与邮件资料目录。完整表给出每个根目录和子路径。
- **macOS凭据保护**：`~/.ssh`、`~/.aws`、`~/.gnupg`、`~/.kube`、`~/.config/gcloud`、`~/.config/gh`、`~/.docker/config.json`和`~/.netrc`默认禁止读取。
- **macOS环境文件**：每个已存在的可写目录根部的`.env`、`.env.local`和`.env.production`默认禁止读取。这不是对任意深度同名文件的递归匹配。

只读文件仍可被读取；可写文件仍可被覆盖或删除。给任务开放读权限后，读取到的内容也可能进入模型请求。沙箱文件权限不会撤回已经读取的文本。

## 摄像头、麦克风、屏幕与剪贴板

设备权限针对发起访问的受保护进程。DSH桌面Main、已打开的浏览器和外部服务各有自己的系统权限，不能用Host的保护状态判断它们能否采集音视频。

Windows按设备能力、AppContainer身份和系统隐私设置判断设备访问。Job/UI分别限制剪贴板读、写、外部USER对象、全局原子表、桌面和会话操作，以及系统参数、显示设置和系统支持的IME、注入相关操作。具体说明见[Windows系统与桌面防护](../protection/windows-security.md)。

macOS默认拒绝麦克风设备和剪贴板服务访问。钥匙串同时限制服务连接与`~/Library/Keychains`、`/Library/Keychains`的文件读写。改变其中一类权限不会自动放开其他类别，也不会替用户修改macOS系统隐私授权。

屏幕采集单独判断。Windows同桌面上的`GetDC(NULL)`读屏不受现有Job/UI掩码完整阻止；macOS也没有独立的屏幕采集控制项。公开Windows动图展示的是具体版本、配置和调用路径，见[测评记录](dsh-integration-records.md#published-scenarios)。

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

插件默认沿用宿主网络。网站和模型接口的访问控制需在[FinShield个人版](../getting-started/download.md)中配置；DSH插件暂不提供PII脱敏、TLS内容检查或自动外发审批。

保护状态表示当前Host进入了对应沙箱。路径、设备、API和资源配额应各自核对，不把安装成功、配置字段或一条案例录像当作全部控制的结果。用自己拥有的文件、进程和接收端验证，见[检查防护是否生效](../protection/verify.md)。配置核对和已有测评范围记录在[DSH集成记录](dsh-integration-records.md#default-path-rules)。
