# Agent 的凭据应该放在哪里？

[English](../../en/blog/agent-credential-custody.md) · [技术博客](README.md)

**在集成支持的前提下，把可重复使用的凭据交给明确的保管人，保存在工作负载无法读取的位置；只向任务提供所需服务访问，期限以任务需要为准。** 如果客户端必须拿到令牌，就应把它视为该客户端代码及覆盖的子进程可以使用的值。文件规则不能使已经传入的秘密消失。

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

## 分别决定谁能读取凭据、谁能使用权限

“安全存储”和“Agent 工作负载拿不到凭据”是两种性质。凭据存储可以保护持久化状态，同时仍向获准客户端返回令牌。一旦返回，客户端就能使用或复制它。代理可以保留秘密，代为执行获准请求，但代理运营方及其授权规则也因此成为可信系统的一部分。

下表是**设计建议**，不是 FinShield 的存储选项或部署配方。请在[治理记录](../enterprise/governance.md#authorization-record)中记下签发方、保管人、允许的服务操作、到期／撤销责任人和残留副本。

| 放置位置或访问方式 | 保管责任与权限范围 | 需要处理的残留风险 |
| --- | --- | --- |
| 凭据文件，包括项目配置 | 文件所有者控制位置、读取权限和备份；签发方控制令牌范围 | 获准读取者可以复制。只读限制修改，不限制披露。Git 历史、归档或输出可能留有副本 |
| 启动时传入环境变量 | 启动方／操作者选择接收进程及子进程环境；签发方控制令牌范围 | 工作负载能读取传入值，子进程可能继承。调试输出或上下文可能暴露它。移除启动设置不会擦除旧进程内存 |
| OS 凭据存储或受支持的秘密管理系统 | 存储所有者控制取用；客户端／helper 身份决定谁能申请秘密 | 静态存储保护不能证明工作负载不可见。若取用会返回原值，暴露点就转移到内存和后续使用 |
| 短期、有限范围的访问 | 身份提供方／签发方控制信任关系、受众、范围和到期；操作者控制谁能获取 | 到期前仍可能被滥用；已完成的远端操作和复制的输出可以在令牌到期后继续存在 |
| 可信代理在工作负载外注入凭据 | 代理运营方保管秘密，检查工作负载身份及获准请求；服务所有者控制接收账号 | 获准请求仍可能有害或泄露可读数据。绕过路径、重定向、响应及代理日志各需控制 |

Git 的[官方 helper 清单](https://git-scm.com/doc/credential-helpers)区分明文 `store`、内存 `cache`、Windows Credential Manager、macOS Keychain 和 Linux Secret Service helper。它们是 Git 机制，不是 FinShield 集成，也不代表各平台保证相同。GitHub 的 [OIDC 文档](https://docs.github.com/en/actions/concepts/security/openid-connect)说明了在**已配置信任关系的 GitHub Actions** 中，用工作负载身份换取短期云访问。这是由签发方控制访问的例子，不是 FinShield 提供的令牌服务。

## 看不到秘密，不等于服务权限已经受控

Cloudflare 的 [4 月 13 日沙箱授权文章](https://blog.cloudflare.com/sandbox-auth/)展示 outbound Worker 按沙箱身份选择秘密，在访问目标时注入，沙箱拿不到该秘密。这是**外部参考设计**。FinShield 凭据注入及对应的身份感知代理接口仍为**未验证**，见[交付状态盘点](../enterprise/governance.md#先确定已交付范围)。

```mermaid
flowchart LR
    W[不持有可复用秘密的不可信工作负载] --> Q[携带工作负载身份的请求]
    Q --> P[可信代理检查目标与操作]
    K[保管人持有服务凭据] --> P
    P --> S[接收服务检查账号权限]
    S --> R[获准效果与响应]
    R --> W
```

这是参考架构的概念图，不是 FinShield 请求路径。它分开了三个结论：工作负载无法读取凭据、代理允许某条请求、服务向该凭据身份授予某项操作。任何一项都不能推导另外两项。代理只检查主机名时，仍可能允许该主机上不需要的方法、路径或请求体。哪些记录能读、能改，最终仍取决于服务自己的权限。

**假设示例：**报告任务可以通过 `reports.example.invalid` 的 `GET /reports/demo` 读取合成台账。秘密保存在可信代理中；假设规则仅允许这个资源，服务账号也只有演示数据的只读权限。删除记录的请求应在代理处失败，同时不具备服务权限。这是建议的责任划分，不是已实现的端点、已交付规则或观察到的拒绝。即使是获准响应，其中的数据也可能被工作负载保存或发到别处。短期有效只能减少后续使用，不能收回这份响应。

## FinShield 公开默认值与记录能说明什么

复核的 Windows **0.11.87** [DSH Candidate](https://github.com/finogeeks/finsafe/blob/75667ff/integrations/dsh/windows/policy/candidate.yaml) 与 [OpenCode Candidate](https://github.com/finogeeks/finsafe/blob/75667ff/integrations/opencode/windows/policy/candidate.yaml) 含有明确的凭据目录例外规则、较宽的 `filesystem_coverage.root: read_write` 基线和 `network.mode: host`。[插件默认值](../protection/defaults.md)列出具体路径。这些输入不能证明某次安装的 Effective 策略，不能拒绝所有自定义秘密位置、移除传入的环境令牌，或约束已登录的外部服务。host 模式不会启用凭据代理或内容检查。

| 已有带日期证据 | 对保管问题的说明及限制 |
| --- | --- |
| [macOS，12 月 3 日](../reference/macos-verification-2026-12-03.md) | macOS 26.6.1 arm64、v0.11.85 包／可执行文件 0.11.48、显式 Seatbelt wrapper：观察到指定凭据文件拒绝。这是文件访问结果，不是存储／代理试验。Codex 0.152.0 host 网络任务不能证明秘密不可见；privacy-guard 入口发生 TLS 失败（`UnknownIssuer`） |
| [Linux，12 月 3 日](../reference/linux-verification-2026-12-03.md) | 特权 Docker linuxkit 中的公开 x64 可执行文件 0.11.48 缺少 Landlock／seccomp：工作区 `.env` 拒读生效，但未声明的自定义凭据文件可读。`self-confine` 关闭式失败。另行记录的 aarch64 0.9.105 结果不是本包验收 |
| [Windows PII 演示，12 月 7 日](../reference/pii-delivery-2026-12-07.md#data-flow) | 已安装 0.11.87 的本地 mock 模型演示，无 Agent／账号：采集文件保留了合成输入。这不测量产品留存、凭据存储或令牌注入。D03／D09 交付仍为 `indeterminate`，符合性为 `unresolved` |

[#127 复核](../reference/execution-boundaries-2026-12-07.md)整理了这些缺口，未新增试验。所引记录均不能证明 Windows、macOS 或 Linux 的凭据存储隔离或代理行为；托管／SaaS 的保管方式需要自己的交付契约。PII 脱敏不能证明任意认证头都被移除：公开[插件契约](https://github.com/finogeeks/finsafe/blob/75667ff/pii-plugins/docs/integration.md)只提供选定文本，不能让检测器修改请求头。

## 把清理交给对应授权的责任人

[数据流指南](../architecture/README.md#data-flows)连接了可读文件、工具结果、模型请求和留存记录。令牌复制进提示、日志、响应或工作区后，即使删除来源，仍需处理这些副本。相关路径启用原文留存时，留存与出站脱敏是不同问题；实际产品存储／删除仍受[记录指南](../protection/records.md)所述证据限制。

[#102 激活指南](../protection/configuration.md)与 [#105 生命周期指南](../protection/lifecycle.md#停止禁用撤销删除与卸载)区分了重启进程、删除文件、撤销 FinShield 授权及撤销第三方凭据。它们不能彼此包办。使用签发方已支持的范围、轮换及撤销控制，并为残留文件和服务侧效果指定责任人。[脚本审批](script-approval.md)应说明使用哪项访问授权；[阶段转换](task-stage-network-permissions.md)应重新考虑目标和凭据。
