# 文档与文章合集清单

[English](../../en/reference/collection.md) · [技术博客](../blog/README.md) · [证据索引](verification.md)

用这份清单查找问题的规范答案、公开来源，以及需要更新的条件。它逐项对应 [#122](https://github.com/finogeeks/finsafe/issues/122) 的全部 50 项任务。文档交付可以包含明确的证据限制，不代表每项产品检查均已通过。

审阅日期为 2026 年 12 月 7 日（Asia/Shanghai），基于公开 main [25ecd0a](https://github.com/finogeeks/finsafe/tree/25ecd0a)。前 11 个工作包已交付，本清单补充 [#133](https://github.com/finogeeks/finsafe/issues/133) 的合集衔接工作，没有新增产品试验或运行时修改，也没有分期计划或用户反馈前置条件。

## 已交付内容与规范归属 {#delivery}

| 工作包／原任务 | 交付与归属 |
| --- | --- |
| [#123](https://github.com/finogeeks/finsafe/issues/123)：1–5 | [#134](https://github.com/finogeeks/finsafe/pull/134)：产品选择、架构与默认值 |
| [#124](https://github.com/finogeeks/finsafe/issues/124)：6、7、9–12 | [#135](https://github.com/finogeeks/finsafe/pull/135)：首次使用、任务权限、诊断与自检 |
| [#106](https://github.com/finogeeks/finsafe/issues/106)：8 | [#119](https://github.com/finogeeks/finsafe/pull/119)、[#121](https://github.com/finogeeks/finsafe/pull/121)：Agent 入口与兼容范围，保留[已接受的验证限制](https://github.com/finogeeks/finsafe/issues/106#issuecomment-7399756692) |
| [#125](https://github.com/finogeeks/finsafe/issues/125)：13–15、20 | [#136](https://github.com/finogeeks/finsafe/pull/136)：评估契约与证据映射；通用协议仍由 Arena 维护 |
| [#126](https://github.com/finogeeks/finsafe/issues/126)：16、17、37、39、40 | [#137](https://github.com/finogeeks/finsafe/pull/137)：带日期的 PII／审批台账及明确缺失的观察 |
| [#127](https://github.com/finogeeks/finsafe/issues/127)：18、19、38、41–43 | [#138](https://github.com/finogeeks/finsafe/pull/138)：工具、worktree、生效与指标证据审阅，仅交付文档 |
| [#128](https://github.com/finogeeks/finsafe/issues/128)：21–24 | [#139](https://github.com/finogeeks/finsafe/pull/139)：企业试点、验收与治理指引 |
| [#129](https://github.com/finogeeks/finsafe/issues/129)：25、30、33 | [#140](https://github.com/finogeeks/finsafe/pull/140)：PII、文件、目标许可三篇文章 |
| [#130](https://github.com/finogeeks/finsafe/issues/130)：26、28、35 | [#141](https://github.com/finogeeks/finsafe/pull/141)：插件、worktree、内置沙箱三篇文章 |
| [#131](https://github.com/finogeeks/finsafe/issues/131)：29、31、32 | [#142](https://github.com/finogeeks/finsafe/pull/142)：审批、凭据、任务阶段三篇文章 |
| [#132](https://github.com/finogeeks/finsafe/issues/132)：27、34、36 | [#143](https://github.com/finogeeks/finsafe/pull/143)：阻止、完成、企业决策三篇文章 |
| [#133](https://github.com/finogeeks/finsafe/issues/133)：44–50 | 本清单、公开来源映射、索引链接、发现输入与[静态审阅记录](#review) |

十二篇新文章解释问题；指南维护操作流程，架构页维护机制，带日期报告维护观察结果。原有 [AppContainer 文章](../blog/appcontainer-child-processes.md)、[Git Bash 文章](../blog/msys-git-bash-compatibility.md)及其 [AppContainer](appcontainer-child-process-experiments.md)、[Git Bash](msys-git-bash-experiments.md) 记录继续作为规范来源。#99–#105／#107 的基础指南和 #110／#111 的历史仍保留；#57／#85 的安装专项工作不在此重新分配。

## 完整任务清单 {#tasks}

来源代码 P、S1–S8 对应[公开来源映射](#public-sources)，E1–E6 对应[证据与限制](#evidence-limits)。来源解释方法或契约，只有适用记录才能支持已观察到的产品结果。下列每个中文页面都有实际存在的英文对应页。

| 任务／读者问题 | 规范答案 | 来源／证据 | 何时更新 |
| --- | --- | --- | --- |
| 1 — FinShield 适用于谁？ | [产品定位](../overview/README.md) | P, S1, S2 / E1–E3 | 目标任务、平台或交付变化 |
| 2 — 哪些能力已开启或可配置？ | [能力](../protection/README.md)、[默认值](../protection/defaults.md) | P / E1–E3, E6 | 随包输入或主机前提变化 |
| 3 — 哪个进程执行边界？ | [执行关系图](../architecture/README.md#execution-boundaries) | P, S8 / E4, E6 | Host、工具或外部服务路径变化 |
| 4 — 数据与凭据流向哪里？ | [数据关系图](../architecture/README.md#data-flows) | P, S2 / E5 | 请求选择或留存契约变化 |
| 5 — 哪种控制适合我的任务？ | [选择指南](../overview/README.md#choose-controls) | P, S1, S2 / E1–E3 | 所需范围或比较来源变化 |
| 6 — 首次演示能证明什么？ | [首次体验](../getting-started/demos.md) | P, S3 / E1–E3, E5 | 演示入口、对照或观察变化 |
| 7 — 任务需要哪些权限？ | [任务权限](../protection/file-access.md#task-permissions) | P / E1–E3 | 任务、受支持设置入口或路径范围变化 |
| 8 — 怎样接入这种 Agent 形态？ | [Agent 目录](../agents/README.md)、[兼容矩阵](../agents/compatibility.md) | P / E1–E4, E6 | Agent／平台版本、启动或登录变化 |
| 9 — 默认仍允许什么？ | [插件默认值](../protection/defaults.md) | P / E6 | Candidate、准备或受支持入口变化 |
| 10 — 网络与 PII 控制怎样衔接？ | [请求检查](../protection/network-pii.md#request-checks) | P, S2, S3 / E5 | 路径、TLS、解析器或动作变化 |
| 11 — 失败时从哪里排查？ | [首次使用排障](../getting-started/install.md#troubleshoot)、[记录](../protection/records.md) | P / E1–E3, E6 | 错误、恢复或诊断接口变化 |
| 12 — 怎样分别检查控制与 Agent 覆盖？ | [防护自检](../protection/verify.md) | P, S4, S7 / E1–E6 | 步骤、证据或受支持入口变化 |
| 13 — 怎样规划可比较的评估？ | [评估计划](../protection/verify.md#evaluation-plan) | S1, S4, S7 / E1–E4 | 威胁模型、对照或重复规则变化 |
| 14 — 证据支持哪种判定？ | [六种操作判定](../protection/verify.md#operation-verdicts) | S4, S7 / E5 | 判定契约或解释更正 |
| 15 — 结果记录必须包含什么？ | [证据包](../protection/verify.md#evidence-package) | S4, S7 / E1–E6 | 记录结构、产物或更正规则变化 |
| 16 — 观察到了哪些 PII 动作与交付？ | [带日期 PII 报告](pii-delivery-2026-12-07.md) | P, S3, S4 / E5 | 有新的限定检测器／格式／接收端证据 |
| 17 — 观察到了哪些审批状态？ | [PII 决策台账](pii-delivery-2026-12-07.md#trials) | P, S4 / E5 | 有单独的决策、到期或撤销证据 |
| 18 — 哪些兼容操作实际完成？ | [工具边界审阅](execution-boundaries-2026-12-07.md#tool-coverage) | P, S1 / E1–E4, E6 | 入口／版本或可归因工具证据变化 |
| 19 — 测量了哪些成本？ | [指标范围](execution-boundaries-2026-12-07.md#metric-scope) | S4, S7 / E1–E3, E6 | 定义的负载、样本或计时边界变化 |
| 20 — 哪条记录支持某项声明？ | [声明到记录映射](verification.md#claim-record-map) | S7 / E1–E6 | 声明、更正或缺失组合变化 |
| 21 — 怎样界定试点？ | [试点计划](../enterprise/README.md#pilot-plan) | P, S2, S6 / E6 | 人群、任务、责任或交付变化 |
| 22 — 试点验收要记录什么？ | [验收表](../enterprise/acceptance.md) | S4, S6, S7 / E1–E6 | 验收条件、失败或回退依据变化 |
| 23 — 谁负责授权与撤销？ | [授权记录](../enterprise/governance.md#authorization-record) | S2, S6 / E5, E6 | 身份、范围、期限或保管人变化 |
| 24 — 怎样运维与恢复策略？ | [策略生命周期](../enterprise/governance.md#policy-lifecycle) | P, S2, S6 / E6 | 受支持分发、生效或恢复方式变化 |
| 25 — PII 命中能证明未交付吗？ | [PII 命中与交付](../blog/pii-detection-and-delivery.md) | P, S3 / E5 | 检测／动作／接收证据更正 |
| 26 — 插件覆盖哪些操作？ | [插件覆盖](../blog/plugin-operation-coverage.md) | P, S8 / E4, E6 | Host、原生工具、MCP 或请求路径变化 |
| 27 — 操作真的被阻止了吗？ | [阻止证据](../blog/sandbox-block-evidence.md) | S4, S7 / E1–E6 | 尝试、对照或目标观察变化 |
| 28 — worktree 能保护主仓库吗？ | [Worktree 边界](../blog/worktree-protection-boundaries.md) | S5, S8 / E6 | Git 共享规则或成对隔离证据变化 |
| 29 — 脚本审批授权了什么？ | [脚本审批](../blog/script-approval.md) | P, S6 / E5, E6 | 可见绑定、参数或决策证据变化 |
| 30 — 文件与内容检查怎样配合？ | [文件与检查](../blog/file-permissions-and-content-inspection.md) | P, S3 / E1–E3, E5 | 读取、工具结果或出站文本覆盖变化 |
| 31 — 凭据应该放在哪里？ | [凭据保管](../blog/agent-credential-custody.md) | P, S2, S8 / E6 | 保管人、服务权限或已交付代理变化 |
| 32 — 准备与执行需要相同网络权限吗？ | [任务阶段权限](../blog/task-stage-network-permissions.md) | P, S2, S6 / E6 | 阶段需求或已测生效范围变化 |
| 33 — 网站限制能防止泄露吗？ | [目标与泄露](../blog/website-restrictions-and-disclosure.md) | P, S2 / E2, E5 | 目标、载荷或接收身份变化 |
| 34 — Agent 的任务实际完成了吗？ | [任务完成证据](../blog/agent-task-completion.md) | S4, S7 / E1–E6 | 目标效果或评估者观察变化 |
| 35 — 内置沙箱还可能遗漏什么？ | [内置沙箱边界](../blog/built-in-sandbox-boundaries.md) | S1, S8 / E1–E3, E6 | 厂商文档、版本或所选路径变化 |
| 36 — 防护是否适合组织使用？ | [企业准入](../blog/enterprise-protection-readiness.md) | S4, S6 / E1–E6 | 安全、有用输出、例外或恢复变化 |
| 37 — 已有哪些真实 Agent 请求证据？ | [PII 覆盖缺口](pii-delivery-2026-12-07.md) | P, S3, S4 / E1–E3, E5 | 实际模型请求体被观察到 |
| 38 — 哪条文件／Shell／子进程／MCP 路径已测？ | [工具归因](execution-boundaries-2026-12-07.md#tool-coverage) | P, S8 / E4, E6 | 新的工具调用及目标效果有记录 |
| 39 — 审批前后发生了什么？ | [决策试次](pii-delivery-2026-12-07.md#trials) | S4 / E5 | 新增独立目标检查或决策记录 |
| 40 — 同一合成标记在哪些位置可见？ | [PII 报告](pii-delivery-2026-12-07.md)、[数据图](../architecture/README.md#data-flows) | P, S3 / E5 | 输入／工具／模型／留存观察可用 |
| 41 — 共享 worktree 元数据是否隔离？ | [Worktree 证据](execution-boundaries-2026-12-07.md#worktree-evidence) | S5, S8 / E6 | 无害的成对元数据试验补齐证据 |
| 42 — 策略变更何时生效？ | [生效范围](../protection/configuration.md#activation-scope) | P, S2 / E2, E3, E6 | 新旧 Host、子进程或连接证据变化 |
| 43 — 哪些固定任务支持比较？ | [评估计划](../protection/verify.md#evaluation-plan)、[指标审阅](execution-boundaries-2026-12-07.md#metric-scope) | S4, S7 / E1–E4, E6 | 任务、条件、排除项或样本变化 |
| 44 — 完整内容清单在哪里？ | [本清单](#tasks) | P / [交付映射](#delivery) | 任一任务或规范归属变化 |
| 45 — 每个页面借鉴了哪些原始来源？ | [公开来源映射](#public-sources) | P, S1–S8 | 来源、借鉴方法或范围变化 |
| 46 — 解释、操作与记录怎样衔接？ | [阅读路径](../blog/README.md#reading-paths)、[证据索引](verification.md) | P / E1–E6 | 规范归属或相关记录变化 |
| 47 — 从哪里发现合集？ | [首页](../README.md)、[博客目录](../blog/README.md) | P / [静态审阅](#review) | 已批准合集内容变化；限制精选数量 |
| 48 — 两种语言事实是否一致？ | [审阅记录](#review) | P / 成对规范页面 | 标题、参与者、版本、数字、示例或限制变化 |
| 49 — 发现导出是否对应真实译文？ | [网站维护](../../site/README-zh.md) | P / 生成产物静态检查 | 路由、摘要、canonical 或译文变化 |
| 50 — 合集审计实际检查了什么？ | [审阅记录](#review) | P / 构建与静态结果 | 来源、术语、链接或导航变化 |

## 公开原始来源映射 {#public-sources}

以下均为公开参考资料，不是私有阅读笔记。任务行把每份文档或文章对应到来源。复用结论前先读原文及页面就近引用；外部演示与建议不能证明 FinShield 行为。

| 代码／原始来源 | 可复用方法与限制 |
| --- | --- |
| P — [网站公开输入与归属](../../site/README-zh.md)、[写作流程](https://github.com/finogeeks/finsafe/blob/25ecd0a/skills/finsafe-write-docs/SKILL.md) | 规范双语源、审阅摘要与生成发现。产品源码／契约引用继续固定在使用它的页面；源码可用不等于安装验收。 |
| S1 — [Kudelski 沙箱比较](https://kudelskisecurity.com/research/sandboxing-coding-agents) | 比较范围、网络、凭据与运维工作。其短期 Linux 评估未做逃逸测试或安全审计，评分与排名不能移用于 FinShield。 |
| S2 — [Cloudflare Sandbox auth](https://blog.cloudflare.com/sandbox-auth/) | 分开身份、出站授权与凭据保管。Worker 注入及动态规则是外部设计，不是 FinShield 已交付的代理或热更新接口。 |
| S3 — [Petros Savvakis：测量 PII 层](https://www.petrostechchronicles.com/blog/How_I_Measured_The_PII_Layer) | 按语言与上下文检查实际变换后的值及普通内容错误。其 Presidio／希腊税号结果不是 FinShield 检测准确率。 |
| S4 — [Sorami OpenShell v0.1.2 评估](https://sorami.com.au/research/nvidia-openshell-agent-sandbox-test/) | 预先定义对照，关联逐试次接收端证据并保留偏差。其 Apple Silicon microVM 结果与重复试验不是对 FinShield 的独立复现。 |
| S5 — [Fletch worktree 文章](https://fletch.sh/blog/git-worktrees-vs-clones-for-ai-agents/) | 追问哪些共享 Git 状态仍可写。机制以 S8 官方手册为准，不把其演示或计时移用于 FinShield。 |
| S6 — [Microsoft 企业部署指引](https://blogs.windows.com/windowsdeveloper/2026/11/17/enterprise-deployment-of-governed-agents-on-windows/) | 盘点负载、制定最小策略、限制推广范围并规划恢复。不证明 FinShield 已接入 Intune、Entra、Defender 或 Purview。 |
| S7 — [Arena 手工协议](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/docs/evaluation-protocol.md)与[记录模板](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/templates/evaluation-record.yaml) | 规范通用判定、证据与更正契约。FinShield 专属映射保留在自检中，旧摘要不会因此获得缺失的原始记录。 |
| S8 — 官方机制与入口契约 | [Git worktree](https://git-scm.com/docs/git-worktree)、[仓库布局](https://git-scm.com/docs/gitrepository-layout)、[凭据助手](https://git-scm.com/doc/credential-helpers)、[Claude 本地沙箱文档](https://code.claude.com/docs/en/sandboxing)，以及 [AppContainer 记录](appcontainer-child-process-experiments.md)、[Git Bash 记录](msys-git-bash-experiments.md)、[工具审阅](execution-boundaries-2026-12-07.md)中固定的公开 Agent／OS 来源。机制文档与已测工具覆盖分开；滚动厂商文档需要新的带日期审阅。 |

## 必须随声明保留的证据与限制 {#evidence-limits}

| 代码／记录归属 | 保留的范围、失败与证据缺口 |
| --- | --- |
| E1 — [Windows 12 月 3 日](windows-verification-2026-12-03.md) | 已安装 0.11.84 的文件／资源／负载结果；受保护 Codex 0.152.0 在工具前认证失败；CPU 上限未启用。单独的 0.11.85 演示／准备观察不是 0.11.87 Agent 验收。 |
| E2 — [macOS 12 月 3 日及后续](macos-verification-2026-12-03.md) | v0.11.85 压缩包／可执行版本 0.11.48；特定 Codex host 网络任务与 shell 检查。privacy-guard TLS 失败，Hermes／Claude 登录、审计与子进程清理限制保留。成功 Codex 条件披露了绕过 Agent 自身沙箱／审批，不推断为普通确认流程验收。 |
| E3 — [Linux 12 月 3 日及后续](linux-verification-2026-12-03.md) | 特权 Docker linuxkit 中公开 x64 0.11.48 允许未声明自定义路径读取；无 Landlock，`self-confine` 失败关闭。独立 aarch64 0.9.105 结果不能修复它。保留 cgroup 启动失败及清理残留；无 Linux Agent LLM 验收。 |
| E4 — [AppContainer](appcontainer-child-process-experiments.md) 与 [Git Bash](msys-git-bash-experiments.md) | Windows 0.11.72 兼容记录：分别为 29 个机制／六条入口流程、69 项功能检查。保留 0.11.65 准备失败、超时、Bash 异常及不同 DLL／授权条件。MCP 初始化不是工具调用，功能总数不是防护分数。 |
| E5 — [12 月 7 日 PII／审批台账](pii-delivery-2026-12-07.md#trials) | 仅已安装 Windows 0.11.87 本机 HTTP 演示。D03／D09 保留 `block`／`rejected`，交付 `indeterminate`、符合性 `unresolved`。D08 在“允许一次”后报告原文接收；提示应用名为 `智安演示`、目标为 `127.0.0.1:55405`。没有独立旁路／阻止后正常对照、真实 Agent 模型请求体、HTTPS、完整到期／关闭／撤销、准确率语料或产品留存验收。 |
| E6 — [12 月 7 日工具／生效／指标审阅](execution-boundaries-2026-12-07.md)、[缺失试验索引](verification.md#待补验证) | 公开 0.11.87 契约审阅未新增试验。共享 worktree 隔离、通用原生／MCP 覆盖、连接撤销／延迟、固定正常任务完成率与操作人成本仍未验证。定义的 1 MiB 启动／文件测量是独立负载，不是通用开销。托管／SaaS 需要自己的交付契约与证据。 |

[声明到记录映射](verification.md#claim-record-map)维护详细解释及更正链。#111 按重复跟踪关闭、#110 按维护者要求关闭，都不是新验证。旧结果保留原版本；证据变化时添加新的带日期记录。合集完成、PR 合并和站点构建均不能代替产品验收。

## 合集审阅——2026 年 12 月 7 日 {#review}

审阅使用公开 main 25ecd0a、已链接的合并交付与已有公开证据。保留七个导航栏目、首页一张精选实验卡片、全部十四对文章及原有归属。交叉链接把问题对应到操作流程、机制和记录，任务／来源表提供更新条件。

双语审阅覆盖本清单链接的 42 对规范页面，核对标题、参与者、示例、版本字符串、数字、结论与限制。字面比较的差异另做语义审阅：本地化占位符、中文标点与重复解释不属于事实不一致。十四对文章的产品／Agent 版本集合一致；D03／D09、D08 原始应用名、历史失败与独立二进制来源继续可见。

实际文档检查：

- 使用 Node.js 24.22.1，`npm ci` 通过，报告五项已有依赖问题（两项低、两项中、一项高）；依赖未变更。
- `npm run check` 通过：14 项内容准备／分类测试、生产构建、168 个生成 HTML 页面、本地链接／资源／锚点、canonical 与双向语言元数据、JSON-LD、sitemap／robots、机器目录和公开站点验收，包括损坏产物拒绝检查。
- 静态 HTML 审阅核对首页、博客、参考与合集链接，全部十四对文章，共享的七栏目侧栏，可见的对应语言链接与发现导出。新增清单检查保留顺序完整的 50 项任务、全部文章归属及更正后的证据限制。英文 Git Bash 卡片补明 WorkBuddy 的 CodeBuddy 内核，与中文卡片一致，不声称完整 WorkBuddy 桌面验收。
- `git diff --check` 通过，生成产物不进入变更。

本次不测试浏览器交互、响应式版式、客户端语言切换、部署、线上 URL、搜索收录或 AI 引用。不运行产品、Agent、沙箱、原生提示、性能或界面试验，不修改产品配置；上述证据缺口仍未验证。
