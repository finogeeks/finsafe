---
pageType: reference
---

# Agent 安全资料：FinShield 参考与记录

<a id="参考资料"></a>

[English](../../en/reference/README.md)

<a id="参考资料与支持"></a>

FinShield的Agent安全资料把安装与配置参考、白皮书和带日期验证记录连在一起。查本机支持的命令，先运行`finsafe help`；核对一项防护结果，先选与你的版本、平台和启动入口相同的记录

| 想查什么 | 从哪里开始 |
| --- | --- |
| 不熟悉AI、Agent或沙箱 | [背景问答](background-questions.md)解释基本概念，[常见问题](faq.md)回答FinShield使用问题 |
| 已有公开材料怎样回答某个问题 | [合集与公开来源](collection.md)按50个问题给出负责维护答案的页面和原始资料；[博客阅读路径](../blog/README.md#reading-paths)把文章连到操作步骤和记录 |
| 下载或核对版本 | 从[发布页](https://github.com/finogeeks/finsafe/releases/latest)取安装包，用[兼容矩阵](../agents/compatibility.md)核对Agent和入口，查旧版变更看[版本记录](https://github.com/finogeeks/finsafe/releases) |
| 排障或报告问题 | 看[安装排错](../getting-started/troubleshoot.md#获取帮助)、[Codex](../agents/codex.md#常见问题)或[Claude](../agents/claude.md#常见问题)。向[公开反馈入口](https://github.com/finogeeks/finsafe/issues/new/choose)提交脱敏的现象和版本；敏感报告走支持渠道 |

<a id="企业治理白皮书"></a>

## 企业治理与技术白皮书

[企业信息安全治理白皮书](../resources/agent-security-governance.md)面向规划试点和评估的团队。2026年11月版提供中英文PDF预览、下载和HTML全文。要找早期产品机制、评测方法及案例，请读[历史技术资料](https://github.com/finogeeks/finsafe/blob/f7f9c4194cf0188d8b9e9990551a04f124a62ee1/docs/zh-CN/reference/whitepaper.md)

<a id="高级配置与命令行"></a>

## CLI、配置和诊断

[CLI与配置参考](cli-configuration.md)区分正式、实验性和内部参数，列出适用入口和默认值。界面没有某个设置时，先查对应版本的受支持命令，再按[修改设置并生效](../protection/configuration.md)检查实际运行的进程

操作失败或找不到日志时，从[记录与诊断](../protection/records.md)按平台找到手工采集步骤，再准备脱敏资料。删除任务文件或原生组件前，先查[停止、升级与卸载](../protection/lifecycle.md)

<a id="子进程兼容实验"></a>

## 防护结果与兼容性实验

| 要核对的操作 | 对应记录 |
| --- | --- |
| 文件、网络、资源限制和性能 | [验证与性能证据](verification.md)区分Windows、macOS和Docker linuxkit结果，列出原生Linux和其他Agent仍缺的证据。检查自己的安装，按[检查防护是否生效](../protection/verify.md)做一次允许和一次拒绝操作 |
| PII命中后，接收端收到什么 | [PII交付与审批证据](pii-delivery-2026-12-07.md)记录了Windows本机演示的动作和接收结果。真实Agent、HTTPS、工具结果及留存分别需要对应记录 |
| 子进程能否正常通信 | [AppContainer文章](../blog/appcontainer-child-processes.md)解释失败在哪里，[实验记录](appcontainer-child-process-experiments.md)按环境列出原生AC、MXC和FinShield的结果与公开源码 |

<a id="ai-可读文档"></a>

## 用工具读取文档

从[语言入口](https://finshield.finogeeks.club/llms.txt)选择语言，再用[中文主题索引](https://finshield.finogeeks.club/zh-CN/llms.txt)找Markdown。工具也能在[机器目录](https://finshield.finogeeks.club/docs.json)按路由选页。要让AI协助接入，参考[集成任务示例](../development/ai-integration.md)和[开发主题索引](https://finshield.finogeeks.club/zh-CN/development/llms.txt)

[全文包](https://finshield.finogeeks.club/zh-CN/llms-full.txt)汇集当前文档及原始来源链接。网页和这些导出使用同一套来源。搜索引擎是否收录、模型回答时是否引用，由相应服务决定
