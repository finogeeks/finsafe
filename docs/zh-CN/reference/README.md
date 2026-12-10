# 参考资料与支持

[English](../../en/reference/README.md) · [Documentation](../README.md)

[常见问题](faq.md)逐一回答 AI safety、Agent safety、沙箱与 FinShield 的 32 个问题，涵盖任务授权、执行边界、测评证据、产品差异及适用条件。

[文档与文章清单](collection.md)将完整 50 项合集任务对应到规范页面、公开原始来源、证据限制及更新条件。用[博客阅读路径](../blog/README.md#reading-paths)从问题进入操作指引与带日期记录。

CLI 参数以所安装版本的 `finsafe help` 为准，文档版本范围见[兼容矩阵](../agents/compatibility.md)，技术背景见[产品机制与测评资料（历史）](whitepaper.md)。排障步骤见[Codex](../agents/codex.md#常见问题)、[Claude](../agents/claude.md#常见问题)和[安装指南](../getting-started/troubleshoot.md#获取帮助)。[问题反馈](https://github.com/finogeeks/finsafe/issues/new/choose)请附脱敏证据。产品问题走公开反馈入口，敏感报告使用支持渠道。

[公开版本历史快照](changelog.md)保留已公开的旧版变更；最新安装包以发布页为准。

## 企业治理白皮书

[《Agent时代 企业信息安全治理白皮书》](../resources/agent-security-governance.md)提供2026年11月版原版 PDF 在线浏览、下载和 HTML 全文，面向企业 AI 安全规划与评估。产品技术背景另见[产品机制与测评资料（历史）](whitepaper.md)。

## 高级配置与命令行

操作失败或没有记录时，按[记录、拒绝与诊断证据](../protection/records.md)查找 Windows、macOS 和 Linux 的实际入口，并手动收集脱敏支持资料。删除任务文件或原生组件前，先看[会话、停止与清理](../protection/lifecycle.md)。

[高级配置与 CLI 参考](cli-configuration.md)解释正式、实验性与内部参数的区别，以及适用入口、默认值和配置生效规则。界面没有设置项时，先确认当前版本是否提供受支持的 CLI 操作；不要只凭字段名或参数能被解析就认定功能有效。

## 子进程兼容实验

[12 月 7 日 PII 交付与审批报告](pii-delivery-2026-12-07.md)结合公开代码契约与本机演示观察，区分已完成组件试次和真实 Agent、HTTPS、工具结果、留存的证据缺口。

防护与兼容性的带日期结果见[验证与性能证据索引](verification.md)，其中说明版本／环境限制、Windows／macOS／Linux 带日期记录及剩余的原生 Linux／其他 Agent 缺口。检查自己的安装请使用[防护自检](../protection/verify.md)。

[AppContainer子进程实验记录](appcontainer-child-process-experiments.md)保存原生AC、MXC与FinShield的完整对照结果、实验环境、公开源码及验证范围；阅读过程与代码讲解见[配套文章](../blog/appcontainer-child-processes.md)。

## AI 可读文档

[文档索引](https://finshield.finogeeks.club/zh-CN/llms.txt)按主题链接到本站各页的 Markdown 版本。内容与网页同源，不另设能力声明。入口索引也可从 [llms.txt](https://finshield.finogeeks.club/llms.txt)读取。它便于按需读取，不保证搜索收录或某个模型的回答结果。

[使用 AI 完成集成](../development/ai-integration.md)提供任务提示模板与结果核对步骤。工具可读取[机器目录](https://finshield.finogeeks.club/docs.json)选择页面，再读取[开发主题索引](https://finshield.finogeeks.club/zh-CN/development/llms.txt)。批量处理可使用[当前文档全文包](https://finshield.finogeeks.club/zh-CN/llms-full.txt)；历史快照单列链接，不并入当前操作正文。
