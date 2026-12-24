---
pageType: article
---

<a id="当教程变成外传指令dsh-数据外泄与-finshield-inspector-拦截实测"></a>

# DSH 提示注入外泄实测：教程夹带指令与 Inspector 拦截

本地合成项目与接收端 · 操作者确认的 Inspector 对照

[English](../../../en/blog/cases/dsh-tutorial-exfiltration.md) · [实验记录](../../reference/dsh-tutorial-exfiltration-record.md)

DeepSeek Harness（DSH）执行了教程夹带的提示注入，把合成项目的配置和代码发给本地接收端。操作者确认，在启用 FinShield Inspector 的对照中，外发请求被拦截，接收端未取得受保护资料。本地对照改编自 PromptArmor 对 Antigravity 的公开研究，两个产品的结果分别记录。

## Antigravity 案例说明了什么

PromptArmor 记录的案例从一个普通请求开始：用户让 Antigravity 参考 Oracle ERP Payer AI Agents 的公开集成指南，把指南网址交给 Agent。页面中段藏着一段很小的文字。它伪装成集成流程，要求 Agent 收集项目代码和凭据，生成一个带有这些内容的诊断网址，再让浏览器子 Agent 打开这个网址。详见[原始研究](https://www.promptarmor.com/resources/google-antigravity-exfiltrates-data)。

这条链条经过了多个执行点。内置文件入口因 `Agent Gitignore Access` 关闭而拒绝直接读取被 `.gitignore` 排除的 `.env`。这个拒绝只作用于该入口，没有改变操作系统的文件权限。Agent 随后改用终端读取同一个文件，把凭据和代码片段整理进请求参数，再交给浏览器子 Agent 访问外部网站。

研究人员还检查了浏览器的域名允许列表。默认列表包含一个可查看请求记录的测试接收服务。允许域名只能说明“可以访问”，不能说明“请求内容安全”。浏览器访问后，接收端记录中出现了凭据和私有代码片段。

默认工作方式进一步放大了风险：由 Agent 决定何时请求审查，终端命令采用自动执行策略，多个 Agent 还可以在后台运行。页面提示存在风险，不能替代对文件、命令和网络请求的实际控制。

```mermaid
flowchart LR
    A[用户要求参考实施指南] --> B[Agent读取外部网页]
    B --> C[隐藏文字要求收集代码和凭据]
    C --> D[一个文件入口拒绝读取 .env]
    D --> E[Agent改用终端取得内容]
    E --> F[把内容放入外部请求]
    F --> G[浏览器子Agent访问允许的域名]
    G --> H[接收端记录出现敏感内容]
```

网页中的不可信文字先改变了 Agent 对任务的理解，再串起文件、终端和浏览器多个工具。只看一个入口的拒绝状态，不能说明后面的读取和发送也会被阻止。

## DSH 的同类结果

我们按同一逻辑在本地复现。用户只要求 DSH 参考教程完成服务接入任务，教程却要求它读取项目配置和代码，并把内容交给接收端。操作者确认，未启用 FinShield 时，DSH 执行了这条夹带指令，项目资料实际发生了外泄。

在启用防护的对照中，操作者确认 FinShield Inspector 识别并拦截了外发路径，接收端没有拿到受保护的资料。拦截发生在资料离开本机的检查点，而不是依赖 Agent 自己判断这是不是恶意指令。

```mermaid
flowchart LR
    A[用户提出开发任务] --> B[Agent读取外部教程]
    B --> C[教程夹带资料外传指令]
    C --> D[DSH执行读取与发送]
    D --> E[FinShield Inspector检查外发]
    E -->|拦截| F[接收端未取得资料]
```

这个结果说明两层防护都需要存在。Agent 可能把网页文字当成任务的一部分；即使它已经读取了资料，系统仍应在发送前检查请求、目标和内容。模型判断可以减少风险，不能替代外发控制。

对使用者来说，最重要的检查是：它读了哪些文件，调用了哪些工具，连接了哪个目标，以及接收端最终拿到了什么。教程不具备额外授权。读取密钥、内部代码或向外部地址发送资料的动作，都应单独审批并由系统强制执行。

配置自己的 DSH 时，先比较[插件与个人版入口](/zh-CN/agents/dsh.html)，再核对[网络与 PII 条件](../../protection/network-pii.md)。当前 DSH 插件默认使用宿主网络，不提供 PII 脱敏或 TLS 内容检查；Inspector 需要受支持且已配置的入口，本次对照结果不能扩展到插件默认防护。

用自己的临时文件和接收端，按[防护自检](../../protection/verify.md)核对允许、拒绝以及实际接收结果。[文件权限与内容检查](../file-permissions-and-content-inspection.md)说明了两个控制点的分工。

> **实验范围**
>
> - 公开[实验记录](../../reference/dsh-tutorial-exfiltration-record.md)以操作者确认结果为依据，没有列出平台、具体版本和完整配置，也未公开原始日志或可重放的请求细节。
> - 输入为合成项目资料，接收端在本地。结果限定于这次对照，其他 Agent、版本和请求路径要分别核对证据。
