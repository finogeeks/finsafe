# 在 Windows 上选择 FinShield 接入与防护

<a id="finshield-在-windows-上的防护"></a>

<span id="智安盾windows产品提要"></span>

[English](../../en/overview/windows.md) · [产品概览](README.md)

Windows 上的 FinShield 通过 AppContainer 和相关系统访问规则约束执行进程。选择入口时，先区分桌面界面和实际运行命令、工具的进程，再检查该入口的文件、桌面和网络配置。

<a id="选择-windows-接入方式"></a>

## 先选择应用入口

| 使用方式 | 入口与范围 |
| --- | --- |
| DSH、OpenCode Desktop | 已发布的 Windows x64 插件；执行 Host 受保护，桌面 Main 保持普通进程 |
| WorkBuddy、Hermes Desktop | FinShield 桌面入口；Hermes 使用原生配置连接受保护 Host，界面本身不在隔离内 |
| Codex CLI、Claude Code CLI | 各自的 CLI 指南；Codex TUI 连接受保护的 app-server，Claude CLI 通过 self-confine 启动 |
| Kilo CLI | 本地交互 TUI 的测试版插件；会话恢复与退出验收尚未完成 |
| 自己的命令或应用 | 使用已准备配置的 CLI，或需要版本匹配与应用适配的 SDK 接入 |
| 托管／SaaS 部署 | 通过[企业方案](../enterprise/README.md)确认交付界面、策略管理和记录范围；个人设置不能说明租户隔离或托管默认值。 |

具体版本和交付状态见[兼容矩阵](../agents/compatibility.md)，安装从[Windows 指南](../getting-started/install.md#windows)开始。普通终端、更新器和已有的外部服务不会因为执行 Host 受保护而自动进入同一范围。

本页 DSH／OpenCode 默认值指 2026-12-03 核对的 0.11.85 随包配置，其他入口需检查各自的有效配置。详见[平台记录对照](../protection/README.md#按平台查看防护范围)、[资源限制](../protection/resource-limits.md)和[证据链接](../agents/compatibility.md#证据与更新)。

<a id="插件默认保护什么"></a>

## 文件、桌面和资源分别怎样控制 {#安全保障}

| 控制对象 | 实际作用 | 使用时的关键条件 |
| --- | --- | --- |
| 文件和目录 | 按有效路径规则允许读取、读写或拒绝访问 | DSH／OpenCode 插件采用广泛读写基线，并拒绝部分敏感路径；不能理解为工作区外全部拒绝 |
| 窗口与剪贴板 | Job/UI 限制约束相应桌面交互 | 读剪贴板与写剪贴板是不同限制；允许某组操作不改变其他文件或系统权限 |
| 进程、注册表及系统对象 | AppContainer 身份、对象 ACL 和适用的系统规则限制访问 | 具体结果取决于目标对象与请求的权限；Job/UI 不等于拦截所有底层 API |
| 运行时限、内存、进程数、CPU | 配置字段用于指定资源要求 | 公开插件的前三项为 `max`；CPU 字段存在不能证明限制已执行，有限配额需按版本和执行模式验证 |

可写文件仍可能被覆盖或删除，FinShield 不替代备份。屏幕读取也不能只凭 AppContainer 或 Job/UI 状态判断：同桌面的 `GetDC(NULL)` 屏幕读取不由现有 Job/UI 掩码阻止。各类操作和例外见[Windows 系统与桌面防护](../protection/windows-security.md)；默认规则及资源证据见[默认防护](../protection/defaults.md)和[配置说明](../protection/configuration.md)。

## 网络检查与记录需要单独配置 {#数据价值}

DSH／OpenCode 插件默认使用 `network.mode: host`，没有目标白名单、HTTPS 内容检查或 PII 脱敏。文件只读仍允许读取内容；若网络允许，读取的文本仍可能被发送给模型。

在支持的内容检查配置中，请求需要经过配置的代理与内容检查路径，且内容能被解析；HTTPS 请求还需要相应的 TLS 检查与证书信任。命中 PII 后，`warning` 允许发送，`block` 阻止发送，`approval_required` 等待审批。外部检测器可在允许改写时返回脱敏文本；原文留存由另一项配置控制。具体接入及失败处理见[网络访问与 PII](../protection/network-pii.md)。

内容记录与系统拒绝日志的覆盖范围不同。Windows 文件拒绝日志只覆盖已接入事件及可归因进程，不能据此承诺每次 Job/UI、注册表或其他拒绝操作都有日志。验收时同时保留操作结果与可用记录，不能把“没有日志”解释为“没有发生尝试”。

<a id="怎样检查效果"></a>

## 用实际操作确认安装结果 {#企业收益}

完成安装和授权后，先确认实际执行 Host 或 CLI 进程受保护，再用自有样本测试允许目录、只读目录和拒绝目录。需要剪贴板或网络限制时，单独测试这些操作。步骤见[防护验证](../protection/verify.md)；自己的命令可参考[应用接入指南](../development/integration-guide.md)。

## 运行记录与停止操作

“已受保护”说明执行边界，不代表已经记录对话或每次工具操作。[Inspector](../architecture/inspector.md)说明受支持的请求记录及其条件。依赖记录前，需要核对入口、启用的数据来源和保留设置。企业留存和管理功能以约定交付范围为准。

使用相应集成提供的停止、禁用和卸载操作。停止执行不会恢复已改动文件，也不会撤销第三方凭据，见[安装与清理](../getting-started/install.md)。


## 进一步了解

- [Windows 图解介绍](windows.html)：平台组件及关系图。
- [网络检查图解](windows.html#data)：检查路径；具体默认值与启用步骤以上述指南为准。
- [企业方案](../enterprise/README.md)：确认组织环境、试点及交付范围。
