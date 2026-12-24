---
pageType: article
---

<a id="文件权限与内容检查怎么配合"></a>

<a id="agent-只读文件会泄露吗文件权限与-pii-脱敏的分工"></a>

# Agent 文件只读，还会泄露吗？

[English](../../en/blog/file-permissions-and-content-inspection.md)

<a id="文件权限与敏感内容检查如何配合"></a>

只读权限保护原件不被受限操作改写，Agent 仍可读取其中的内容，并可能把它带进模型请求或其他输出。FinShield 的文件规则和内容检查作用于不同位置，只有受支持、已启用的请求路径才执行相应的 PII 策略。

| 控制方式 | 改变什么 | 还要核对什么 |
| --- | --- | --- |
| 源文件只读 | 允许读取，拒绝受限操作改写原件 | 副本、输出文件和外发文本 |
| 禁止读取源路径 | 拒绝受限进程读取这个路径 | 其他副本、粘贴输入和独立服务 |
| PII 检查 | 对受支持请求路径中选中的文本应用策略 | 解析范围、有效策略、本地原文和接收证据 |

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

配置前先确定实际入口：[DSH](/zh-CN/agents/dsh.html)和[OpenCode](/zh-CN/agents/opencode.html)介绍页比较插件与个人版，[Codex CLI](../agents/codex.md)和[WorkBuddy](../agents/workbuddy.md)指南说明各自的个人版接法。用临时输入和输出做[文件自检](../protection/verify.md)，内容检查另按[PII 指南](../protection/pii.md)核对接收端。

<a id="同一个值可以从不同路径进入"></a>

## 一个号码怎样从文件进入请求

**假设示例**：Agent要总结一份合成的`customer.txt`，里面有`Record: 11010119900101123X`。只读权限允许工具读出这行文字，但阻止它覆盖源文件。拒绝读取可能在第一步就拦住文件操作。用户若直接把同一段文字粘到对话框里，这次输入就没有经过文件读取

下图画出几条可能的路径。只有支持检查的入口和已生效的设置，才会启用图中的内容检查分支

```mermaid
flowchart LR
    F[合成文件] -->|允许读取| T[工具结果]
    T --> C[Agent 上下文]
    U[用户直接输入] --> C
    X[外部工具结果] --> C
    C --> Q[模型请求]
    Q -->|覆盖的路径| I[选定文本检查]
    Q -->|其他路径| R[远端服务]
    I -->|策略允许原文或有效改写| R
    I -->|策略停止请求| B[返回拒绝]
```

| 数据在哪里 | 要核对什么 |
| --- | --- |
| 用户输入或本地文件 | 键入和粘贴的文本直接交给应用。读取文件时，先找到实际执行进程，再看系统和文件规则是否允许它读取 |
| 工具结果 | 分清是受保护的Host及子进程，还是独立的MCP、浏览器或远端服务。外部服务有自己的权限。工具声称“已读取”或“已拦截”时，还需核对实际操作 |
| 模型请求 | 找到连接目标，再看解析器选中了哪些字段、检测器返回了什么、策略采取了什么动作，以及接收端拿到什么 |
| 本地副本 | 检查工作区、Agent会话和已启用的记录来源，确认原值或派生内容是否还存在、谁有权限读取 |

组件之间的关系见[执行与数据流图](../architecture/README.md)

<a id="公开默认值不表示只有工作区可读"></a>

## 文件能读到哪里，取决于实际策略

Windows的[DSH](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/dsh/windows/policy/candidate.yaml)和[OpenCode](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/opencode/windows/policy/candidate.yaml)公开Candidate均声明`filesystem_coverage.root: read_write`，另列拒绝、只读和兼容路径。在此基线上增加工作区授权，原有的可读写范围仍在。默认网络是`network.mode: host`，没有启用PII检查

例如，规则可以拒绝读取列出的`.ssh`目录，但放在另一个允许路径的副本要按那个路径判断。环境变量、用户消息或已登录的服务会话已经提供的值，也不会因为文件规则而消失。Windows的Candidate和Effective与macOS、Linux的包装策略有不同格式和生效条件。见[插件默认值](../protection/defaults.md)和[文件权限指南](../protection/file-access.md)

| 平台和入口 | 12月3日记录里的文件操作 |
| --- | --- |
| [Windows](../reference/windows-verification-2026-12-03.md#run-与-self-confine-文件检查)，个人CLI 0.11.84的`run`和`self-confine` | 两种入口都在测试工作区写入并读回了`FINSHIELD107-ALLOWED`，主机也读到了同一标记。只读样例能读，覆盖和删除都失败。读取预先设为拒绝的样例也失败。结果只适用于这台主机上已准备的路径。受保护的Codex 0.152.0在工具运行前认证失败 |
| [macOS](../reference/macos-verification-2026-12-03.md#通过-run-完成的-agent-文件与-host-network-检查) 26.6.1 arm64，v0.11.85包中的可执行文件0.11.48 | Codex 0.152.0通过显式host网络的`run`和Seatbelt读取参考文件，覆盖、删除和读取未声明的敏感路径均失败。host网络不提供内容检查 |
| [Linux](../reference/linux-verification-2026-12-03.md#文件网络与进程检查)，同一发行包和可执行文件0.11.48 | bubblewrap下只读文件覆盖、删除失败；测试选用的未声明目录和自定义合成凭据文件仍可读。环境为特权Docker linuxkit、模拟amd64，没有Landlock，也没有已认证的Agent |

同一份Linux记录还包含另一组原生aarch64 Docker试次。它使用unix-workspace调试程序0.9.105和Landlock ABI 8，拒绝读取工作区外的自定义凭据样例。程序、环境都与上表不同，也没有已认证的Agent任务。判断自己的系统时，要选与平台、版本、入口和有效策略相符的记录

<a id="内容检查从请求开始不从文件开始"></a>

## 请求中哪些内容可以被检查

[PII协议](../development/pii-protocol.html)选择受支持的当前用户文本，或末尾工具结果与紧邻其前的assistant文本和参数。它不扫描磁盘、全部对话历史或每一个文件，也不解码图片和二进制附件或对它们做OCR

按[外部正则样例](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/src/lib.rs)的源码推导，回调会遍历提供的片段，无论来自user还是tool，把示例中的号码改成`110XXX123X`。外部样例只检查格式，不验证日期或校验码，内置检测器另有实现。Chat Completions支持工具结果字段改写，复杂的Anthropic工具结果和thinking字段尚无相应映射。改写要生效，编辑必须有效，策略也必须允许改写和发送。最后要看实际接收结果。[Inspector](../architecture/inspector.md)

[Windows 0.11.87演示](../reference/pii-delivery-2026-12-07.md#data-flow)直接给本地模拟模型发送用户消息。Warn报告收到原文，D08里原生提示显示`智安演示`；点击“允许一次”后，演示自己的`received`事件报告收到了这条挂起请求的原文。D03和D09分别返回`block`和`rejected`，没有`received`事件。缺少独立接收记录和在各自接收端的事后普通对照，两次交付均为`indeterminate`，策略符合性均为`unresolved`

<a id="按数据的完整路径选择控制"></a>

> **限制**
>
> - 这次演示没有读取文件、生成工具结果或检查真实Agent的HTTPS模型流量。回到假设的摘要任务，给输入文件只读权限，为报告指定另一个可写目录，再按目标策略和[接收账号权限](website-restrictions-and-disclosure.md)限制发送路径。[按任务选择文件权限](../protection/file-access.md#task-permissions)
> - 即使出站请求已经改写，原文仍可能留在源文件、Agent状态、输出文件或启用的Inspector留存中。分别核对[本地留存](../protection/records-retention.md)和[PII交付结果](pii-detection-and-delivery.md)；各平台的观察见[证据索引](../reference/verification.md)
