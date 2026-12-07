# 文件权限与敏感内容检查如何配合？

[English](../../en/blog/file-permissions-and-content-inspection.md) · [技术博客](README.md)

**文件权限限制受保护程序能读取或修改什么，内容检查则可处理被覆盖的出站请求中的选定文本。可读材料可能包含敏感数据时，需要两者配合。** 只读权限能保护源文件不被写入，同时仍允许读取内容。

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

## 同一个值可以从不同路径进入

假设 Agent 要总结合成文件 `customer.txt`，其中有 `Record: 11010119900101123X`。将文件设为只读，能让总结任务读取它，并阻止修改源文件。如果内容随后进入工具结果和模型请求，只读权限不能说明这次发送受到什么限制。拒绝读取规则可能阻止最初的文件读取，却不会清理用户直接粘贴的同一段文本。

下面是**概念流程**，没有把它作为已测序列或始终启用的产品管线。可选的检查分支需要支持的入口及有效设置。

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

| 数据阶段 | 相关边界 | 还需回答的问题 |
| --- | --- | --- |
| 用户直接输入 | 应用接收键入或粘贴的文本 | 出站请求是否进入检查？文件规则不会移除这些输入 |
| 本地文件读取 | 实际执行进程的有效 OS／文件策略 | 读取被拒绝，还是内容已进入工具或上下文？ |
| 工具结果 | 工具自己的权限，以及模型请求选择契约 | 工具是本地受保护进程，还是独立 MCP／浏览器服务？哪些文本被选中？ |
| 出站模型请求 | 目标策略、支持的解析与选定的检测器／动作 | 原文被阻止、批准、告警还是有效改写，实际收到什么？ |
| 本地副本 | Agent 工作区／会话与启用的记录来源 | 哪些原始值或派生值仍存在，谁能读取？ |

外部服务的文件访问不会继承客户端的文件规则。[执行与数据地图](../architecture/README.md)区分受保护 Host 及后代进程、独立 MCP 服务、浏览器和远端身份。工具声称已读取或阻止文件，不等于独立观察到该操作。

## 公开默认值不表示“只有工作区可读”

公开 Windows [DSH Candidate](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/dsh/windows/policy/candidate.yaml) 与 [OpenCode Candidate](https://github.com/finogeeks/finsafe/blob/c3013b2/integrations/opencode/windows/policy/candidate.yaml)声明 `filesystem_coverage.root: read_write`，同时列出特定拒绝、只读和兼容路径；网络为 `network.mode: host`。增加一条工作区授权不会缩小这个宽泛基线，默认受保护状态也不能证明 PII 检查已启用。

拒绝已列出的 `.ssh` 目录，不能证明复制到其他许可路径的合成凭据也被拒绝。文件规则也不能移除已经通过环境变量、用户消息或已登录服务会话提供的值。[默认值指南](../protection/defaults.md)维护这一基线；[文件访问指南](../protection/file-access.md)维护任务权限及各平台的激活方法。Windows Candidate/Effective 与 macOS/Linux 包装策略的格式和前提不同。

带日期记录说明了平台差异为什么必须保留：

| 已有记录／入口 | 观察到的文件行为 | 范围限制 |
| --- | --- | --- |
| [Windows，12 月 3 日](../reference/windows-verification-2026-12-03.md#run-与-self-confine-文件检查)，已安装 0.11.84，个人 CLI `run` 和 `self-confine` | 已准备的可写样例可操作；只读样例可读但覆盖／删除失败；已准备的拒绝路径读取失败 | 已有授权路径与主机核对；不代表所有路径、全部插件或真实 Agent 任务。受保护 Codex 0.152.0 在工具执行前认证失败 |
| [macOS，12 月 3 日](../reference/macos-verification-2026-12-03.md#通过-run-完成的-agent-文件与-host-network-检查)，macOS 26.6.1 arm64，v0.11.85 包／可执行文件 0.11.48 | Codex 0.152.0 经显式 host 网络 `run`／Seatbelt 读取参考文件，覆盖／删除及未声明敏感路径读取失败 | 仅此 Agent／文件路径；host 网络没有提供内容检查 |
| [Linux，12 月 3 日](../reference/linux-verification-2026-12-03.md#文件网络与进程检查)，同发行版／可执行文件 0.11.48，bubblewrap | 只读覆盖／删除失败；未声明目录和自定义合成凭据读取成功 | 特权 Docker linuxkit、模拟 amd64、Landlock 不可用；没有已认证 Agent。不代表原生 Linux 拒绝读取验收 |

同一 Linux 报告另行记录了原生 aarch64 **Docker** 中的 unix-workspace 调试可执行文件 **0.9.105** 与 Landlock ABI 8 试次，包括拒绝读取工作区外的自定义凭据样例。那是另一份二进制与环境，仍没有已认证 Agent 任务，不能升级公开 0.11.48 x64 的结论。

## 内容检查从请求开始，不从文件开始

[公开协议](../development/pii-protocol.html)选择支持的当前用户文本，或末尾工具结果及紧邻其前的 assistant 支持文本和参数。它不扫描磁盘，也不重扫全部会话历史。可读文件若没有进入模型请求，就不在此内容插件的视野内；这个文本契约也不解码或 OCR 图片、二进制附件。

在上述**源码推导的合成示例**中，[外部正则样例](https://github.com/finogeeks/finsafe/blob/c3013b2/pii-plugins/examples/redactor/src/lib.rs)遍历提供的片段，不因 user/tool 角色而跳过，默认将合成号码替换为 `110XXX123X`。这预测的是回调输出，不能证明实际模型接收。它是独立于内置检测器的外部格式样例，不验证日期或校验码。Chat Completions 工具结果映射支持改写；复杂 Anthropic 工具结果／thinking 映射尚不支持。有效编辑、改写权限和发送策略必须配合，见 [Inspector](../architecture/inspector.md)。

[12 月 7 日 Windows 0.11.87 演示报告](../reference/pii-delivery-2026-12-07.md#data-flow)使用程序提供的用户消息和本地模拟模型，没有进行文件读取／工具结果试次。Warn 和 Allow once 报告收到原文。D03/D09 返回 `block`/`rejected` 且无 `received` 事件，但交付判定仍为 `indeterminate`，符合情况为 `unresolved`：缺少独立接收证据及试次后的普通对照。这些观察不能证明真实 Agent 的文件到模型路径或 HTTPS 覆盖。

## 按数据的完整路径选择控制

对于假设的总结任务，只读输入和独立可写报告目录约束本地修改；支持的目标限制约束连接去向；内容动作与有效改写处理选定的出站文本；[远端账号权限](website-restrictions-and-disclosure.md)约束接收服务允许操作的资源。每项判断都需要明确平台、版本、入口和有效策略。

即使请求经过改写，原文仍可能存在于源文件、Agent 状态、输出文件或启用的 Inspector 留存中。告警或 Allow once 可以发送原文；单独的阻止响应不能证明接收端没有原文。已有操作方法和有范围的结果见[任务权限指南](../protection/file-access.md#task-permissions)、[记录指南](../protection/records.md)及[证据索引](../reference/verification.md)。配套的 [PII 文章](pii-detection-and-delivery.md)解释了交付声明需要什么证据。
