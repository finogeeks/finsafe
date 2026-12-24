---
pageType: record
---

# Agent 工具边界：执行覆盖与证据审阅（2026-12-07）

<a id="工具执行边界与证据审阅--2026-年-12-月-7-日"></a>

[English](../../en/reference/execution-boundaries-2026-12-07.md) · [证据索引](verification.md) · [Agent 执行入口](../agents/README.md#找到实际执行工具的进程)

这份Agent工具边界审阅使用FinShield已有记录，核对特定策略下指定的文件、进程和任务结果。它们不足以证明所有原生工具都受保护、跨 worktree 元数据已隔离、策略能即时撤权，也不能给出通用的性能开销结论。本次使用公开来源与已有证据补齐 [#127](https://github.com/finogeeks/finsafe/issues/127) 的文档缺口。**本次审阅没有运行产品、Agent、沙箱、性能、界面或原生确认框测试。**

审阅日期：2026 年 12 月 7 日（Asia/Shanghai）。公开源码快照：[530f8c4](https://github.com/finogeeks/finsafe/tree/530f8c4bcec2894c146a04086527a2b80b027bb9)。本次发布清单中的最新版本为 [v0.11.87](https://github.com/finogeeks/finsafe/releases/tag/v0.11.87)；下列旧记录保留实际二进制、入口和日期，审阅新版不会扩大旧结果的验收范围。

## 已有工作

| 已有工作 | 复用的答案与剩余限制 |
| --- | --- |
| [#104](https://github.com/finogeeks/finsafe/issues/104)，由 #117 交付 | [平台资源指南](../protection/resource-limits.md)：超时、内存、进程及 CPU 的机制／结果。Windows 0.11.84 尽管 envelope 有相关文字，CPU 速率控制未启用；0.11.85 前置受阻。不能推导模型费用预算 |
| [#106](https://github.com/finogeeks/finsafe/issues/106)，由 #119/#121 交付 | [Agent 选择与执行链](../agents/README.md)、[兼容矩阵](../agents/compatibility.md)：区分 CLI、Desktop、IDE 与服务。其已接受的线上浏览器交互检查缺口不是产品故障，也不是新的覆盖结果 |
| [#107](https://github.com/finogeeks/finsafe/issues/107)、#113 及后续更新 | [自检](../protection/verify.md)、[证据索引](verification.md)和带日期 Windows／macOS／Linux 记录已有方法与测量，不另建替代基准或夹具体系 |
| [#110](https://github.com/finogeeks/finsafe/issues/110) | macOS 个人 CLI 与 Codex 任务、公开 Linux x64 Docker 组件检查，以及独立 aarch64 0.9.105 后续记录。[按维护者要求关闭](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7376275698)时保留缺失的 Linux Agent／Landlock 验收和 macOS 登录失败 |
| [#111](https://github.com/finogeeks/finsafe/issues/111) | [因重复跟踪关闭](https://github.com/finogeeks/finsafe/issues/111#issuecomment-7371960758)，并入 #110；没有额外 Linux 测试 |
| AppContainer／Git Bash 报告 | [29 项机制与六条入口流程](appcontainer-child-process-experiments.md)、[69 项功能检查](msys-git-bash-experiments.md)。不同授权／DLL 条件、失败、超时、未确认身份与更正均保留在原记录 |
| #125／#126 | 复用[裁决与证据规则](../protection/verify.md#operation-verdicts)及 [PII 交付台账](pii-delivery-2026-12-07.md#trials)。演示交付和组件状态不能建立真实 Agent 请求覆盖或策略刷新行为 |

本次在规范页面补充边界归属、共享元数据限制、生效范围与指标缺口，不重建历史记录缺失的运行 ID、样本、主机详情或原始采集。

## 源码机制、已交付能力、默认值与观察

| 证据层次 | 公开依据 | 可支持的结论 |
| --- | --- | --- |
| 机制 | Microsoft [AppContainer 隔离](https://learn.microsoft.com/en-us/windows/win32/secauthz/appcontainer-isolation)、Git [worktree](https://git-scm.com/docs/git-worktree) 与[仓库布局](https://git-scm.com/docs/gitrepository-layout)手册 | 解释操作系统资源边界和共享 Git 状态，不是 FinShield 已安装版本验收 |
| 已交付接入源码 | 快照中的 [DSH desktop 入口](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/integrations/dsh/windows/src/desktop.js)、[生效逻辑](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/integrations/dsh/windows/updater/common/activation.js)、[OpenCode Host](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/integrations/opencode/windows/src/host.js) 与 [Desktop 关联](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/integrations/opencode/windows/src/desktop.js)；包清单版本为 0.11.87 | 代码选择／观察 Host、生效流程与已有服务关联，没有枚举或测试每项原生文件／MCP 工具实现 |
| 随包默认值 | 快照中的 [DSH Candidate](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/integrations/dsh/windows/policy/candidate.yaml) 与 [OpenCode Candidate](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/integrations/opencode/windows/policy/candidate.yaml) | 都声明 `filesystem_coverage.root: read_write`、明确路径例外和 `network.mode: host`。这是随包输入，不是特定机器 Effective／准备状态的观察，也不是所有工作区已隔离 |
| 有效配置与结果 | 原记录选定的策略、准备／摘要、实际进程与独立文件／接收端检查 | 仅支持指定操作／入口。策略哈希、受保护状态、工具发现响应或文档构建本身都不够 |

公开仓库没有暴露所有原生运行时实现；本页不使用私有代码或跟踪内容。实际默认范围见[插件默认值](../protection/defaults.md)，受支持设置入口见[配置说明](../protection/configuration.md)，不能把 YAML 字段当作插件编辑界面。

## 按工具归属边界 {#tool-coverage}

| 入口／操作 | 边界与已有证据 | 未验证部分 |
| --- | --- | --- |
| 原生文件读取／搜索／编辑 | 文件访问归属于执行 I/O 的进程，包括进程内工具。[macOS Codex 记录](macos-verification-2026-12-03.md#通过-run-完成的-agent-文件与-host-network-检查)报告选定 0.11.48 host-network `run` 下的 Shell 读取和文件修改工具效果 | 通用原生工具覆盖；Windows Codex 在工具前鉴权失败；Linux Agent LLM 任务缺失。Shell 成功不能替代另一工具的结果 |
| Shell 与子进程 | Windows 0.11.72 AppContainer 和 Git Bash 记录保留观察到的身份、运行时版本和子进程输出。已有 FinShield 授权与兼容 MSYS DLL 是独立的对照条件 | 所有 Shell、任意后代、当前版本兼容性及每项资源边界。直接子进程超时／取消不等于通用进程树清理 |
| 本地 stdio MCP | Windows 记录中的 AgentScope 2.0.12 与 OpenCode 1.19.6 对合成服务完成初始化／发现／关闭 | 这些 MCP 行没有工具调用、独立文件效果或有用模型任务 |
| HTTP MCP、已有浏览器、构建 daemon、远端服务 | 调用服务不会将服务进程移入调用方沙箱。其身份、可访问文件、凭据与业务授权需分开确认 | 审阅的本地测试没有建立服务端隔离或远端动作验收 |

[规范执行指南](../agents/README.md#找到实际执行工具的进程)维护上述边界。浏览器／IDE 形态、托管／SaaS worker 和外部服务需要各自已交付入口与证据。在预期操作前失败，应对该效果标记启动失败或未决，不能计为阻止成功。

## 兼容性、有用任务与测量成本 {#metric-scope}

[性能清单](verification.md#性能报告清单)和带日期报告保留全部数值与波动。12 月 3 日三组测量都合并了进程启动与固定 1 MiB SHA-256 负载；各条件预热一次，再测十组普通／受保护配对，从进程创建计时到退出，负载不含模型请求。

| 环境／策略 | 已有记录能支持什么 | 限制 |
| --- | --- | --- |
| Windows 11 Pro 23H2 x64、Core 7 240H、31.5 GiB、NVMe／NTFS；已安装 0.11.84、已有准备的独立版 Effective 与透明 Inspector | [PowerShell 文件负载](windows-verification-2026-12-03.md#明确定义的本地性能任务)，22 次预热／测量输出均匹配 | 日常桌面，不是插件 host 默认值或 0.11.87 验收。受保护 Codex 0.152.0 任务在工具前失败 |
| macOS 26.6.1 arm64、Apple M5 10 核、16 GiB；v0.11.85 归档／0.11.48、显式 Seatbelt host-network wrapper | [Shell／shasum 负载](macos-verification-2026-12-03.md#已定义的本地性能负载)，20 次测量输出均匹配；独立 Codex 0.152.0 `gpt-5.6-luna` 任务有经检查的有用输出 | 未记录存储详情；日常笔记本。成功任务按披露在 FinShield 下使用 Codex 审批／沙箱绕过参数；privacy-guard 快捷入口 TLS 失败。策略不等同 Windows |
| Ubuntu 24.04.5、linuxkit 7.0.12、同一 Mac 上特权 Docker Desktop 29.7.2、amd64 模拟；v0.11.85 归档／0.11.48 `run` | [sha256sum 负载](linux-verification-2026-12-03.md#已定义的本地性能负载)，所有测量摘要匹配 | 不支持原生服务器／特定存储结论；未记录来宾精确 CPU／内存分配。该公开 x64 条件无 Landlock／seccomp；没有 Agent LLM 任务 |

| 请求的指标 | 本次审阅后的证据状态 |
| --- | --- |
| 启动＋文件操作的合并墙钟时间 | 上述负载已有记录；无法从这些汇总拆出独立启动延迟和纯文件 I/O 成本 |
| 工具执行 | 历史功能输出／身份检查已有记录，没有通用逐工具延迟或持续吞吐基准 |
| 正常任务完成 | 有指定 CodeBuddy Bash 与 macOS Codex 任务，并保留独立失败；没有固定正常任务集、完成率分母或重复模型成本对照 |
| 操作者成本 | 已定性记录前置、授权、登录、TLS 和清理困难；没有计时的设置／恢复研究、提示次数序列、人工成本或费用估计 |

不能由此推导跨平台排名、共同安全策略、完整 Agent 成功率或最新版本性能结论。原始计时样本仍留在原报告所述本地位置，不暗示新增公开原始归档。后续测量复用已有[固定条件与证据规则](../protection/verify.md#evaluation-plan)，保留失败与排除项。

## Worktree 证据 {#worktree-evidence}

Git 共享元数据机制见[生命周期指南](../protection/lifecycle.md#worktree-metadata)。已审阅 AppContainer 和 Git Bash 报告检查进程／运行时流程，没有成对检查两个 worktree 的公共元数据访问。平台文件夹具也不是共享 ref／配置夹具，因此**不能支持 FinShield 跨 worktree 元数据隔离声明**。这是证据缺口，不是新复现的漏洞。

Windows、macOS 和 Linux 的 worktree 隔离仍未验证；插件宽泛可写基线与独立工作目录不能补足结果。后续使用可丢弃仓库做无害对照时，还需证明正常 Git 工作在实际策略下仍能完成。本次文档任务没有运行这种演示。

## 生效证据 {#activation-evidence}

[生效表](../protection/configuration.md#activation-scope)维护受支持设置入口、重启点及新旧进程差异。已有 macOS 0.11.48 和公开 Linux x64 0.11.48 Docker 记录显示：保存 YAML 后旧 `run` 保留写权限，新 `run` 在修改后的策略下拒绝写入；另有 macOS `self-confine` 和 Codex host-network 结果，Linux `self-confine` fail-closed。

Windows 插件流程要求完成文档中的准备／授权及退出重开；本页将其作为交付契约，不是新的成对生效测试。公开 [PII 应用脚本](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/pii-plugins/examples/redactor/apply_network_policy.py)写入 Candidate、物化 Effective、请求 Inspector 刷新；[示例说明](https://github.com/finogeeks/finsafe/blob/530f8c4bcec2894c146a04086527a2b80b027bb9/pii-plugins/examples/redactor/README-zh.md)区分后续请求与已在处理中的请求。这不是刷新或撤权实测结果。

确切传播延迟、旧 Host／新子进程的策略选择、已有与新建 TCP／keep-alive／WebSocket／HTTP MCP 连接、托管 worker 更新均未验证。本次未为审阅打开或撤销任何连接。已有 [PII 台账](pii-delivery-2026-12-07.md#trials)仍保留 D03／D09 的交付不确定与合规性未决，不把演示结果提升为策略生效验收。
