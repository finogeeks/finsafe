---
pageType: capability
---

# Agent 安全接入：FinShield 开发指南

<a id="集成概览"></a>

[English](../../en/development/README.md)

接入FinShield时，先区分四种任务：使用已有Agent插件、通过CLI启动自有命令、适配桌面宿主，或扩展请求文本的PII检测。按Agent形态、操作系统和版本选择入口，再分别核对进程是否受保护、请求是否经过检查。

| 我想做的事 | 打开这一页 |
| --- | --- |
| 给已有Agent加保护，用CLI包住自己的命令，或做桌面宿主接入 | [接入方式与CLI示例](integration-guide.md) |
| 在Windows上用已有授权配置跑CLI模板，并检查文件权限 | [Windows CLI接入示例](integration-cli-example.md) |
| 把文档、环境和任务交给AI编程助手，核对生成的步骤，并记下实际结果 | [使用AI完成集成](ai-integration.md) |
| 区分正式、实验性和内部选项，并核对默认值、覆盖关系和生效方式 | [CLI与配置参考](../reference/cli-configuration.md) |
| 核对Agent形态、操作系统和版本范围 | [兼容范围](../agents/compatibility.md) |
| 扩展敏感信息检测和脱敏 | [开发包](https://finshield.finogeeks.club/zh-CN/development/pii.html)、[插件协议](https://finshield.finogeeks.club/zh-CN/development/pii-protocol.html)、[产品接入](https://finshield.finogeeks.club/zh-CN/development/pii-integration.html)、[调试指南](https://finshield.finogeeks.club/zh-CN/development/pii-debugging.html)、[脱敏示例](https://finshield.finogeeks.club/zh-CN/development/pii-redactor.html) |
| 谈团队部署、企业管理或专项接入 | 查看[企业方案](../enterprise/README.md)，并联系Finogeeks确认交付范围 |

## 安全边界

- 网络访问在哪里受到限制，见[Windows网络隔离与WFP](../architecture/windows-network.md)
- 桌面交互为什么受到限制，见[Windows桌面交互与Job UI](../architecture/windows-job-ui.md)
- 请求怎样经过检查和脱敏，见[Inspector网络与内容检查](../architecture/inspector.md)
- 当前插件默认启用了什么，见[插件默认防护](../protection/defaults.md)和[修改设置并生效](../protection/configuration.md)
- 安装完成、权限准备完成、进程实际受保护、内容检查生效，这四件事要分开核对
- 源码里有某个组件或选项，它不一定是你的产品版本支持的接入接口，要看这个版本列出的支持范围

## 扩展PII

[Windows PII开发包](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README-zh.md)统一维护SDK、协议、示例和本地调试工具。开发步骤见它的[调试指南](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/debugging-zh.md)

PII检测和脱敏插件扩展的是内容处理，和Agent接入插件不是同一件事。使用时让开发包版本和产品版本对上，并核对真实请求有没有走到检查。插件商用要事先取得书面许可，见[开发包许可](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/LICENSE)
