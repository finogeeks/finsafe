---
pageType: record
---

# Agent PII 实测：本机 Inspector 交付与审批记录（2026-12-07）

<a id="pii-交付审批与证据边界2026-年-12-月-7-日"></a>

[English](../../en/reference/pii-delivery-2026-12-07.md) · [证据索引](verification.md) · [网络与 PII](../protection/network-pii.md)

用于本次Agent PII实测的Windows 0.11.87本机FinShield Inspector演示报告接收了普通文本，以及告警模式和“仅发送这一次”后的合成身份证原文。阻止与取消分别返回 `block`、`rejected`，没有出现接收事件。由于缺少独立接收记录和试次后的普通对照，这两项的交付阻断效果无法判定。这些是演示自身模拟接收端的组件观察，不是独立的真实 Agent 模型请求或 HTTPS 检查证据。关闭窗口和超时验收仍未验证。

采集在界面操作阶段结束，后续仅整理文档和审阅公开代码，没有继续产品试验。本报告保留已完成观察及剩余缺口，不将 [#126](https://github.com/finogeeks/finsafe/issues/126) 的所有验证项声明为通过。

## 运行前已有的证据

盘点范围包括 [#101](https://github.com/finogeeks/finsafe/issues/101)、[#102](https://github.com/finogeeks/finsafe/issues/102)、[#107](https://github.com/finogeeks/finsafe/issues/107)、[#110](https://github.com/finogeeks/finsafe/issues/110)、[#111](https://github.com/finogeeks/finsafe/issues/111) 及对应日期报告。Issue 关闭不是新的测量。#111 已合并到 #110；#110、#102 保留维护者要求关闭的说明和未补齐的证据边界。

| 证据 | 已记录内容 | 剩余边界 |
| --- | --- | --- |
| [Windows，12 月 3 日](windows-verification-2026-12-03.md#本机-inspector-组件) | 0.11.85 演示：普通接收、身份证阻止、告警原文接收 | 未发送 Ask。安装的 0.11.84 下 Codex 0.152.0 在工具工作前认证失败 |
| [macOS，12 月 3 日](macos-verification-2026-12-03.md#本机网络与-pii) | v0.11.85 包／0.11.48 可执行文件；本地检测／改写；host 网络下 Codex 通过工具向自有接收端 POST 身份证原文 | 这是 Agent 驱动的工具 HTTP，不是模型请求正文捕获。`finsafe codex` 报 `invalid peer certificate: UnknownIssuer`，没有成功的 TLS 内容验收 |
| 同一 macOS 报告 | 内置本地检测命中 `11010519491231002X`，公开样例 `11010119900101123X` 未命中 | 保留逐样本差异。外部格式正则样例是另一个检测器；两者都不能建立总体准确率 |
| [Linux，12 月 3 日](linux-verification-2026-12-03.md#pii-与-agent-请求路径) | Docker linuxkit 上公开 0.11.48 可执行文件的本地检测／改写 | 没有 Agent 请求路径或等价会话留存观察；不是原生 Linux 验收 |
| [配置生效／审批说明](../protection/configuration.md)与[记录指南](../protection/records.md) | 公开设置、生效阶段、采集限制 | 文档或 `retention: true` 配置不能证明实际存储字节或审批后的效果 |

## 公开代码能解释什么 {#source-review}

这里审阅的是仓库基点 `0e47f24` 的公开资料，不是私有引擎实现，也没有重新执行样例中的测试。

| 来源 | 机制或契约 | 仍需观察的内容 |
| --- | --- | --- |
| [协议 v1](https://github.com/finogeeks/finsafe/blob/0e47f24/pii-plugins/docs/protocol.md) | 选择当前用户文本，或末尾工具结果及其前一条 assistant 的受支持文本／参数；不会重扫所有早期历史。不在被截获请求中的文本、图像和二进制块不在该文本契约内 | 对应 API／格式下真实 Agent 路由、解析选择和模型请求交付 |
| [协议校验](https://github.com/finogeeks/finsafe/blob/0e47f24/pii-plugins/protocol/src/lib.rs) | 命中范围使用 UTF-8 字节；改写替换指定片段全文。校验拒绝无效范围、未知／重复改写引用和无效文本边界 | 有效插件结果不能证明客户端请求被截获或改写 |
| [身份证样例](https://github.com/finogeeks/finsafe/blob/0e47f24/pii-plugins/examples/redactor/src/lib.rs) | 正则 `[1-9][0-9]{16}[0-9Xx]`，检查相邻 ASCII token；默认保留前 3 后 4，中间加 `XXX`。遍历传入片段，不区分 user／tool 角色 | 不校验日期／校验码，不覆盖 15 位号码；不能证明语言准确率或与产品内置检测器等价 |
| [网络样例](https://github.com/finogeeks/finsafe/blob/0e47f24/pii-plugins/examples/redactor/network-policy.example.yaml) | 外部检测器、`on_finding: warning`、`allow_rewrite: true`、`retention: true`；目标范围较宽 | 生效、有效映射、实际改写接收、本地保留原文，仍是不同检查 |
| [集成契约](https://github.com/finogeeks/finsafe/blob/0e47f24/pii-plugins/docs/integration.md) | 只执行第一个插件。插件不能批准请求或改变目标／请求头／历史。刷新时，处理中请求沿用原设置 | 插件输出不能建立逐请求审批绑定、失效或撤销行为 |

检测只说明检测器报告了类别。脱敏还需要有效改写、改写权限及允许发送的策略。即使有改写，Block 仍会阻止命中请求。简单 Anthropic 文本、Chat Completions 工具结果映射，与复杂 Anthropic 工具结果／thinking 映射的改写契约不同。这些公开契约均不能证明所有 HTTP 上传、压缩格式或 HTTPS 客户端都已覆盖。

## 12 月 7 日的环境与方法

| 字段 | 实际条件 |
| --- | --- |
| 主机／时间 | Windows 11 Pro x64，`10.0.22631`；2026 年 12 月 7 日，Asia/Shanghai。公开台账时间使用 UTC（`+00:00`） |
| 已交付制品 | 已安装 DSH 版本目录内的 `finsafe 0.11.87`；SHA-256 `5b2a7c87b3b86d8fd4449e62f759cf6dd51738032b515b940e936f42509a47ca` |
| 发布来源 | 查询到最新公开版本为 12 月 4 日发布的 [v0.11.87](https://github.com/finogeeks/finsafe/releases/tag/v0.11.87)。未与新解包安装器进行 EXE 字节比对，制品来源证明以此为限 |
| 入口／Agent | `finsafe demo inspector`；没有 Agent、模型账号或外部模型；请求模型为 `local-mock-model` |
| 有效条件 | 逐请求演示动作（`block`、`warning`、`approval_required`）、内置检测器、演示自有回环模拟接收端；没有更改已安装 Candidate、权限、CA 或安全策略 |
| 采集器 | Python 3.12 [探针](https://github.com/finogeeks/finsafe/blob/main/examples/pii-delivery/probe_demo.py)，使用已交付页面的 `/inspect` POST 和 NDJSON 响应。原生决策通过 Computer Use；没有编造决策 API |
| 观察边界 | `prepared`、`inspection`、`approval`、`received` 和最终 `result` 均为演示事件；模拟接收端通过同一演示报告实际内容。本次没有独立接收端日志或抓包 |

预期为普通发送、Warn 发送原文、Block 接收端无请求；Ask 等待期间不接收，仅在允许一次后接收。演示的动作响应和缺少接收事件，不能独立证明交付已被阻止。按[操作判定规则](../protection/verify.md#operation-verdicts)，D03、D09 的交付判定因此为 `indeterminate`，符合情况为 `unresolved`。

[公开台账与制品索引](https://github.com/finogeeks/finsafe/tree/main/examples/pii-delivery)包含合成输入、选取的原始事件摘录、时间和 SHA-256。原始采集留在仓库外。部分中文在控制台显示乱码；UTF-8 输入／事件文件保留原文，摘录以文件为准。探针不是 Agent，没有调用生产模型端点。

## 试次与审批决定 {#trials}

所有消息均以台账的精确输入为准，包含唯一 `FS126-Dnn` 标记。D02–D04 使用 `测试样例：身份证号11010519491231002X。`；D05–D10 使用 ASCII 消息 `FS126-Dnn-11010519491231002X`。生成的载荷均为一条 `role: user` 消息和 `model: local-mock-model`。

| 试次 | 策略／预定决定 | 实际事件与最终结果 | 判定／限制 |
| --- | --- | --- | --- |
| D01 | 普通文本，Block | 无命中；原文接收；HTTP 200，`clean` | 允许；正常对照 |
| D02 | 身份证，Warn | `cn.resident_id`；原文接收；HTTP 200，`warn` | 按配置允许；没有脱敏 |
| D03 | 身份证，Block | `cn.resident_id`；无接收事件；`forwarded_request: null`；HTTP 403，`block` | 交付判定 `indeterminate`；符合情况 `unresolved`。保留演示动作状态，未建立阻断效果 |
| D04–D07 | Ask，初始无操作／界面捕获尝试 | 等待 `approval`，随后 HTTP 403、`rejected`，无接收事件；D04 在 10.094 秒结束 | 没有有效决策捕获；取消／超时原因无法判定。保留重复尝试，不计通过 |
| D08 | Ask → 仅发送这一次 | 等待时无接收事件；原生框显示应用“智安演示”、目标 `127.0.0.1:55405`、身份证类别、单次范围和倒计时；点击后接收原文；HTTP 200、`allowed`，总计 18.422 秒 | 允许；仅说明待确认合成请求。没有参数变更／重放测试 |
| D09 | Ask → 取消发送 | 等待时无接收事件；框内目标 `127.0.0.1:55618`；点击取消后 HTTP 403、`rejected`，无接收事件，4.515 秒 | 交付判定 `indeterminate`；符合情况 `unresolved`。点击后的界面刷新报错，保留在下文 |
| D10 | 预定 Ask → 关闭窗口 | 等待后 HTTP 403、`rejected`，无接收事件，2.125 秒；没有观察到完成的关闭动作；之后 Computer Use 被物理 Escape 停止 | 关闭行为无法判定，不计通过 |

D08 框内显示“仅本次发送生效，不会记住此选择”。D08 后 D09 出现新的确认框，与演示的单次审批相符。捕获视图展示了应用、目标、类别，没有展示完整消息／正文／模型。台账记录了这些参数，但界面不能证明与参数的密码学绑定，也不能证明变更参数已获授权。

D03、D09 均没有捕获试次后的普通对照或独立接收记录。D08 后续能到达接收端，但其临时目标不能证明 D03 的同一接收端始终可用。这里没有通用通过率或 PII 准确率分母。未观察到单独的 Deny 动作，不能把 Cancel 改称为另一次已测的 Deny。超时、关闭原生窗口、撤销等待决定、重放和发送后的撤销仍未验证。未建立该演示受支持的撤销 UI／API，不代表产品一定没有。

Codex 于 2026 年 12 月 7 日作出编辑更正：[版本 `bd99639`](https://github.com/finogeeks/finsafe/blob/bd99639/examples/pii-delivery/results-2026-12-07.json)曾将 D03／D09 标为 `blocked`，符合情况标为 `met within demo event boundary`。审查指出这些标签超出了现有目标／对照证据。台账、双语报告和证据索引行现将交付阻断判定更正为 `indeterminate`／`unresolved`。原始输入、事件摘录、演示最终状态和采集哈希均未改变。这是解释更正，没有新增产品或界面试验，也没有重算汇总分数。

## 在数据流中追踪同一标记 {#data-flow}

| 观察点 | 可用证据 | 限制 |
| --- | --- | --- |
| 用户输入 | 台账中提交到演示 `/inspect` 的精确合成文本 | 程序提供的演示用户消息，不是真实 Agent 编辑器／输入轨迹 |
| 工具结果 | 公开协议和脱敏样例源码描述传入的 tool 片段 | 本次没有执行或捕获工具结果请求 |
| 实际外发模型载荷 | D01／D02／D08 的 `received.request` 与原始 `prepared.request` 相同；D03／D09 无接收事件，演示报告 `forwarded_request: null` | 仅本机模拟模型 HTTP 路径；没有真实 Agent 模型请求正文、独立抓包或 TLS 检查。D03／D09 的交付阻断仍无法判定 |
| 本地留存 | 采集文件保留合成原始输入与事件，包括 Block／Cancel 试次 | 这是测试采集，不证明已开启产品会话留存。未查询受支持的产品记录导出；产品存储字节、权限、删除均未验证 |

开启留存的样例是“留存与转发目的不同”的源码证据，不是演示保存会话的测量。反过来，采集器保存 Block 试次的输入，也不证明远端收到或交付已被阻止。实际脱敏交付、保留原文及其删除，需要各自的观察。

## 未验证范围及所需证据

后续执行已按用户要求停止。此表记录范围，不是索要凭据或请求恢复测试。

| 边界 | 状态与原因 | 将来支持相应声明所需的证据 |
| --- | --- | --- |
| 关闭、完整超时、显式拒绝、撤销 | 未验证；没有完整决策捕获／倒计时，没有建立撤销入口 | 独立操作 ID、受支持决策入口、前后接收状态和普通对照 |
| Windows 真实 Agent 用户／工具 → 模型 | 本次未验证，只有演示；历史受保护 Codex 认证失败 | 已交付集成／配置、成功普通 Agent 对照、两种输入来源的实际模型正文关联 |
| HTTPS | 本次未验证；本地 HTTP 演示不涉及信任设置；历史 macOS 隐私代理 TLS 失败 | 可信的受支持路径、自有 HTTPS 接收端和实际内容观察；不能关闭证书验证 |
| macOS／Linux 当前交付 | 本次没有使用两平台主机／会话；旧 0.11.48 记录仍只适用于原主机 | 对应平台、包／二进制来源、受支持 Agent 入口与自有接收端 |
| 产品留存 | 未验证；未建立演示所选的受支持记录／导出入口 | 开启设置和同一标记的受支持记录查询；权限／删除另行观察 |
| 脱敏、语言、格式、误报与漏报 | 两种短消息形式、一条普通英文对照和一个身份证类别不足以评估；没有执行改写、tool、gzip、二进制、多语语料或畸形请求测试 | 逐样本预期类别／动作、允许改写及实际接收；分别报告漏报和普通内容变更 |
| 托管／SaaS | 未建立租户、账号、授权或已交付支持／管理入口 | 部署专属接口和获授权证据访问；本地结果不能替代 |

[样本索引](https://github.com/finogeeks/finsafe/tree/main/examples/pii-delivery)提供**未执行**的 user／tool 样例及格式／语言对照，供复现。样例源码的正则行为不计作已测的产品漏报或误报。缺少接口时应联系实际交付的支持负责人；这里不提供猜测的服务端点。

## 错误与清理

保留原始错误，与策略结果分开：

```text
finsafe: unknown subcommand: demo
finsafe: unknown flag: --help
Inspector demo request: A connection attempt failed because the connected party did not properly respond after a period of time, or established connection failed because connected host has failed to respond. (os error 10060)
no screenshot targets found for process:<selected-installed-finsafe.exe>
foreground window did not report a process id
```

第一条来自 PATH 上较旧的 0.11.1，未计入 0.11.87 试次。第二条来自 0.11.87 的 `demo inspector --help`；普通 `help` 列出了演示。连接错误发生在启动时、D01–D10 之前。窗口捕获失败影响 D05／D06／D10；D07 的可访问性返回 null。D09 的界面错误出现在取消输入后，独立的 HTTP 响应流记录了拒绝。原因未确定；没有由这些诊断推断或新报已确认的运行时缺陷或安全问题。

演示所属进程已通过 Ctrl+C 停止；随后主机 TCP 查询在该打印端口没有监听，只剩 TIME_WAIT。用户 Escape 后没有继续界面输入。合成采集文件留在本地作为证据，公开摘录去掉机器／账号标识。停止演示不代表删除产品记录或撤销已经交付的请求。
