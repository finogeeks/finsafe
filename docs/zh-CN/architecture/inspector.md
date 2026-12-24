---
pageType: capability
---

<a id="inspector网络请求怎样进入内容检查"></a>

# Agent 内容检查：FinShield Inspector

<a id="inspector"></a>

[English](../../en/architecture/inspector.md)

FinShield Inspector对经过其代理、格式受支持的Agent模型请求提取当前输入中的选定文本，按策略告警、阻止、等待审批或应用有效改写后转发。Windows上的DSH和OpenCode插件默认使用`host`网络；要检查请求正文，需为实际发送请求的入口配置代理、内容策略和HTTPS证书信任。

<a id="先体验本机内容检查"></a>

## 用本机模拟模型看一次检查

带演示入口的Windows v0.11.85及以上版本支持`finsafe demo inspector`。在中英文演示页分别发送普通消息和合成身份证号，本机模拟模型会显示告警、询问或阻止的区别。演示使用已有Inspector链路，无需Agent、API Key、YAML或安装证书，也不会修改已安装策略。真实Agent和HTTPS解密要在自己的入口检查。见[完整体验步骤](../getting-started/demos.md#敏感信息发送前先过-inspector)

<a id="请求需要经过哪些条件"></a>

## 请求怎样进入Inspector

文件规则先决定Agent能否读到内容。Windows的WFP网络围栏限制连接，代理根据目标规则决定是否转发经过它的请求。能连到模型的请求还要经过Inspector，并使用它支持的协议和格式，才会进入文本检查。分别测试直连是否受限、代理是否收到请求

```mermaid
flowchart LR
    A[已接入的应用请求] --> B[Inspector 代理与协议处理]
    B --> C[配置的目标与内容策略]
    C -->|允许或有效改写后允许| D[上游服务]
    C -->|策略拒绝或中止请求的错误| E[返回结果给应用]
```

<a id="https-检查为什么涉及证书"></a>

## HTTPS客户端信任谁

在支持的配置中，`mode: proxy`接入代理，`tls_terminate: true`启用TLS终止。客户端与Inspector建立TLS连接并信任检查证书，Inspector再连接上游并验证上游证书。安装证书前先确认检查范围、谁能访问Inspector和记录、如何移除证书。遇到连接错误，按产品流程处理信任，保留客户端证书验证

启用`tls_terminate`后还需配置PII检测。公开示例中的`endpoints: ["*.*"]`范围很广；需要只允许指定模型服务时，保留自己的目标列表。入口和版本支持见[产品配置](../protection/configuration.md)、发行说明和[兼容矩阵](../agents/compatibility.md)

<a id="检测器实际收到什么"></a>

## 检测器收到哪部分文本

Inspector从出站模型API请求中提取当前用户消息里支持的文本，或当前工具结果及紧邻的上一条助手消息里支持的文本。它不会重新扫描全部历史、硬盘或没有放入请求的文件。图片、二进制附件、不透明内容、自定义协议和未接入的请求都不在这个文本检查范围内。复杂Anthropic Messages工具结果和thinking还不支持改写映射。见[PII协议](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md)

`plugins`只选择第一项。检测器没有命中或发生错误时，不会改用后续条目。选用外部EXE时，先确认你信任它，它在AppContainer外运行

<a id="什么结果才表示脱敏"></a>

## 命中后，接收端会收到什么

| 动作 | 发送结果 |
| --- | --- |
| `warning` | 允许发送。只有外部插件返回有效修改、启用`allow_rewrite`并通过校验时，才会转发替换文本 |
| `block` | 阻止命中的请求，即使允许改写也不会放行 |
| `approval_required` | 等待对这一次请求的决定。后续请求仍按各自的内容和策略处理 |

公开示例用格式正则把合成身份证号`11010119900101123X`改成`110XXX123X`。输入框可能仍显示原文，应核对接收端的实际载荷。示例没有验证日期或校验码，不能用它估算PII识别准确率

<a id="数据留存与转发是两回事"></a>

## 本地会留下什么

公开模板设置`llm_content.retention: true`。即使接收端拿到脱敏文本，本地记录仍可能保留原文。分别检查实际保存的内容、谁能访问、何时清理。检测器的命中记录、网络错误和会话记录回答的问题不同：要确认发送结果，需要对照自有接收端或能显示实际载荷的记录。见[内容留存](../protection/records-retention.md)

<a id="配置保存后怎样生效"></a>

## 修改配置后，哪些请求使用新设置

在[Windows脱敏接入示例](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md)中，编辑`candidate.yaml`保存期望值，再生成`effective.yaml`。示例会备份文件并替换整份网络配置，要保留原有较窄的目标范围。生成或刷新失败会报错，脚本不会自动回滚

刷新内容配置后，新处理的请求使用新设置，正在处理的请求继续使用旧设置。如果Inspector没有运行，刷新会报告这个状态，下次正常启动受保护应用时再加载。TLS、目标范围或其他权限变动仍可能需要重新授权

在支持共享Inspector的配置下，同一用户和安全域中的多个应用能共用检查进程。关闭应用和停止Inspector是两件事。Inspector停止或出错后，已经运行的普通应用可能无法自动恢复连接。按实际错误恢复，必要时重启应用并再次测试

<a id="怎样验证和定位失败"></a>

## 怎样区分阻止、改写和连接失败

用自己控制的目标和合成文本，记录FinShield、客户端、平台版本、执行模式和配置来源。测Agent时还要记录Agent版本以及真正发出请求的路径

| 检查对象 | 观察结果 |
| --- | --- |
| 连接和TLS | 确认请求经过Inspector，客户端信任检查证书。允许的目标应能完成普通请求，拒绝的目标应返回相应错误 |
| 输入和工具结果 | 分别发送手动输入的文本和工具返回的文本。阻止时检查接收端没有收到请求；改写时核对收到的替换文本 |
| 刷新和恢复 | 刷新后发起新请求。按原样保留未运行、证书错误或连接失败的结果，再检查重启和恢复后的请求 |

> **限制**
>
> - `on_finding: block`只处理已命中的请求。检测器失败、超时或不适用时，请求可能继续转发，原文也可能送达。无效结果、证书错误和Inspector不可用都不能算“没有命中”。要求检查失败就停止发送时，要验证交付版本的错误处理
> - 公开接入流程遇到重新压缩失败会返回HTTP错误，不会丢弃改写后转发原文。独立插件调试只能检查给定文本，实际送达与阻断结果见[PII交付记录](../reference/pii-delivery-2026-12-07.md)和[自检方法](../protection/verify.md#检查网络与敏感内容处理)
