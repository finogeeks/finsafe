---
pageType: article
---

<a id="批准一个脚本时究竟批准了什么"></a>

<a id="批准脚本时批准了什么"></a>

# Agent 脚本审批权限：“允许一次”批准了什么

[English](../../en/blog/script-approval.md)

Agent 工具确认按该 Agent 的规则允许提示中的操作；Windows 或 FinShield 准备流程授予所选安装的资源权限；Inspector 的“允许一次”则在受支持的检查路径上决定是否发送一条挂起请求。批准脚本前，要核对脚本内容、执行者、文件和服务账号，这些条件改变后，操作结果也可能改变。

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

使用[Codex CLI](../agents/codex.md)或[Claude Code CLI](../agents/claude.md)时，按对应 Windows 个人版指南接入，保留指南指定的 Agent 审批设置。使用[DSH](/zh-CN/agents/dsh.html)或[OpenCode](/zh-CN/agents/opencode.html)时，先选定插件或个人版，再通过[防护自检](../protection/verify.md)核对实际执行者、文件操作与涉及的接收端结果。

<a id="一个脚本周围可能有四种决定"></a>

## 这次是谁在批准什么？

| 在哪一层作决定 | 这次决定的范围 |
| --- | --- |
| 业务负责人 | 指定谁能处理哪些数据、操作哪项服务、授权到什么时候。系统权限和服务令牌的实际范围还要分别核对 |
| Windows或FinShield准备流程 | 为选中的安装实例和安全域准备资源权限，Windows可能要求管理员同意。以后要运行的脚本、上传或交易仍需按各自的规则审批 |
| Agent工具确认 | 由当前Agent和版本决定，批准提示里提出的工具操作。还要查工具实际在哪个Host执行，脚本会调用哪些依赖 |
| 请求内容审批 | 在支持`approval_required`的检查路径上，决定是否发送一条挂起的受检请求。文件权限、后续请求和接收服务的账号权限各有自己的规则 |

Windows上的DSH和OpenCode插件在公开的`0.11.87`版本中，需要准备权限并启动受保护的Host。随包的`network.mode: host`不会启动内容审批，使用Inspector要单独配置。macOS和Linux个人CLI在启动时选策略。托管版和SaaS采用什么审批入口，要查具体交付。[修改设置并生效](../protection/configuration.md) · [每次确认批准什么](../protection/configuration-fields.md#每次确认批准什么) · [插件默认防护](../protection/defaults.md)

<a id="把可见请求对应到实际操作"></a>

## 用一份报告对照脚本和提示

**假设示例。** Agent请求运行`make-report`。业务负责人只同意读取合成数据`input-synthetic.csv`，把报告写到`out/report.txt`后退出。若脚本还会覆盖旧报告、把输入上传到`reports.example.invalid`，或请外部MCP服务发布报告，就要重新确认这些操作

审批时可以问三个问题。这些是供人审查的内容，FinShield提示里实际展示和绑定了哪些参数，要看具体入口

- **运行的是什么？** 核对脚本版本或内容、解释器、工作目录和相关环境变量。脚本也可能读取会变的文件，从`PATH`找命令，下载代码或启动子进程
- **能改动什么？** 指定输入、输出、允许覆盖的文件。若要上传，还要核对请求方法、接收目标和请求体
- **谁来执行？** 找到实际执行Host和服务账号。操作范围改变时重新审查，先别假定系统会自动让旧审批失效

```mermaid
flowchart TD
    B[业务责任人允许明确的工作] --> R[可见工具请求]
    R --> A[Agent 按自身规则确认]
    A --> H[实际执行 Host 与所选策略]
    H --> L[本地读写及子进程]
    H --> E[使用自身身份的外部 MCP 或服务]
    H -. 仅覆盖的请求 .-> I[Inspector 内容决定]
    I --> S[接收服务授权及实际效果]
    E --> S
```

图中列的是可能参与一次操作的角色。提示出现的顺序取决于入口。新聊天可能沿用旧Host，旧Host启动了子进程，也要另外查子进程的策略。外部服务使用自己的权限。文件已经写入、远端任务已经被接收，取消本地批准无法直接撤回这些结果。[执行边界](../architecture/README.md#execution-boundaries) · [停止、升级与卸载](../protection/lifecycle.md) · [结束任务并检查子进程](../protection/lifecycle-stop.md)

<a id="允许一次实际观察到了什么"></a>

## “允许一次”发送了哪条请求？

Windows 11 Pro x64的D08记录使用已安装的FinShield `0.11.87`、`finsafe demo inspector`、内置PII检测和本机模拟模型。演示没有连接Agent或外部模型，也没有改安装策略。记录没有把可执行文件和发行安装包里的副本逐字节比对。[12月7日审批记录](../reference/pii-delivery-2026-12-07.md#trials)

D08提示显示应用`智安演示`、目标`127.0.0.1:55405`、身份证类别、单次发送和倒计时。请求挂起时，演示没有报告接收事件。点击“允许一次”后，演示报告收到了未经脱敏的合成原文，并返回`allowed`

| 想知道什么 | 已有记录回答了什么 |
| --- | --- |
| 审批是否绑定了全部参数？ | 截图里看不到完整消息、请求体和模型。台账列出了参数，试验没有替换参数、检查密码学绑定或重放请求。D09再次弹出提示，只与单次选择的行为相符 |
| 阻止或取消后，接收端拿到了什么？ | D03返回`block`，D09返回`rejected`。两次都缺少独立接收端记录和试验后的普通请求对照。交付判定为`indeterminate`，符合性为`unresolved` |
| 倒计时结束、关闭窗口或撤销会怎样？ | 记录只拍到了倒计时。没有完整超时、关窗、单独明确的Deny、撤销挂起决定或发送后撤销的试验 |

PII检测器返回命中或编辑结果。它不能作审批决定，也不能改目标和请求头。要查一条请求最终发出了什么，还要看接收结果。[PII插件契约](https://github.com/finogeeks/finsafe/blob/75667ff/pii-plugins/docs/integration.md) · [PII检测与实际交付](pii-detection-and-delivery.md)

<a id="把授权及其证据保存在一起"></a>

## 让决定能对应到一次执行

把可见请求、获准的操作、身份、期限、策略和实际结果记在一起。看不到参数、执行者或最终效果时，指出缺哪项。把第三方服务的权限和撤销责任也交给明确的负责人。[治理记录](../enterprise/governance.md#authorization-record) · [检查防护是否生效](../protection/verify.md)

微软的[企业部署说明](https://blogs.windows.com/windowsdeveloper/2026/11/17/enterprise-deployment-of-governed-agents-on-windows/)建议盘点身份、凭据、工具和目标，并检查部署后的实际行为。这是外部部署方法。现有[激活记录](../reference/execution-boundaries-2026-12-07.md#activation-evidence)也没有进程或连接的即时撤权试验。脚本能用哪个账号、下一阶段还能连哪里，分别见[Agent的凭据放在哪里](agent-credential-custody.md)和[依赖准备和任务执行的网络权限](task-stage-network-permissions.md)
