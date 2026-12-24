---
pageType: capability
---

<a id="在-windows-上选择-finshield-接入与防护"></a>
<a id="finshield-在-windows-上的防护"></a>
<span id="智安盾windows产品提要"></span>

<a id="windows接入与防护"></a>

# Windows Agent 沙箱：FinShield 接入与防护

[English](../../en/overview/windows.md)

FinShield 在 Windows 上用 AppContainer 约束受支持的 Agent 执行进程。按 Agent 形态选择实际工作的 Host 或 CLI 入口，再核对有效的文件、桌面和网络权限。范围外的应用和服务仍按各自的权限运行。

下面的插件默认值来自DSH和OpenCode Windows x64的0.11.85随包配置

<a id="先选择应用入口"></a>
<a id="选择-windows-接入方式"></a>

## 哪个进程受保护

| 你使用的入口 | 命令在哪里执行 |
| --- | --- |
| DSH、OpenCode Desktop | Windows x64插件保护执行任务的Host。桌面窗口由普通Main进程运行 |
| WorkBuddy、Hermes Desktop | 从FinShield桌面入口启动。Hermes通过原生配置连接受保护Host，界面留在沙箱外 |
| Codex CLI、Claude Code CLI | Codex TUI连接受保护的app-server。Claude CLI通过`self-confine`启动 |
| Kilo CLI | 插件接入本地交互 TUI，准备原生组件并切换到受保护终端；见 [Kilo 指南](../agents/kilo.md) |
| 自己的命令或应用 | 用准备好配置的CLI启动命令。通过SDK接入应用时，先匹配版本，再适配应用 |
| 托管或SaaS | 向交付方确认谁管理策略、在哪个界面操作、记录哪些数据。个人设置不能用来判断租户隔离和托管默认值，见[企业方案](../enterprise/README.md) |

保护Host不会把普通终端、更新器或已经运行的外部服务一起放进沙箱。按[兼容矩阵](../agents/compatibility.md)找到对应版本和入口，再按[Windows安装指南](../getting-started/install.md#windows)准备环境

<a id="插件默认保护什么"></a>

## 文件、桌面和资源 {#安全保障}

| 要限制的操作 | Windows依据什么决定结果 |
| --- | --- |
| 读写或删除文件 | 有效路径规则指定只读、读写或拒绝。DSH和OpenCode默认允许广泛读写，再拒绝部分敏感路径。工作区外仍有目录能写入，重要文件需要备份 |
| 读取剪贴板、写入剪贴板或操作窗口 | Job UI按组限制桌面交互。允许读取剪贴板不会同时放开写入，也不会改变文件权限 |
| 访问进程、注册表或系统对象 | Windows根据AppContainer身份、目标对象的访问控制列表（ACL）和请求的权限决定。Job UI只管指定的交互 |
| 限制任务时长、内存、进程数或CPU | 两个插件的前三项默认为`max`。需要有限配额时，在所用版本和执行模式中检查实际负载，尤其是CPU。配置里有CPU字段还不足以判断是否限速 |

例如，同一桌面上的`GetDC(NULL)`屏幕读取不受现有Job UI掩码阻止。更多操作见[系统与桌面防护](../protection/windows-security.md)。各入口的默认规则、配置和配额见[默认防护](../protection/defaults.md)、[配置说明](../protection/configuration.md)和[资源限制](../protection/resource-limits.md)

## 文件中的文本能否发给模型 {#数据价值}

两个插件默认使用`network.mode: host`，没有目标白名单、HTTPS内容检查或PII脱敏。只读规则允许Agent读取文件；网络允许时，文件里的文本仍可能发给模型

启用内容检查需要受支持的入口。请求要经过配置的代理，正文格式要能解析，HTTPS还需要TLS检查和证书信任。发现敏感文本后，`warning`允许发送，`block`阻止发送，`approval_required`等待本次审批。外部检测器在允许改写时能返回脱敏文本，原文留存另有设置。见[网络访问与PII](../protection/network-pii.md)

<a id="怎样检查效果"></a>

## 用文件和接收端核对结果 {#企业收益}

安装和授权完成后，确认实际执行命令的Host或CLI进程已受保护。用自己的测试文件分别尝试在允许目录写入、在只读目录读取和写入、在拒绝目录访问。需要剪贴板或网络限制时，再分别检查读写和目标连接。见[防护验证](../protection/verify.md)和[应用接入指南](../development/integration-guide.md)

<a id="运行记录与停止操作"></a>

## 在哪里看记录，怎样停止任务

要追查一段文本是否被记录，核对入口、启用的数据来源和留存设置。[Inspector](../architecture/inspector.md)只处理接入它的请求。企业环境还要确认约定的管理和留存范围

按对应集成的步骤停止、禁用或卸载。停止任务后，改动过的文件仍需从备份恢复，第三方凭据需要单独撤销。见[安装与清理](../getting-started/install.md)

> **限制**
>
> Windows文件拒绝日志只收录已接入的事件，并且要能识别发起操作的进程。查不到某次Job UI或注册表拒绝时，保留操作的返回结果。各版本的配置与实测范围见[平台记录](../reference/platform-records.md)和[证据索引](../agents/compatibility.md#证据与更新)

## 进一步了解

[Windows图解](windows.html)展示这些进程和系统组件。[网络路径图](windows.html#data)标出请求在哪里进入检查
