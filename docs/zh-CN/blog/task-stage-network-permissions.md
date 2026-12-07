# 依赖准备和任务执行，需要相同的网络权限吗？

[English](../../en/blog/task-stage-network-permissions.md) · [技术博客](README.md)

**通常不需要。依赖准备可能需要访问软件包来源，准备好的任务却不再需要；执行阶段仍可能需要模型或业务 API。应按阶段选择必需的目标和操作，再通过所选入口支持的流程激活策略。** 保存了更窄的规则，不能证明旧进程或旧连接已失去访问权限。

<p class="blog-meta">公开源码分析与已有记录 · 2026-12-07 · 未新增产品试验</p>

## 先分清需求，再选择策略

**假设示例：**一个任务使用固定依赖，根据本地合成数据生成报告。这不是经过验证的 FinShield 配方。准备和执行联网的理由并不相同。

| 阶段 | 可能需要的访问 | 需要决定的取舍 |
| --- | --- | --- |
| 下载依赖 | 指定 registry、源码仓库、镜像及实际制品目标；私有来源可能需要范围有限的下载凭据 | 同一域名可能同时托管正常软件包及攻击者可写资源。可达性不能验证包完整性，也不限定方法／路径 |
| 安装／构建依赖 | 本地缓存、编译器，以及另有理由的构建下载 | 安装可能执行代码。此阶段可用的网络和凭据，也可能被这些脚本使用；“准备”不天然可信 |
| 运行准备好的确定性任务 | 本地输入／输出及已准备依赖；可能不需网络 | 离线减少目标，但依赖若延迟下载资源、检查许可证或需要远端数据，任务可能失败 |
| 运行模型驱动或服务任务 | 实际模型端点、获准 MCP／业务 API 及所需认证 | “不再下载包”不等于“不联网”。同一进程可能为模型和工具请求共用网络权限 |
| 发布输出 | 获准服务、准确的资源／操作和凭据范围 | 发布是单独的副作用，不应默认沿用准备阶段凭据 |

[npm 生命周期文档](https://docs.npmjs.com/cli/v11/using-npm/scripts/)说明 install／prepare 脚本及执行顺序，支持“安装依赖可能执行代码”这一判断，不是对所有包管理器或软件包的保证。建议只准备任务必需制品，考虑可写共享缓存的影响，并在执行阶段不再需要准备凭据时移除其供给。离线阶段仍会运行交给它的代码和制品。

[Kudelski 评估](https://kudelskisecurity.com/research/sandboxing-coding-agents)把平台、文件系统、网络粒度、秘密和动态变更分别列为维度，并明确不包含沙箱逃逸审计。这些维度可用于提出准确问题；评分和域名允许列表都不能证明 FinShield 任务验收。目标许可与服务授权的区别，见[网站限制](website-restrictions-and-disclosure.md)。

## 阶段边界需要对应的激活边界

Cloudflare 的[沙箱授权文章](https://blog.cloudflare.com/sandbox-auth/)展示了在依赖准备后切换 outbound handler。这是 **Cloudflare 产品中的参考设计**，不能证明 FinShield 有动态策略 API、统一网络开关或即时撤权能力。

对于受支持、在启动时选择策略的 FinShield 入口，可以规划分别启动准备和执行环境，各选自己的策略，审查交接的制品。这是以平台所支持策略控制为前提的**设计建议**，不是新的命令流程。分别启动也有启动成本，可能需要转移状态。沿用一套较宽策略更简单，却会让准备目标在执行阶段继续可达。本文未新增时间或安全性的比较试验。

```mermaid
flowchart LR
    D[明确准备阶段需求] --> P[选择受支持的准备策略并启动]
    P --> O[已准备制品及留存状态]
    O --> R[审查交接并结束准备执行]
    R --> N[在新 Host 或启动中激活受支持的执行策略]
    N --> T[任务仅使用必需目标]
    O -. 不会自动擦除 .-> C[缓存文件凭据及远端工作]
```

这份概念计划不保证自动转换或清理。[配置与激活](../protection/configuration.md#activation-scope)负责实际编辑入口；[生命周期](../protection/lifecycle.md)负责停止及留存状态；[执行与数据流图](../architecture/README.md#data-flows)标明凭据、工具结果与请求跨越边界的位置；[治理指南](../enterprise/governance.md#policy-lifecycle)明确策略责任人、范围、例外到期及恢复责任。

## 各受支持入口如何激活

2026 年 12 月 7 日基于公开快照 [75667ff](https://github.com/finogeeks/finsafe/tree/75667ff)复核。[#102](https://github.com/finogeeks/finsafe/issues/102) 与 [#105](https://github.com/finogeeks/finsafe/issues/105) 文档是基础；[#127 带日期的激活复核](../reference/execution-boundaries-2026-12-07.md#activation-evidence)保留源码契约与实测结果的区别。

| 平台／入口 | 选择与激活 | 证据及限制 |
| --- | --- | --- |
| Windows 个人 CLI／桌面 | 使用所选安装实例支持的配置、物化及所需准备／授权；文件／启动选项变更后启动新的受保护执行进程 | 这是规范流程，不是新做的网络阶段转换试验。Codex TUI 重连可能复用旧 `app-server` |
| Windows DSH／OpenCode 桌面插件 | 遵循各插件安装／更新授权及提示的退出重开，让执行 Host 经受支持入口选择 | 公开 0.11.87 源码／契约，不是旧／新网络成对试验。随包 `network.mode: host` 不启用目标过滤或 Inspector。没有证据表明插件提供任意策略编辑器 |
| Windows 外部 PII 集成 | 公开脚本保存 Candidate、物化 Effective 并请求 Inspector 刷新。内容设置适用于后续请求，正在处理的请求保留原设置 | [源码及说明](https://github.com/finogeeks/finsafe/blob/75667ff/pii-plugins/examples/redactor/README.md#what-the-script-applies)，不是传播时间实测。权限／TLS 变更需要授权时，仍走正常授权。内容刷新不替换 OS 约束 |
| macOS 个人 CLI | 下一次 `run` 或 `self-confine` 选择 wrapper YAML，编译 Seatbelt 策略；保存不会重载进程 | macOS 26.6.1 arm64、v0.11.85 包／可执行文件 0.11.48：旧 `run` 保留写权限，新启动拒绝变更后的写入。单独网络探针及 Codex 0.152.0 host 网络工作，不是运行中网络策略转换 |
| Linux 个人 CLI | 下一次受支持的 `run` 选择 wrapper YAML 并建立边界；仍受宿主前提影响 | 特权 Docker linuxkit 中公开 x64 0.11.48：同样记录旧／新文件写入差异。Landlock／seccomp 不可用、未声明路径仍可能可读，`self-confine` 关闭式失败。另行记录的 0.9.105 不能升级本包结论；没有完整 Agent 网络转换结果 |
| 托管／SaaS | 仅使用具体交付支持的策略分发与 worker 激活接口 | 本文中**未验证**；个人／插件观察不能证明机群传播、管理菜单或回滚 API |

实测细节及所选策略分别保留在 [macOS](../reference/macos-verification-2026-12-03.md) 和 [Linux](../reference/linux-verification-2026-12-03.md) 记录。它们的 host／none 网络探针描述分别启动的条件；文件策略激活不能证明网络也按相同方式激活。这些显式 wrapper 不能推导跨平台有效默认值。

## 已有工作存在四种不同生命周期

| 正在进行的工作 | 保存或刷新后，哪些问题仍未解决 |
| --- | --- |
| 已有 Host／进程 | 它加载的是哪份策略；成功生成文件不能证明替换了其 OS／网络边界 |
| 旧 Host 的子进程 | 新 PID 不等于选择了刚保存的策略。所复核证据不能证明旧 Host／新子进程的激活行为 |
| 已建立连接 | 未比较 TCP、keep-alive、WebSocket、HTTP MCP 的变更前后行为。Inspector 后续请求设置不能证明所有旧连接都关闭或受限 |
| 已接收的远端任务 | 远端服务负责自己的作业及凭据权限。停止本地调用者或收窄其网络，不能证明取消、逆转远端任务或撤销远端凭据 |

[12 月 7 日 PII 记录](../reference/pii-delivery-2026-12-07.md#trials)不是阶段切换试验：Windows 0.11.87 本地演示 D08 观察到一条挂起请求被允许，不能证明任意参数绑定、重放防护或后续撤销。D03／D09 保留交付 **`indeterminate`**、符合性 **`unresolved`**。保存／刷新结果不能补齐这些证据缺口。

通过现有[网络指南](../protection/network-pii.md)选择受支持的控制，用[企业验收／治理](../enterprise/README.md#pilot-plan)记录所需转换与恢复条件。可依赖的阶段划分既要说明计划缩小哪项授权，也要说明受支持的激活点。还要结合[凭据保管](agent-credential-custody.md)及[操作审批](script-approval.md)；否则阶段改变后，旧令牌或外部执行者仍可能保留权限。
