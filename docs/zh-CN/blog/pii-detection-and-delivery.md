# PII 检测命中，是否意味着原始值没有发送？

[English](../../en/blog/pii-detection-and-delivery.md) · [技术博客](README.md)

**不能。命中说明检测器在选定文本中发现了某类内容；原始值是否发送，还取决于处理策略、有效改写，以及实际请求路径和接收结果。** 告警可以伴随原文发送，审批也可以允许发送原文。

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

## 检测结果和交付结果回答不同问题

假设有一条合成消息：`Record: 11010119900101123X`。检测器可能报告这个号码、返回改写后的片段，也可能处理失败。这些结果描述内容处理；应用仍须执行策略，并构造最终离开本机的请求。

公开的[协议类型与校验源码](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/protocol/src/lib.rs)明确区分这些对象：`Finding` 标明类别和 UTF-8 字节范围，`Edit` 提供整个片段的替换文本，`Output` 分别包含 `findings` 和 `edits`。通过编辑引用校验，不能证明已经截获 Agent 请求，也不能证明接收端得到了替换文本。

| 观察或控制 | 能说明什么 | 仍不能说明什么 |
| --- | --- | --- |
| 检测命中 | 检测器为选定文本报告了类别 | 选定文本是否包含全部敏感值 |
| 告警 | 策略允许转发并告警 | 有效编辑是否替换了原文 |
| 审批 | 一次决定可以允许发送挂起的请求 | 放行的载荷是原文还是改写文本；后续请求仍需各自处理 |
| 阻止策略 | 命中后应停止该请求 | 该次操作是否有独立的阻断证据 |
| 有效改写 | 允许的编辑已通过校验并应用到支持的来源字段 | 实际收到什么，其他字段是否仍含原值 |
| 实际接收 | 被观察的接收端获得了特定载荷 | 其他请求、本地副本和远端留存 |
| 本地留存 | 启用的记录来源可以在本地保存内容 | 转发、远端接收及其他副本的删除 |

具体设置由[命中处理指南](../protection/network-pii.md#pii-命中后怎样处理)维护。单独的 `warning` 允许原文发送；替换还需要有效编辑、`allow_rewrite: true`、支持的来源映射，以及允许发送的策略。即使存在编辑，`block` 仍会阻止命中的请求。检测失败或超时属于另一种情况：`on_finding: block` 不能证明每次失败或不适用的检查都会停止转发，见 [Inspector 失败处理](../architecture/inspector.md#怎样验证和定位失败)。

## 内置检测器与外部正则样例各说明什么

公开的[外部脱敏样例源码](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/src/lib.rs)匹配 `[1-9][0-9]{16}[0-9Xx]`，排除紧邻 ASCII 字母或数字的匹配，默认保留前三位、后四位，中间写入 `XXX`。按源码推导，上述合成消息会得到 `Record: 110XXX123X`。这是**源码推导示例，没有在本次执行**。样例只检查格式，不验证日期或校验码；`confidence: 1.0` 是代码赋值，不是测得的准确率。

这个样例报告 `example.cn_resident_id`；Windows 演示的内置检测器报告 `cn.resident_id`。[12 月 3 日 macOS 记录](../reference/macos-verification-2026-12-03.md#本机网络与-pii)还保留了样例差异：可执行文件 0.11.48 命中 `11010519491231002X`，公开样例 `11010119900101123X` 却未命中。正则的预期输出和该本地结果都不能代表内置检测器的总体准确率。公开开发包没有提供内置检测器的实现。

[网络模板](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/network-policy.example.yaml)将外部检测器与 `warning`、`allow_rewrite: true`、`retention: true` 配合使用，需要支持外部处理器的产品构建并完成有效激活。它与内置演示、[Windows 插件默认配置](../protection/defaults.md)分别属于不同入口；默认插件使用 host 网络，不默认启用 PII 检查。

## 已有 Windows 演示实际记录了什么

[12 月 7 日报告](../reference/pii-delivery-2026-12-07.md#trials)使用 Windows 11 Pro x64 上已安装的 0.11.87，通过 `finsafe demo inspector` 运行。每次请求使用内置检测器和演示自带的回环 `local-mock-model` 接收端。已安装 EXE 未与解包后的发行安装程序逐字节比对。这里没有 Agent 或外部模型；演示中的逐请求选择也未改变安装策略。[演示指南](../getting-started/demos.md#敏感信息发送前先过-inspector)维护操作步骤，其中预期动作须与下列带日期观察一起阅读。

| 试次 | 已记录观察 | 可以支持的解读 |
| --- | --- | --- |
| D01，普通文本 / Block | 演示报告原样接收 | 演示范围内的普通对照 |
| D02，合成号码 / Warn | 命中，并原样接收 | 告警允许发送原文 |
| D08，Ask / Allow once | 先等待审批，点击后接收到原文 | 本次挂起请求获准发送，没有脱敏 |
| D03，号码 / Block | `block`、HTTP 403，无 `received` 事件 | 交付判定 `indeterminate`；符合情况 `unresolved` |
| D09，Ask / Cancel | `rejected`、HTTP 403，无 `received` 事件 | 交付判定 `indeterminate`；符合情况 `unresolved` |

接收结果由同一个演示报告。D03/D09 没有独立接收端日志或抓包，也没有在各自准确接收端上捕获试次后的普通对照。因此，[#137 的更正](https://github.com/finogeeks/finsafe/pull/137)保留演示状态，撤回此前的阻断判定。缺少 `received` 事件，以及返回 `block`/`rejected`，都不等于独立验证阻断。D08 后来的接收也不能补足另一个临时接收端缺失的对照。关闭窗口、完整超时、重放和撤销仍未验证。

## 沿着原始值继续追踪

对于一次**假设的**改写，应比较原始选定片段、应用到出站请求的替换文本和接收端正文。预览中的 `110XXX123X` 只能说明预览内容。即使收到替换值，也不能说明其他字段或较早历史中没有原值：[当前输入协议](../development/pii-protocol.html)不重扫全部历史、不解码图片，也不检查每次上传。用户文本与工具结果还有不同的来源映射；上述演示只提供了用户消息。

本地存储是另一道边界。启用原文留存后，记录可能在出站改写后继续保存原文。12 月 7 日采集器保存了合成输入及事件，包括 Block/Cancel 尝试；这些采集文件不能证明产品会话留存已启用。产品实际保存的字节、访问和删除仍未验证，见[记录与留存](../protection/records.md)。

Petros Savvakis 的 [PII 原文](https://www.petrostechchronicles.com/blog/How_I_Measured_The_PII_Layer)描述了遮盖标签却保留实际值的情况。可借鉴的方法是检查输出并记录检测配置，而不是根据命中推断成功。其语料和结果属于作者系统的证据，不能作为 FinShield 结果。

支持的操作方法和范围见[实际接收核对指南](../protection/network-pii.md#怎样确认没有外发原文)与[带日期证据](../reference/pii-delivery-2026-12-07.md)。检测命中支持检测声明；原始值是否交付，需要实际发送路径上的证据。[文件访问](file-permissions-and-content-inspection.md)和[目标限制](website-restrictions-and-disclosure.md)则回答相邻边界的问题。
