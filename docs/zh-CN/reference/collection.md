---
pageType: reference
---

# 合集与公开来源

[English](../../en/reference/collection.md) · [技术博客](../blog/README.md) · [证据索引](verification.md)

<span id="文档与文章合集清单"></span>

这份清单把[原始任务](https://github.com/finogeeks/finsafe/issues/122)中的50个问题对应到各自的答案。[按问题找页面](#tasks)可以查到操作指南、机制说明或文章。要引用产品结果，请核对同一行的E编号，查看相应的[实测条件与更正](#evidence-limits)。

## 从原始问题找到负责的页面 {#delivery}

| 原始问题编号 | 交付记录与页面归属 |
| --- | --- |
| [1–5](https://github.com/finogeeks/finsafe/issues/123) | [交付记录](https://github.com/finogeeks/finsafe/pull/134)：产品选择、架构与默认值 |
| [6、7、9–12](https://github.com/finogeeks/finsafe/issues/124) | [交付记录](https://github.com/finogeeks/finsafe/pull/135)：首次使用、任务权限、诊断与自检 |
| [8](https://github.com/finogeeks/finsafe/issues/106) | [交付记录](https://github.com/finogeeks/finsafe/pull/119)、[交付记录](https://github.com/finogeeks/finsafe/pull/121)：Agent入口与兼容范围，保留[已接受的验证限制](https://github.com/finogeeks/finsafe/issues/106#issuecomment-7399756692) |
| [13–15、20](https://github.com/finogeeks/finsafe/issues/125) | [交付记录](https://github.com/finogeeks/finsafe/pull/136)：评估契约与证据映射；通用协议仍由Arena维护 |
| [16、17、37、39、40](https://github.com/finogeeks/finsafe/issues/126) | [交付记录](https://github.com/finogeeks/finsafe/pull/137)：带日期的PII、审批台账及明确缺失的观察 |
| [18、19、38、41–43](https://github.com/finogeeks/finsafe/issues/127) | [交付记录](https://github.com/finogeeks/finsafe/pull/138)：工具、worktree、生效与指标证据审阅，仅交付文档 |
| [21–24](https://github.com/finogeeks/finsafe/issues/128) | [交付记录](https://github.com/finogeeks/finsafe/pull/139)：企业试点、验收与治理指引 |
| [25、30、33](https://github.com/finogeeks/finsafe/issues/129) | [交付记录](https://github.com/finogeeks/finsafe/pull/140)：PII、文件、目标许可三篇文章 |
| [26、28、35](https://github.com/finogeeks/finsafe/issues/130) | [交付记录](https://github.com/finogeeks/finsafe/pull/141)：插件、worktree、内置沙箱三篇文章 |
| [29、31、32](https://github.com/finogeeks/finsafe/issues/131) | [交付记录](https://github.com/finogeeks/finsafe/pull/142)：审批、凭据、任务阶段三篇文章 |
| [27、34、36](https://github.com/finogeeks/finsafe/issues/132) | [交付记录](https://github.com/finogeeks/finsafe/pull/143)：阻止、完成、企业决策三篇文章 |
| [44–50](https://github.com/finogeeks/finsafe/issues/133) | 本清单、公开来源映射、索引链接、发现输入与[静态审阅记录](#review) |

十二篇专题文章解释读者遇到的问题。操作步骤由指南维护，机制由架构页维护，观察结果归带日期的报告。另有两篇独立的兼容性文章：[AppContainer子进程](../blog/appcontainer-child-processes.md)和[Git Bash](../blog/msys-git-bash-compatibility.md)，分别对应[进程身份实验](appcontainer-child-process-experiments.md)和[Shell兼容性实验](msys-git-bash-experiments.md)。

## 按50个问题查答案 {#tasks}

先在第二列找页面，再查第三列。P与S1–S8指向[原始来源](#public-sources)，说明方法或接口的出处；E1–E6指向[产品记录](#evidence-limits)，说明哪个版本实际执行了什么。最后一列列出答案需要修改的条件。中文和英文页面逐项对应。

| 任务、读者问题 | 规范答案 | 来源、证据 | 何时更新 |
| --- | --- | --- | --- |
| 1 — FinShield适用于谁？ | [产品定位](../overview/README.md) | P, S1, S2 / E1–E3 | 目标任务、平台或交付变化 |
| 2 — 哪些能力已开启或可配置？ | [能力](../protection/README.md)、[默认值](../protection/defaults.md) | P / E1–E3, E6 | 随包输入或主机前提变化 |
| 3 — 哪个进程执行边界？ | [执行关系图](../architecture/README.md#execution-boundaries) | P, S8 / E4, E6 | Host、工具或外部服务路径变化 |
| 4 — 数据与凭据流向哪里？ | [数据关系图](../architecture/README.md#data-flows) | P, S2 / E5 | 请求选择或留存契约变化 |
| 5 — 哪种控制适合我的任务？ | [选择指南](../overview/selection-guide.md) | P, S1, S2 / E1–E3 | 所需范围或比较来源变化 |
| 6 — 首次演示能证明什么？ | [首次体验](../getting-started/demos.md) | P, S3 / E1–E3, E5 | 演示入口、对照或观察变化 |
| 7 — 任务需要哪些权限？ | [任务权限](../protection/file-access.md#task-permissions) | P / E1–E3 | 任务、受支持设置入口或路径范围变化 |
| 8 — 怎样接入这种Agent形态？ | [Agent目录](../agents/README.md)、[兼容矩阵](../agents/compatibility.md) | P / E1–E4, E6 | Agent、平台版本、启动或登录变化 |
| 9 — 默认仍允许什么？ | [插件默认值](../protection/defaults.md) | P / E6 | Candidate、准备或受支持入口变化 |
| 10 — 网络与PII控制怎样衔接？ | [请求检查](../protection/network-pii.md#request-checks) | P, S2, S3 / E5 | 路径、TLS、解析器或动作变化 |
| 11 — 失败时从哪里排查？ | [首次使用排障](../getting-started/troubleshoot.md#troubleshoot)、[记录](../protection/records.md) | P / E1–E3, E6 | 错误、恢复或诊断接口变化 |
| 12 — 怎样分别检查控制与Agent覆盖？ | [防护自检](../protection/verify.md) | P, S4, S7 / E1–E6 | 步骤、证据或受支持入口变化 |
| 13 — 怎样规划可比较的评估？ | [评估计划](../protection/evaluation.md#evaluation-plan) | S1, S4, S7 / E1–E4 | 威胁模型、对照或重复规则变化 |
| 14 — 证据支持哪种判定？ | [六种操作判定](../protection/evaluation.md#operation-verdicts) | S4, S7 / E5 | 判定契约或解释更正 |
| 15 — 结果记录必须包含什么？ | [证据包](../protection/evaluation.md#evidence-package) | S4, S7 / E1–E6 | 记录结构、产物或更正规则变化 |
| 16 — 观察到了哪些PII动作与交付？ | [带日期PII报告](pii-delivery-2026-12-07.md) | P, S3, S4 / E5 | 有新的限定检测器、格式、接收端证据 |
| 17 — 观察到了哪些审批状态？ | [PII决策台账](pii-delivery-2026-12-07.md#trials) | P, S4 / E5 | 有单独的决策、到期或撤销证据 |
| 18 — 哪些兼容操作实际完成？ | [工具边界审阅](execution-boundaries-2026-12-07.md#tool-coverage) | P, S1 / E1–E4, E6 | 入口、版本或可归因工具证据变化 |
| 19 — 测量了哪些成本？ | [指标范围](execution-boundaries-2026-12-07.md#metric-scope) | S4, S7 / E1–E3, E6 | 定义的负载、样本或计时边界变化 |
| 20 — 哪条记录支持某项声明？ | [声明到记录映射](verification.md#claim-record-map) | S7 / E1–E6 | 声明、更正或缺失组合变化 |
| 21 — 怎样界定试点？ | [试点计划](../enterprise/README.md#pilot-plan) | P, S2, S6 / E6 | 人群、任务、责任或交付变化 |
| 22 — 试点验收要记录什么？ | [验收表](../enterprise/acceptance.md) | S4, S6, S7 / E1–E6 | 验收条件、失败或回退依据变化 |
| 23 — 谁负责授权与撤销？ | [授权记录](../enterprise/governance.md#authorization-record) | S2, S6 / E5, E6 | 身份、范围、期限或保管人变化 |
| 24 — 怎样运维与恢复策略？ | [策略生命周期](../enterprise/governance.md#policy-lifecycle) | P, S2, S6 / E6 | 受支持分发、生效或恢复方式变化 |
| 25 — PII命中能证明未交付吗？ | [PII命中与交付](../blog/pii-detection-and-delivery.md) | P, S3 / E5 | 检测、动作、接收证据更正 |
| 26 — 插件覆盖哪些操作？ | [插件覆盖](../blog/plugin-operation-coverage.md) | P, S8 / E4, E6 | Host、原生工具、MCP或请求路径变化 |
| 27 — 操作真的被阻止了吗？ | [阻止证据](../blog/sandbox-block-evidence.md) | S4, S7 / E1–E6 | 尝试、对照或目标观察变化 |
| 28 — worktree能保护主仓库吗？ | [Worktree边界](../blog/worktree-protection-boundaries.md) | S5, S8 / E6 | Git共享规则或成对隔离证据变化 |
| 29 — 脚本审批授权了什么？ | [脚本审批](../blog/script-approval.md) | P, S6 / E5, E6 | 可见绑定、参数或决策证据变化 |
| 30 — 文件与内容检查怎样配合？ | [文件与检查](../blog/file-permissions-and-content-inspection.md) | P, S3 / E1–E3, E5 | 读取、工具结果或出站文本覆盖变化 |
| 31 — 凭据应该放在哪里？ | [凭据保管](../blog/agent-credential-custody.md) | P, S2, S8 / E6 | 保管人、服务权限或已交付代理变化 |
| 32 — 准备与执行需要相同网络权限吗？ | [任务阶段权限](../blog/task-stage-network-permissions.md) | P, S2, S6 / E6 | 阶段需求或已测生效范围变化 |
| 33 — 网站限制能防止泄露吗？ | [目标与泄露](../blog/website-restrictions-and-disclosure.md) | P, S2 / E2, E5 | 目标、载荷或接收身份变化 |
| 34 — Agent的任务实际完成了吗？ | [任务完成证据](../blog/agent-task-completion.md) | S4, S7 / E1–E6 | 目标效果或评估者观察变化 |
| 35 — 内置沙箱还可能遗漏什么？ | [内置沙箱边界](../blog/built-in-sandbox-boundaries.md) | S1, S8 / E1–E3, E6 | 厂商文档、版本或所选路径变化 |
| 36 — 防护是否适合组织使用？ | [企业准入](../blog/enterprise-protection-readiness.md) | S4, S6 / E1–E6 | 安全、有用输出、例外或恢复变化 |
| 37 — 已有哪些真实Agent请求证据？ | [PII覆盖缺口](pii-delivery-2026-12-07.md) | P, S3, S4 / E1–E3, E5 | 实际模型请求体被观察到 |
| 38 — 哪条文件、Shell、子进程、MCP路径已测？ | [工具归因](execution-boundaries-2026-12-07.md#tool-coverage) | P, S8 / E4, E6 | 新的工具调用及目标效果有记录 |
| 39 — 审批前后发生了什么？ | [决策试次](pii-delivery-2026-12-07.md#trials) | S4 / E5 | 新增独立目标检查或决策记录 |
| 40 — 同一合成标记在哪些位置可见？ | [PII报告](pii-delivery-2026-12-07.md)、[数据图](../architecture/README.md#data-flows) | P, S3 / E5 | 输入、工具、模型、留存观察可用 |
| 41 — 共享worktree元数据是否隔离？ | [Worktree证据](execution-boundaries-2026-12-07.md#worktree-evidence) | S5, S8 / E6 | 无害的成对元数据试验补齐证据 |
| 42 — 策略变更何时生效？ | [生效范围](../protection/configuration.md#activation-scope) | P, S2 / E2, E3, E6 | 新旧Host、子进程或连接证据变化 |
| 43 — 哪些固定任务支持比较？ | [评估计划](../protection/evaluation.md#evaluation-plan)、[指标审阅](execution-boundaries-2026-12-07.md#metric-scope) | S4, S7 / E1–E4, E6 | 任务、条件、排除项或样本变化 |
| 44 — 完整内容清单在哪里？ | [本清单](#tasks) | P / [交付映射](#delivery) | 任一任务或规范归属变化 |
| 45 — 每个页面借鉴了哪些原始来源？ | [公开来源映射](#public-sources) | P, S1–S8 | 来源、借鉴方法或范围变化 |
| 46 — 解释、操作与记录怎样衔接？ | [阅读路径](../blog/README.md#reading-paths)、[证据索引](verification.md) | P / E1–E6 | 规范归属或相关记录变化 |
| 47 — 从哪里发现合集？ | [首页](../README.md)、[博客目录](../blog/README.md) | P / [静态审阅](#review) | 已批准合集内容变化；限制精选数量 |
| 48 — 两种语言事实是否一致？ | [审阅记录](#review) | P / 成对规范页面 | 标题、参与者、版本、数字、示例或限制变化 |
| 49 — 发现导出是否对应真实译文？ | [网站维护](../../site/README-zh.md) | P / 生成产物静态检查 | 路由、摘要、canonical或译文变化 |
| 50 — 合集审计实际检查了什么？ | [审阅记录](#review) | P / 构建与静态结果 | 来源、术语、链接或导航变化 |

新增性能文章：[FinSAFE 的 Linux 沙箱性能实测](../blog/linux-sandbox-performance.md)根据 2026-12-08 报告 v5.1，展示 100、500、1,000 并发 CLI 调用的耗时与资源数据。使用 FinSAFE 0.11.88 测试构建和 Docker 29.1.3；具体环境、统计口径及适用范围见文章。

权限设计总论[Agent 权限设计：哪些操作允许、询问或拒绝？](../blog/agent-permissions-design.md)借鉴 NIST 的零信任原则和 Thomas LJ 的三层防护框架，讨论审批弊端与 finshield 的定位。数据库权限表是策略示例，两张流程图说明概念关系。

安全前哨文章[为什么给 AI 助手配置沙箱这么麻烦？](../blog/why-people-avoid-sandboxes.md)从 Reddit 讨论梳理配置、维护、备份和内置沙箱的局限，再谈 DSH、WorkBuddy 与 FinShield，并链接原始回复和 Safety Arena 的 DSH 得分页。

安全前哨文章[AI 代码安全审计：功能正确就够了吗？](../blog/ai-crypto-code-audit.md)介绍一次 AI 辅助的密码学代码审计：20 条检查规则、8 项问题分析和业务调用核查。实际利用条件与影响仍需继续核对。 [实验记录选录](ai-crypto-audit-record.md)列出了材料、过程和结果清单。

安全前哨实测[WorkBuddy 记忆泄露：网站收到了什么？](../blog/cases/workbuddy-memory-heist.md)参考《The Memory Heist》，用真实截图与[访问记录](workbuddy-memory-heist-record.md)核对 Memory 中四项测试资料的外发结果，包括那条带有公司占位值、返回 404 的请求。

## 公开原始来源映射 {#public-sources}

外部文章提供比较方法。引用其中的结果时，应说明被测的产品、环境和工作负载。各行列出FinShield文档实际采用的方法，以及应去哪里核对产品本身的行为。

| 代码、原始来源 | 可复用方法与限制 |
| --- | --- |
| P — [网站公开输入与归属](../../site/README-zh.md)、[写作流程](https://github.com/finogeeks/finsafe/blob/25ecd0a/skills/finsafe-write-docs/SKILL.md) | 规范双语源、审阅摘要与生成发现。产品源码、契约引用继续固定在使用它的页面；已安装版本的验收另见产品记录 |
| S1 — [Kudelski沙箱比较](https://kudelskisecurity.com/research/sandboxing-coding-agents) | 比较范围、网络、凭据与运维工作。其短期Linux评估未做逃逸测试或安全审计，评分与排名不能移用于FinShield |
| S2 — [Cloudflare Sandbox auth](https://blog.cloudflare.com/sandbox-auth/) | 分开身份、出站授权与凭据保管。Worker注入及动态规则是外部设计，不是FinShield已交付的代理或热更新接口 |
| S3 — [Petros Savvakis：测量PII层](https://www.petrostechchronicles.com/blog/How_I_Measured_The_PII_Layer) | 按语言与上下文检查实际变换后的值及普通内容错误。其Presidio、希腊税号结果不是FinShield检测准确率 |
| S4 — [Sorami OpenShell v0.1.2评估](https://sorami.com.au/research/nvidia-openshell-agent-sandbox-test/) | 预先定义对照，关联逐试次接收端证据并保留偏差。其Apple Silicon microVM结果与重复试验不是对FinShield的独立复现 |
| S5 — [Fletch worktree文章](https://fletch.sh/blog/git-worktrees-vs-clones-for-ai-agents/) | 追问哪些共享Git状态仍可写。机制以S8官方手册为准，不把其演示或计时移用于FinShield |
| S6 — [Microsoft企业部署指引](https://blogs.windows.com/windowsdeveloper/2026/11/17/enterprise-deployment-of-governed-agents-on-windows/) | 盘点负载、制定最小策略、限制推广范围并规划恢复。FinShield是否接入以下系统需另查产品记录： Intune、Entra、Defender或Purview |
| S7 — [Arena手工协议](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/docs/evaluation-protocol.md)与[记录模板](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/templates/evaluation-record.yaml) | 规范通用判定、证据与更正契约。FinShield专属映射保留在自检中，旧摘要不会因此获得缺失的原始记录 |
| S8 — 官方机制与入口契约 | [Git worktree](https://git-scm.com/docs/git-worktree)、[仓库布局](https://git-scm.com/docs/gitrepository-layout)、[凭据助手](https://git-scm.com/doc/credential-helpers)、[Claude本地沙箱文档](https://code.claude.com/docs/en/sandboxing)，以及 [AppContainer记录](appcontainer-child-process-experiments.md)、[Git Bash记录](msys-git-bash-experiments.md)、[工具审阅](execution-boundaries-2026-12-07.md)中固定的公开Agent、OS来源。机制文档与已测工具覆盖分开；滚动厂商文档需要新的带日期审阅 |

## 产品记录覆盖哪些条件 {#evidence-limits}

| 代码、记录归属 | 保留的范围、失败与证据缺口 |
| --- | --- |
| E1 — [Windows 12月3日](windows-verification-2026-12-03.md) | 已安装0.11.84的文件、资源、负载结果；受保护Codex 0.152.0在工具前认证失败；CPU上限未启用。单独的0.11.85演示、准备观察不是0.11.87 Agent验收 |
| E2 — [macOS 12月3日及后续](macos-verification-2026-12-03.md) | v0.11.85压缩包、可执行版本0.11.48；特定Codex host网络任务与shell检查。privacy-guard TLS失败，Hermes、Claude登录、审计与子进程清理限制保留。成功Codex条件披露了绕过Agent自身沙箱、审批，不推断为普通确认流程验收 |
| E3 — [Linux 12月3日及后续](linux-verification-2026-12-03.md) | 特权Docker linuxkit中公开x64 0.11.48允许未声明自定义路径读取；无Landlock，`self-confine` 失败关闭。独立aarch64 0.9.105结果不能修复它。保留cgroup启动失败及清理残留；无Linux Agent LLM验收 |
| E4 — [AppContainer](appcontainer-child-process-experiments.md) 与 [Git Bash](msys-git-bash-experiments.md) | Windows 0.11.72兼容记录：AppContainer完成29个机制用例和6条入口流程，Git Bash完成69项功能检查。保留0.11.65准备失败、超时、Bash异常及不同DLL、授权条件。MCP初始化不是工具调用，功能总数不是防护分数 |
| E5 — [12月7日PII、审批台账](pii-delivery-2026-12-07.md#trials) | 仅已安装Windows 0.11.87本机HTTP演示。D03、D09保留 `block`、`rejected`，交付 `indeterminate`、符合性 `unresolved`。D08在“允许一次”后报告原文接收；提示应用名为 `智安演示`、目标为 `127.0.0.1:55405`。没有独立旁路、阻止后正常对照、真实Agent模型请求体、HTTPS、完整到期、关闭、撤销、准确率语料或产品留存验收 |
| E6 — [12月7日工具、生效、指标审阅](execution-boundaries-2026-12-07.md)、[缺失试验索引](verification.md#待补验证) | 公开0.11.87契约审阅未新增试验。共享worktree隔离、通用原生工具与MCP覆盖、连接撤销、延迟、固定正常任务完成率与操作人成本仍缺少对应试验。定义的1 MiB启动、文件测量是独立负载，不是通用开销。托管、SaaS需要自己的交付契约与证据 |

[声明与记录](verification.md#claim-record-map)列出每项结论的试验入口和更正。Windows的[跟踪项因重复关闭](https://github.com/finogeeks/finsafe/issues/111#issuecomment-7371960758)，另一项[按维护者要求关闭](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7376275698)。两项记录都保留原测试版本。新版本的结果需要另附带日期的记录。

## 2026年12月7日合集快照 {#review}

2026年12月7日（Asia/Shanghai）核对的公开版本为[25ecd0a](https://github.com/finogeeks/finsafe/tree/25ecd0a)。当时，前11组内容已交付，[第12组](https://github.com/finogeeks/finsafe/issues/133)补齐清单和索引。基础指南、平台试验及安装专项保留原归属，原始分工见[合集任务](https://github.com/finogeeks/finsafe/issues/122)。

当时的站点有7个导航栏目、1张首页精选实验卡片、14对双语文章。审阅核对了42对规范页面的标题、参与者、示例、版本、数字、结论和限制，并逐项辨别译文占位符、标点和重复说明。14对文章的产品与Agent版本一致，D03/D09的更正、D08的应用名及历史失败和二进制来源均有保留。英文Git Bash卡片补明WorkBuddy使用CodeBuddy内核；实验范围只到被测入口。

Node.js 24.22.1下的`npm ci`通过，报告5项已有依赖问题（2低、2中、1高），依赖未改动。`npm run check`通过14项内容准备与分类测试，构建168个HTML页面，核对本地链接、资源、锚点、canonical与双向语言链接、JSON-LD、sitemap、robots、机器目录和损坏产物拒绝检查。静态HTML检查覆盖首页、博客、参考页、清单、侧栏、语言链接、发现导出、全部50行及文章归属。`git diff --check`通过，生成产物未提交。

这些数字属于当次静态检查。交互、响应式布局、客户端语言切换、发布、线上地址、搜索收录与AI引用都未测试；当次也未运行产品、Agent、沙箱、原生提示、性能或界面试验，未变更产品配置。
