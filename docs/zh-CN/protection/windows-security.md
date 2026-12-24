---
pageType: capability
---

<a id="windows系统与桌面防护"></a>

# Agent 桌面权限：Windows 系统与界面限制

[English](../../en/protection/windows-security.md)

FinShield 用 Windows 权限检查和 Job/UI 规则约束受支持的 Agent 进程，包括 Python、Node.js、EXE 直接调用系统 API。文件、剪贴板和窗口权限分别控制；同桌面的部分读屏方式仍可能成功。

适用于Windows AppContainer执行路径。效果取决于FinSAFE版本、Windows版本、接入方式和实际启动配置。这里的选项和默认值是CLI的，不是DSH、OpenCode插件页面上的设置，也不是每个插件的实际值。桌面Main、普通更新器和别的宿主进程在不在保护里，见[插件默认防护](defaults.md#保护哪些进程)

## 权限在哪里把关

```mermaid
flowchart LR
    A[受保护的 Agent 或工具进程] --> B[调用 Windows API]
    B --> C[Windows 检查令牌、对象权限及有效限制]
    C --> D[返回允许结果或访问错误]
```

AppContainer令牌、Capability SID、对象ACL、完整性级别和Job限制，一起决定这次操作能不能做。换脚本语言，或直接调Win32、Native API，权限不会变多。FinShield没有按每个API拦截和记录的清单

文件规则、Job/UI限制、网络控制和PII检查各管各的。允许读一个文件，不会顺带允许别的进程操作。文件访问受限，也拦不住已经读到的文字从网络发出去

## Job/UI限制管什么

Job把受控进程放进一个任务，能带资源、生命周期和UI限制。Job/UI管的是桌面交互，不是CPU或内存配额的另一个名字

| 限制 | 管什么 | 不管什么 |
| --- | --- | --- |
| 剪贴板读取和写入 | 把剪贴板内容读进进程，和把内容写到剪贴板，两边分开管 | 放开一边，另一边仍受限。没有“只有真人点击才放行”这种规则 |
| 外部USER对象 | 使用Job以外进程的USER句柄，以及相关的窗口交互和钩子 | 只管USER句柄。文件、管道、进程句柄各看各的权限 |
| 全局原子表 | 通过系统全局原子表共享信息 | 别的进程间通信不受这一项影响 |
| 桌面和会话控制 | 创建桌面、切换桌面、注销、退出会话 | 进程一开始放在哪个桌面，是另一个选项 |
| 系统参数和显示设置 | 修改对应的系统参数和显示设置 | 别的注册表写入和系统设置接口不归这一项 |
| IME和注入 | 在支持的Windows版本上，加上对应的Job/UI限制 | 读输入、模拟输入和注入还有别的做法，这一项拦不全。按具体操作和Windows版本核对 |
| 资源和生命周期 | 适用的进程数、内存、运行时限、任务结束行为 | 和UI限制分开核对。公开插件里几项资源字段是`max`，没有设有限配额 |

Microsoft的[Job/UI说明](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_basic_ui_restrictions)写了基础限制位。实际生效的限制，还要看启动选项和这台Windows支不支持。只看进程在不在某个Job里，看不出哪些限制在生效

## 用CLI设置UI权限 {#cli-如何表达-ui-权限}

带这些选项的Windows版`finsafe run`和`self-confine`用分组来设，不填原始位掩码。先看已安装的`finsafe help`。子命令`--help`随版本变化。已安装的Windows 0.11.84上，`run --help`返回`unknown flag: --help`。这些是启动参数，不是插件Candidate YAML里的字段

| 选项 | 取值 | 省略时的CLI行为 |
| --- | --- | --- |
| `--windows-ui-clipboard` | `none`、`read`、`write`、`all` | `none`：限制读与写 |
| `--windows-ui-isolation` | `container`、`handles`、`atoms`、`desktop` | `container`：限制外部USER对象及全局原子表共享 |
| `--windows-ui-desktop-control` | `deny`、`allow` | `deny` |
| `--windows-ui-system-settings` | `none`、`parameters`、`display`、`all` | `none`：限制相应参数与显示设置修改 |
| `--windows-ui-ime` | `deny`、`allow` | `deny`，结合Windows版本支持 |
| `--windows-ui-injection` | `deny`、`allow` | `deny`，结合Windows版本支持 |
| `--windows-desktop` | `isolated`、`inherit` | `isolated`：初始放置到私有桌面 |

`clipboard=read`只去掉读限制，写仍受限。`write`只去掉写限制，读仍受限。`isolation=desktop`选的是UI对象怎么共享，不是`--windows-desktop inherit`

放行一组，只去掉这一组Job/UI限制。别的组、AppContainer、UIPI和对象ACL还在

GUI接入为了显示窗口、复制粘贴或兼容应用，可以用不同的启动参数，要看那个接入的实际配置。CLI默认限制剪贴板，不说明每个桌面插件都禁用了剪贴板

## 直接调用系统API时

下表按常见操作列出由谁决定。API名字只用来说明访问的是哪种资源，FinShield没有按API名字一个一个设的开关

| 操作和API | 谁来决定 | 不管什么 |
| --- | --- | --- |
| 打开、读取、写入文件：`CreateFileW`等 | 生效的路径权限、文件和目录ACL、AppContainer访问检查、适用的完整性约束 | 工作区外的文件不是默认全部拒绝。这里也不做备份和撤销 |
| 读取和修改注册表：`RegOpenKeyExW`、`RegSetValueExW` | 注册表ACL和进程令牌。每个键、每种访问权分开判定 | 没有公开的任意注册表规则编辑器。注册表不是全部读不了、写不了 |
| 结束进程、写进程内存、复制句柄：`OpenProcess`、`TerminateProcess`、`WriteProcessMemory`、`DuplicateHandle` | 目标对象的安全描述符、请求的进程访问权、令牌、完整性边界 | 目标进程还活着，不说明某个API返回了拒绝。自己的子进程和其他用户的进程，条件不一样 |
| 窗口消息、钩子和桌面操作 | Job/UI、UIPI、目标桌面和窗口的有效访问规则 | 读桌面、读输入的做法很多，这一项拦不全 |
| 摄像头、麦克风和其他设备 | 设备访问、Capability、系统隐私设置、适用的代理路径 | 整台电脑的设备不会因此关掉。第三方代理和宿主进程要另外检查 |
| 命名管道、共享内存、事件和COM | 对象ACL、命名空间、AppContainer身份、能力、服务自己的授权 | Job的USER句柄限制不会禁掉全部进程间通信。合法的通信仍然可以进行 |
| Socket、HTTP和模型请求 | 实际网络模式和适用的系统网络策略。内容检查要另外覆盖真实请求 | 默认`network.mode: host`没有目标白名单，也不自动拦PII |

系统机制见Microsoft的[AppContainer隔离说明](https://learn.microsoft.com/en-us/windows/win32/secauthz/appcontainer-isolation)。进程终止、改内存、复制句柄、注册表的公开测评和版本范围，见[产品机制与测评资料（历史）](https://github.com/finogeeks/finsafe/blob/f7f9c4194cf0188d8b9e9990551a04f124a62ee1/docs/zh-CN/reference/whitepaper.md)

## 自己检查

| 查什么 | 记下什么 |
| --- | --- |
| 当前进程 | FinSAFE、测试程序、Windows版本。接入测试再记Agent、受保护入口、执行进程和子进程范围 |
| Job/UI | 当前有效限制。剪贴板读写分开测。宿主测试窗口和受保护进程的交互分开测 |
| 文件和注册表 | 自己的目录和键，允许、拒绝各做一次。记下读到的内容、最终修改、原始错误 |
| 跨进程访问 | 自己建一个用完就丢掉的目标进程。记下请求权限、API返回值、错误码，再看进程还在不在、内存变了没有 |
| 网络和PII | 合成文本、自己的接收端、真实发出的载荷、命中后的处理 |

只用你自己的、能恢复的测试对象。不要用真实业务进程、凭据或客户资料来测。Agent口头拒绝、程序没启动、缺依赖、没有日志，都说明不了系统拦住了这次操作。完整检查见[安装与验证](verify.md#验证授权范围)

> **限制**
>
> - 只靠AppContainer或Job/UI，做不到完整防截屏。同一桌面上用`GetDC(NULL)`读屏幕，现有的Job/UI掩码拦不住。测过一条截图路径，不说明别的图形、录屏和代理路径也拦住了
> - 进程一开始放在私有桌面，还不是完整的桌面隔离。还要核对桌面访问权限、相关线程和子进程。`inherit`会改变桌面的共享范围
> - 没有完整的逐API拒绝审计。Windows文件拒绝日志只包括已接入的事件和能归因的进程，Job/UI、注册表和其他拒绝可以没有日志。没有日志，既不说明操作被允许，也不说明没人试过
> - 每项兼容放行只改自己的边界。放开剪贴板或UI对象共享只动这一条，沿用宿主网络也不会关掉文件防护。一个“已受保护”的状态说不全所有能力
> - 一个Agent、一个Windows版本或一条API路径的结果，只对那一种情况成立。别的接入和版本要各自检查
