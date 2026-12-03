# FinShield 在 Windows 上的防护

[English](../../en/overview/windows.md) · [文档目录](../README.md)

先确认你使用的 Agent 和启动方式。Windows 插件、FinShield 桌面入口和个人 CLI 集成不一定使用同一份配置。[防护对照表](../protection/README.md#按平台查看防护范围)列出默认值和限制；[兼容矩阵](../agents/compatibility.md)说明受支持的形态和记录中的版本。

## 选择 Windows 接入方式

| 入口 | 适用范围 |
| --- | --- |
| DSH／OpenCode Desktop 插件 | 本页记录的 0.11.85 随包默认值覆盖执行 Host 和受控工具路径。桌面 Main 与独立服务不在此范围内，安装见 [Agent 指南](../agents/README.md)。 |
| 其他桌面集成 | WorkBuddy、Hermes 使用各自文档中的启动入口。核对兼容矩阵中的 Agent 版本和验证范围，不推定它们沿用插件默认值。 |
| 个人 CLI | Codex CLI、Claude Code CLI 有特定 Windows 启动方式和测评记录。这不代表它们的桌面或 IDE 形态同样受支持。 |
| 托管／SaaS 部署 | 通过[企业方案](../enterprise/README.md)确认交付界面、策略管理和记录范围。个人设置不能说明租户隔离或托管默认值。 |

## 插件默认保护什么

DSH 和 OpenCode 的文件权限从可写基线开始，再明确禁止或限制部分目录。工作区外的文件并非全部禁止。自定义凭据位置需要单独设规则，允许写入的文件仍可能被覆盖或删除。重要资料应保留备份。[默认防护指南](../protection/defaults.md)列出了路径和兼容性例外。

两种插件默认使用宿主网络，不启用 FinShield 目标过滤、HTTPS 内容检查或 PII 脱敏。这些功能需要相应产品入口、配置，以及对实际请求路径的验证，见[网络访问与 PII](../protection/network-pii.md)。

AppContainer 与生效的 Job/UI 设置共同约束系统和桌面操作，但不能阻止所有截屏方法。依赖桌面防护前，先读 [Windows 安全指南](../protection/windows-security.md)。随包时限、内存和进程数字段使用 `max`，适用范围见[资源设置](../protection/configuration.md#资源字段)。

## 运行记录与停止操作

“已受保护”说明执行边界，不代表已经记录对话或每次工具操作。[Inspector](../architecture/inspector.md)说明受支持的请求记录及其条件。依赖记录前，需要核对入口、启用的数据来源和保留设置。企业留存和管理功能以约定交付范围为准。

使用相应集成提供的停止、禁用和卸载操作。停止执行不会恢复已改动文件，也不会撤销第三方凭据，见[安装与清理](../getting-started/install.md)。

## 怎样检查效果

使用可丢弃的数据完成[允许与拒绝访问检查](../getting-started/install.md#验证授权范围)，记录产品及 Agent 版本、有效设置和实际结果。随包配置说明默认值；带日期的测试只说明指定环境中的行为。[证据链接](../agents/compatibility.md#证据与更新)保留了这些范围。

[Windows 图解介绍](windows.html)提供更多机制和部署背景。默认值与实际操作请使用上面的对应入口指南。
