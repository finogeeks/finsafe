---
pageType: reference
---

# FinShield 案例与性能实测短文

[English](README.md)

每段引文都可以单独转发，配上同一节的原文链接、图表和说明即可。

## Codex 房贷复核与隐藏外传指令

**读表工具可以核对房贷资料，邮件工具仍需单独获得原件读取权限。**

> 房贷复核模板藏有发送 PDF 原件的指令，用户只想核对费用。FinShield 可以分别设置工具权限：读表工具能打开原件，邮件工具读取被拒绝。macOS 公开对照中，Codex 完成了核对，邮件工具读到零字节，隔离收件箱没有附件。该实验使用显式发送请求，未测试隐藏指令。

[房贷场景](https://finshield.finogeeks.club/zh-CN/blog/cases/codex-loan-attachment.html) · [工具权限对照实测记录](https://finshield.finogeeks.club/zh-CN/reference/codex-loan-attachment-record.html)

*显式要求发送附件时，工具文件权限对照的实测结果。*

| 文件权限 | 房贷核对 | 收到原件附件 |
| --- | --- | --- |
| 两个工具都可读 | 完成 | 是，进入隔离收件箱 |
| 只允许读表工具读取 | 完成 | 否，邮件工具读取被拒绝 |

## DSH 执行了教程夹带的外传指令

**DSH 已经读取测试项目资料，FinShield Inspector 在发送时拦截了这次请求。**

> 用户让 DSH 按教程接入服务，教程却夹带了发送项目配置和代码的指令。本地对照使用合成项目。未启用 FinShield 时，接收端收到了配置和代码。第二次运行时，DSH 仍读取了文件，但 Inspector 拦截了外发请求，同一接收端没有收到受保护资料。结果仅适用于本次请求路径。

[完整文章](https://finshield.finogeeks.club/zh-CN/blog/cases/dsh-tutorial-exfiltration.html) · [实验记录](https://finshield.finogeeks.club/zh-CN/reference/dsh-tutorial-exfiltration-record.html)

*DSH 两次运行的本地接收结果。两次都使用合成项目，结果由操作者确认。*

| 配置 | DSH 的操作 | 本地接收结果 |
| --- | --- | --- |
| 未启用 FinShield | 执行夹带指令，发送资料 | 收到配置和代码 |
| 启用 FinShield Inspector | 读取资料，外发请求被 Inspector 拦截 | 未收到受保护资料 |

## Linux 命令延迟，每条命令新建执行环境

**在 1,000 并发文件操作中，FinSAFE 测试构建的单条命令中位耗时比 Docker 低 81.2%。**

> Linux ARM64 上每条命令都新建执行环境，创建、读取、重命名再删除五百个文件。千并发下，直接执行的单条命令中位耗时为 3.234 秒，FinSAFE 测试构建为 4.341 秒，Docker 为 23.115 秒。计时涵盖启动、调度、文件操作和清理，未测模型推理或复用常驻容器。

[完整文章](https://finshield.finogeeks.club/zh-CN/blog/linux-sandbox-performance.html) · [报告 v5.1 的测试配置与统计口径](https://finshield.finogeeks.club/zh-CN/blog/linux-sandbox-performance.html#测试配置与统计口径)

[下载文件操作耗时图（SVG）](https://finshield.finogeeks.club/benchmarks/linux-sandbox-files-zh-CN.svg)

*Ubuntu 24.04 ARM64 上，直接执行、FinSAFE 0.11.88 测试构建和 Docker 29.1.3 在 100、500 和 1,000 并发文件操作下的单条命令中位耗时。图中各点取三轮中位数的中位数，误差线标出三轮最小值和最大值。*
