---
pageType: capability
---

<a id="插件默认防护"></a>

# Agent 插件默认权限：DSH 与 OpenCode Windows 插件

[English](../../en/protection/defaults.md)

FinShield 的 DeepSeek Harness（DSH）和 OpenCode Windows 插件按路径规则保护列出的目录。文件基线仍允许较广的写入，宿主网络默认不启用目标过滤或 PII 检查。其他 Agent、macOS 和 Linux 的默认值不同，见[兼容范围](../agents/compatibility.md)和[各平台的记录](README.md#按平台查看防护范围)。

## 一眼看懂

| 项 | 默认值 | 意思 |
| --- | --- | --- |
| 文件基线`filesystem_coverage.root` | `read_write` | 工作区外面的路径，不是一律不能碰。还要看下面列出的目录规则，以及Windows自己的权限 |
| 敏感目录 | `deny`、`read_only` | 这些路径上的读取、修改或删除受限制 |
| 网络`network.mode` | `host` | 上网和平时一样。FinShield代理、目标访问限制、模型内容检查都没开 |
| `timeout_ms`、`memory_max`、`pids_max` | `max` | 不限运行时间、内存和进程数。Windows自己的权限和限制还在 |
| 回收站`$Recycle.Bin` | `access: host` | 沿用Windows自己的回收站行为，不是“禁止访问回收站” |

这些默认值不是要你把已经更严的配置放宽。资源字段的含义和入口限制见[配置项作用与生效](configuration.md)

## 保护的是哪个进程 {#保护哪些进程}

DSH和OpenCode插件保护Agent的执行Host，以及跟它配套的受控执行路径。桌面Main、普通更新器、电脑上的其他应用，不会跟着一起进这个沙箱

## 默认碰不到的目录 {#默认拒绝访问的资料目录}

下面这些目录，受保护的Agent默认读不到也改不了。DSH和OpenCode两份配置用的是同一组规则

表里的环境变量，指当前Windows用户或系统的位置。规则管这个目录和它下面的所有内容。资料不在默认位置的，要另外核对

| 类别 | 列出的目录或应用资料 |
| --- | --- |
| 开发与云凭据 | `%USERPROFILE%`下的`.ssh`、`.aws`、`.gnupg`、`.kube`。`%APPDATA%`下的`gcloud`、`GitHub CLI` |
| 浏览器资料 | 列出的Chrome、Edge、Firefox、Brave、Opera、Vivaldi、QQ浏览器、搜狗浏览器、360浏览器的用户资料目录 |
| 密码管理器 | Bitwarden桌面、CLI，以及列出的Microsoft Store安装资料位置 |
| 通讯与协作资料 | 列出的QQ、QQNT、微信3、微信4、企业微信、钉钉、飞书、Lark、Teams、Slack、Signal的本地资料目录，以及部分Store安装位置 |
| 邮件资料 | Outlook本地资料、默认Outlook归档目录、Thunderbird Profiles |
| 默认文档目录里的通讯文件 | `Documents`下的`Tencent Files`、`WeChat Files`、`WXWork`、`WXWork Files`、`xwechat_files` |

举两个例子。私钥另存在`D:\MyKeys`，就不在`%USERPROFILE%\.ssh`这条规则里。浏览器资料目录的规则，也不是文件名里有`cookie`就拒绝

## 只读和可写的目录

| 目录 | 默认 |
| --- | --- |
| FinSAFE安装目录、配置目录、部分运行资料目录 | 只读，让受保护的执行进程更难改保护组件或配置 |
| `%APPDATA%\Microsoft`、`%LOCALAPPDATA%\Microsoft`、`%ProgramData%\Microsoft` | 只读。里面更具体的拒绝目录，按那些规则算 |
| DSH运行数据、默认工作区、Node临时目录 | 能写，用来维持DSH正常工作 |
| OpenCode缓存、配置、数据、状态、安装目录、默认工作区 | 能写，用来维持OpenCode正常工作 |
| DSH插件安装根目录、OpenCode选定原生版本的稳定父目录 | 只读 |

兼容路径按实际安装和当前用户解析。一台电脑上的绝对路径，不是所有安装的固定位置

## 默认不防的

下面这些事，默认配置下仍然做得成

- 在允许写的位置新建、覆盖、移动或删除文件。只读和拒绝规则只管它们列出的路径。删了、改了的文件，沙箱不负责恢复
- 读没有落入拒绝规则、并且Windows权限允许读的资料。两份默认配置都没有通用的`.env`文件名拒绝
- 经宿主网络访问模型、网站或其他服务。默认不按“危险网站”“网盘”“社交网站”这样的类别拦截
- 把允许读到的内容，或你手打的敏感文字，发给模型。管文件和管外发是两层能力
- 你自己，或其他普通应用，在受保护执行进程外面做的事。插件接上了，不等于整台电脑都按同样的规则管

重要的数据要同时看读写范围、网络目标和内容检查。见[网络访问、外泄与PII](network-pii.md)

## 要另外打开的 {#enable-separately}

| 需求 | 怎么做 |
| --- | --- |
| 只允许改项目 | 用[任务权限](file-access.md#task-permissions)和能配置这项的入口。只给工作区权限，宽的写入基线还在 |
| 限制目标，或检查发出去的文字 | 分别配置支持的网络和检查路径、TLS信任、检测器和动作，再[核对实际收到的内容](network-pii.md#怎样确认没有外发原文)。`host`模式不打开这些能力 |
| 有限的运行时间或资源额度 | 选支持的有限[资源字段](resource-limits.md)，按平台看效果。`max`不是费用限额 |
| 留下操作记录或对话记录 | 用已经交付的[记录接口](records.md)和留存策略。受保护状态不打开完整审计，也不留下对话 |

能读的文件、环境变量、已经登录的会话、允许的远端动作，各有各的范围。默认路径规则不会清掉从别的渠道给进来的凭据

用这个入口支持的流程来开，不要猜一个设置开关

## 配置出处

这页的内容来自公开仓库里的配置。已保存的设置、有效策略、授权、正在运行的进程是四件事，见[配置项作用与生效](configuration.md)

路径拒绝、外发内容的决定、远端服务的授权，发生在不同边界。见[执行边界](../architecture/README.md#execution-boundaries)和[数据、凭据与记录](../architecture/README.md#data-flows)

- [DSH随包Candidate YAML](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/policy/candidate.yaml)
- [OpenCode随包Candidate YAML](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/policy/candidate.yaml)
- [DSH运行说明](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS-zh.md)
- [OpenCode插件说明](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md)

这些YAML用来说明公开默认值，不是用来替换正在用的配置

升级后记下版本，用自己的测试文件再查一次。见[验证你的防护是否生效](verify.md)和[任务权限与文件访问](file-access.md)。别的Agent、个人版和企业配置，要各自核对

> **限制**
>
> - 这页写的是随包配置，不是你这台电脑上的有效配置和授权
> - 已安装、已授权、“需要重新打开”、“这个进程受保护”是四种状态。装好并重新打开后，看实际的保护状态，再做[允许和拒绝检查](verify.md#验证授权范围)。桌面窗口开着，和执行进程受保护，是两回事
