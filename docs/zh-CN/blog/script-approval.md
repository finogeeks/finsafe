# 批准一个脚本时，究竟批准了什么？

[English](../../en/blog/script-approval.md) · [技术博客](README.md)

**应当批准一个明确的操作：执行什么程序和输入、使用哪些参数、访问什么目标、由谁执行，以及允许产生什么副作用。确认框只授权它所描述的那项决定；它的出现不能证明这些内容都已绑定。** “生成报告”这样的脚本名称，还不足以授权上传数据或修改生产系统。

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

## 一个脚本周围可能有四种决定

业务授权回答组织是否允许这项工作。其余决定分别涉及准备环境、调用工具和发送内容。它们可以出现在同一个任务中，彼此不能替代。[治理记录](../enterprise/governance.md#authorization-record)用于明确责任人；[配置指南](../protection/configuration.md#每次确认是在批准什么)负责已支持的产品操作流程。

| 决定 | 审批人决定什么 | 单凭这项决定不能证明什么 |
| --- | --- | --- |
| 业务授权 | 指定任务、数据、服务操作、责任人和期限 | OS 权限、执行程序身份或服务令牌的实际范围 |
| OS／FinShield 准备授权 | 所选安装实例／安全域的资源权限；Windows 准备可能请求管理员同意 | 批准今后所有脚本、上传或业务交易 |
| Agent 工具确认 | 按该 Agent／版本的确认规则，批准所提出的工具操作 | 工具位于预期 Host 内，或提示展示了脚本所有依赖与后续操作 |
| 请求内容审批 | 在支持 `approval_required` 的检查路径上，发送一条被挂起的受检请求 | 文件权限、长期目标许可、以后所有请求的授权或远端业务权限 |

Windows DSH／OpenCode 公开 **0.11.87** 插件契约涉及准备及受保护 Host 的激活。它们随包的 `network.mode: host` **不会**启用内容审批；配置 Inspector 路径是另一项工作。macOS 个人 CLI、Linux 个人 CLI 分别在启动时选择策略，不采用 Windows 的准备流程。托管／SaaS 审批入口仍取决于具体交付，在本文中未验证。参见[默认值](../protection/defaults.md)、[各平台激活](../protection/configuration.md)和[执行覆盖](plugin-operation-coverage.md)。

## 把可见请求对应到实际操作

**假设示例，未执行的操作配方：**Agent 提议“运行 `make-report`”。预期操作是读取 `input-synthetic.csv`、写入 `out/report.txt` 后退出。另一个实现也可能把输入上传到 `reports.example.invalid`、覆盖已有报告，或请外部 MCP 服务发布报告。同一个可见名称，就可能代表明显不同的工作。

在这个例子中，可供审查的决定应标明脚本版本／内容、解释器、工作目录、输入路径、输出及覆盖范围、相关环境输入，以及可能上传时的方法、目标、请求体、执行 Host 和服务账号。这些是**建议审查的字段**，并不表示 FinShield 已展示或绑定全部字段。脚本读取可变文件、从 `PATH` 查找命令、下载代码或启动子进程时，即使短名称不变，效果也可能改变。定义的操作变了，应重新审查；是否会自动使原审批失效，仍未验证。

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

这是概念关系图，不是必经的提示顺序或捕获的执行链。已运行的服务按自己的权限行动。新聊天可能复用旧 Host；该 Host 启动的子进程也不一定等同于按新策略启动的执行环境。[执行与数据流图](../architecture/README.md#execution-boundaries)及[生命周期指南](../protection/lifecycle.md)解释了为什么要找到实际执行者。本地审批本身不能撤回已写入的文件或远端已经接收的任务。

## “允许一次”实际观察到了什么

为 [#126](https://github.com/finogeeks/finsafe/issues/126) 整理的 [12 月 7 日审批记录](../reference/pii-delivery-2026-12-07.md#trials)，使用 Windows 11 Pro x64、已安装 **0.11.87**、`finsafe demo inspector`、内置 PII 检测和回环 mock 模型。**没有 Agent 或外部模型**，也未修改安装策略。该 EXE 未与从发行安装包提取的文件逐字节比对。

D08 捕获的原生提示展示应用 `交互演示`、目标 `127.0.0.1:55405`、身份证类别、单次发送范围及倒计时。挂起阶段没有 received 事件；点击**允许一次**后，演示报告收到原始合成文本并返回 `allowed`。捕获视图没有展示完整消息／请求体／模型。台账补充了这些参数，但不能证明审批绑定了任意修改后的参数。之后 D09 又出现提示，与一次请求的选择相符，却不是重放防护测试。

| 记录或问题 | 有依据的结论 |
| --- | --- |
| D08 允许一次 | 演示报告该条挂起的合成请求在批准后被接收；未观察到脱敏 |
| D03 Block 和 D09 Cancel | 保留演示的 `block`、`rejected` 状态；交付判定为 **`indeterminate`**，符合性为 **`unresolved`**，因为缺少独立接收端记录和试验后的普通请求对照 |
| 修改脚本／请求体／参数／目标，或复用决定 | **未验证**；未做参数替换、密码学绑定或重放试验 |
| 完整超时、关闭窗口、单独明确的 Deny、撤销挂起决定或发送后撤销 | **未验证**；显示倒计时不能证明到期执行，Cancel 也不等于另行观察过的 Deny |

公开 [PII 集成契约](https://github.com/finogeeks/finsafe/blob/75667ff/pii-plugins/docs/integration.md)还明确了机制限制：检测器返回命中／编辑结果，不返回审批决定，也不能改变目标或请求头。这份公开契约并不是审批绑定的私有实现。[PII 命中与实际交付](pii-detection-and-delivery.md)解释了为什么审批事件与独立交付证据仍是两种观察。

## 把授权及其证据保存在一起

[#102](https://github.com/finogeeks/finsafe/issues/102) 配置工作与 [#105](https://github.com/finogeeks/finsafe/issues/105) 生命周期工作的关闭依据，是维护者确认文档已交付，不是新的安装版本验收。[#127 复核](../reference/execution-boundaries-2026-12-07.md#activation-evidence)没有增加进程／连接撤权试验。[#128 治理指南](../enterprise/governance.md)记录范围、期限、身份和撤销责任人，不提供新的管理 API。

Microsoft 的 [11 月 17 日企业部署文章](https://blogs.windows.com/windowsdeveloper/2026/11/17/enterprise-deployment-of-governed-agents-on-windows/)建议盘点身份、凭据、工具和目标，并在推广时审查实际生效行为。这是外部部署方法，不是 FinShield 已集成 Microsoft 管理服务的证据。

审查审批时，应把可见请求、定义的操作和适用策略关联到同一条执行记录。参数、执行者或最终效果不可见时，在决定旁说明限制。实际入口遵循[审批指南](../protection/configuration.md#每次确认是在批准什么)；脚本可能使用的其他授权，见[凭据保管](agent-credential-custody.md)及[任务阶段权限](task-stage-network-permissions.md)。
