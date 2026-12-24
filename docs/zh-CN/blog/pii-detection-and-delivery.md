---
pageType: article
---

<a id="pii命中就等于没发出去吗"></a>

# Agent 敏感信息脱敏：检测命中后，原文还会发送吗？

[English](../../en/blog/pii-detection-and-delivery.md)

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

<a id="pii-检测命中是否意味着原始值没有发送"></a>

Agent 敏感信息脱敏是否生效，要把原文与实际出站字段、接收正文对照。检测命中只说明报告了匹配；Windows 演示自己的 `received` 事件报告，合成号码在告警后原样送达，另一次点“允许一次”后也原样送达。这些是未接入真实 Agent 或外部模型的本机演示结果，外部脱敏样例的替换值则来自源码推导。

<a id="检测结果和交付结果回答不同问题"></a>

## 从检测命中到接收端，中间发生了什么

**假设示例**：应用准备发送`Record: 11010119900101123X`。按照[公开协议](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/protocol/src/lib.rs)，`Finding`记录类别和UTF-8字节范围，`Edit`给出整段替换文本，`Output`分别保存`findings`和`edits`。检测器可能只报告命中，也可能给出编辑，或者处理失败

| 看到什么 | 接下来要看什么 |
| --- | --- |
| 检测器报告命中 | 它只检查选中的文本，先确认这个值在哪个字段里 |
| 策略发出告警 | `warning`允许转发。如果没有有效改写，原文可以随请求发出 |
| 请求等待审批 | “允许一次”只放行这次挂起的请求。要看放行了原文还是替换值，还要检查正文 |
| 策略选择阻止 | `block`要求命中后停止请求，即使检测器同时给出编辑也一样。要确认实际效果，再看接收端 |
| 编辑通过校验 | 还需要`allow_rewrite: true`、支持的来源字段和允许发送的策略。编辑应用后再比较出站正文 |
| 接收端收到特定载荷 | 这项观察只对应这次请求和这个接收端。其他字段、本地副本和远端留存还需各自检查 |

检测失败、超时或格式不适用时，失败处理路径可能允许继续转发，原文也可能到达接收端。`on_finding: block`只规定检测**命中后**的动作。见[PII命中后的处理](../protection/pii.md#pii-命中后怎样处理)和[Inspector失败处理](../architecture/inspector.md#怎样验证和定位失败)

<a id="内置检测器与外部正则样例各说明什么"></a>

## 外部脱敏样例会怎样处理这个号码

[外部正则样例](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/src/lib.rs)匹配`[1-9][0-9]{16}[0-9Xx]`，排除紧邻ASCII字母或数字的匹配。它默认保留前三位和后四位，把中间换成`XXX`。按这段源码推导，例句会变成`Record: 110XXX123X`。样例只检查格式，不校验日期或校验码。`confidence: 1.0`是代码给出的常量

样例报告`example.cn_resident_id`，Windows演示的内置检测器报告`cn.resident_id`。公开开发包没有内置检测器的实现。[macOS记录](../reference/macos-verification-2026-12-03.md#本机网络与-pii)中，可执行文件0.11.48命中了`11010519491231002X`，没有命中公开样例`11010119900101123X`。这两条输入和正则的预期输出，都不足以计算内置检测器的准确率

[网络模板](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/network-policy.example.yaml)为外部检测器设置`warning`、`allow_rewrite: true`和`retention: true`。它需要支持外部处理器的构建和已生效的配置。[Windows插件](../protection/defaults.md)默认使用host网络，未开启PII检查。内置本地演示另有自己的检测器和入口

<a id="已有-windows-演示实际记录了什么"></a>

## Windows演示里实际收到了什么

Windows 11 Pro x64上已安装的0.11.87通过`finsafe demo inspector`，把程序提供的用户消息送往演示自带的回环接收端`local-mock-model`。这里没有Agent或外部模型。每次请求的选择只在演示中生效。安装的EXE没有与从发行安装程序解包的文件逐字节比对。见[试次记录](../reference/pii-delivery-2026-12-07.md#trials)和[演示步骤](../protection/pii.md)

| 试次 | 响应和接收结果 |
| --- | --- |
| D01 普通文本、Block | 演示报告原样接收，是普通输入的对照 |
| D02 合成号码、Warn | 检测命中，演示报告接收了原文 |
| D08 Ask、允许一次 | 原生提示显示应用`智安演示`、目标`127.0.0.1:55405`。点击后，演示自己的`received`事件报告本次挂起请求的原文送达本地模拟接收端 |
| D03 合成号码、Block | HTTP 403，`block`，没有`received`事件 |
| D09 Ask、取消 | HTTP 403，`rejected`，没有`received`事件 |

D03和D09都缺少独立接收日志或抓包，结束后也没有在各自的原接收端再发送普通对照。两次交付判定都是`indeterminate`，策略符合性都是`unresolved`。[更正记录](https://github.com/finogeeks/finsafe/pull/137)保留了演示的拒绝响应，撤回了先前的阻断结论。D08使用另一个临时接收端，其结果只适用于那一次放行。关窗、完整超时、重放和撤销仍需单独检查

<a id="沿着原始值继续追踪"></a>

## 如何核对原文的去向

仍用上面的合成号码：如果预览显示`110XXX123X`，就在实际出站请求和接收端正文中找到对应字段，比较两处的值。再检查正文的其他字段里是否还留着完整号码。用户文本和工具结果也有不同的字段映射。[当前输入协议](../development/pii-protocol.html)不重扫全部历史，不解码图片，也不检查每次上传

Petros Savvakis记录过标签被遮盖、实际值仍然保留的情况。他核对了输出和检测配置；语料与测量结果属于他自己的系统。[原文](https://www.petrostechchronicles.com/blog/How_I_Measured_The_PII_Layer)

> **限制**
>
> - 启用原文留存后，本地记录可能在改写后继续保存原文。12月7日的采集器保存了合成输入和事件，包括Block、Cancel尝试。要了解产品会话是否留存、保存哪些字节、谁能读取和删除，还要查相应的留存记录。[记录与留存](../protection/records-retention.md)
> - 要判断自己的请求，按[接收核对指南](../protection/pii.md#怎样确认没有外发原文)核对同一条发送路径。[演示记录](../reference/pii-delivery-2026-12-07.md)的接收观察只覆盖本地模拟模型。文件读取和接收目标分别见[文件权限与内容检查](file-permissions-and-content-inspection.md)、[网站限制](website-restrictions-and-disclosure.md)
