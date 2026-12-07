---
aside: false
---

# 技术博客

[English](../../en/blog/README.md)

<p class="blog-eyebrow">FINSHIELD ENGINEERING</p>

阅读 Agent 执行实测，以及防护边界的解释。证据、完成核实、企业决策、审批、凭据、任务阶段、插件、worktree、内置沙箱、PII、文件与网站文章使用公开资料、合成示例及已有记录，没有新增产品试验。

[合集清单](../reference/collection.md)对应全部 50 项任务、规范归属、公开来源、证据限制与更新条件，包含下列十二篇新问题文章，并保留两篇原有实验文章。

## 从问题找到指引与证据 {#reading-paths}

| 读者问题／文章 | 正式指引 | 已有证据 |
| --- | --- | --- |
| PII 命中、文件访问与网站限制 | [网络／PII 请求检查](../protection/network-pii.md#request-checks)、[任务权限](../protection/file-access.md#task-permissions)、[Inspector](../architecture/inspector.md) | [PII 交付台账](../reference/pii-delivery-2026-12-07.md#trials)、[平台声明映射](../reference/verification.md#claim-record-map) |
| 插件、worktree 与内置沙箱边界 | [Agent 入口](../agents/README.md)、[默认值](../protection/defaults.md)、[共享 Git 元数据](../protection/lifecycle.md#worktree-metadata)、[执行关系图](../architecture/README.md#execution-boundaries) | [工具／worktree 审阅](../reference/execution-boundaries-2026-12-07.md)，AppContainer、Git Bash 记录由其文章链接 |
| 脚本审批、凭据保管与任务阶段 | [生效／审批](../protection/configuration.md)、[数据流](../architecture/README.md#data-flows)、[治理](../enterprise/governance.md) | [审批台账](../reference/pii-delivery-2026-12-07.md#trials)、[生效审阅](../reference/execution-boundaries-2026-12-07.md#activation-evidence) |
| 阻止证据、有用任务完成与企业准入 | [自检与判定](../protection/verify.md)、[试点验收](../enterprise/acceptance.md) | [证据索引](../reference/verification.md)、[原始方法与来源](../reference/collection.md#public-sources) |

卡片保留各篇问题及证据状态。操作步骤看指南，已观察结果看带日期记录，不推断为整个合集的产品验证通过。

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/appcontainer-child-processes.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测文章 · 执行隔离</p><h3>FinShield 如何让 Agent 的工具链在 AppContainer 中正常工作</h3><p>从制作 PPT 的工具链讲起：原生 AC 与 MXC 卡在哪里，FinShield 怎样让 Python、Node.js 和实际 Agent 执行代码继续工作。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/msys-git-bash-compatibility.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测文章 · GitBash兼容</p><h3>FinShield如何让GitBash在Windows沙箱中正常工作</h3><p>从Bash初始化、管道与命令组合，到WorkBuddy内核CodeBuddy和Hermes的实际执行入口，对照原生AC、MXC与FinShield的结果。</p><span class="blog-read">阅读全文</span></div>
</a>
</div>

## 证据、任务完成与企业决策

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/sandbox-block-evidence.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>怎样判断沙箱真的阻止了一次操作？</h3><p>关联正常对照、实际尝试与目标观察，保留 D03/D09 更正后的证据限制。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/agent-task-completion.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>怎样核实 Agent 所说的“任务已完成”？</h3><p>对照 Agent 陈述、工具返回、目标状态和评估记录，区分文件、外部服务及异步任务。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/enterprise-protection-readiness.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>企业怎样判断 Agent 防护可以投入使用？</h3><p>依据安全、有用输出、有效策略、例外及恢复责任，分别决定试点准入、扩大使用和持续复核。</p><span class="blog-read">阅读全文</span></div>
</a>
</div>

## 审批、凭据与任务阶段权限

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/script-approval.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>批准一个脚本时，究竟批准了什么？</h3><p>区分业务授权、准备授权、工具确认与内容审批，把提示对应到操作，保留“允许一次”的证据限制。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/agent-credential-custody.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>Agent 的凭据应该放在哪里？</h3><p>比较文件、环境变量、凭据存储、短期访问及参考代理注入，说明保管人、服务权限和残留风险。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/task-stage-network-permissions.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>依赖准备和任务执行，需要相同的网络权限吗？</h3><p>比较各阶段实际需求与受支持激活点，把旧 Host、子进程、连接及远端工作与已保存设置分开。</p><span class="blog-read">阅读全文</span></div>
</a>
</div>

## 插件、worktree 与内置沙箱边界

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/plugin-operation-coverage.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>安装 FinShield 插件后，哪些操作受到保护？</h3><p>沿 DSH、OpenCode 执行 Host、原生文件工具、Shell 子进程、MCP、浏览器与请求路径，区分保护状态与工具验收。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/worktree-protection-boundaries.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>独立 worktree 能保护主仓库吗？</h3><p>依据 Git 官方共享规则，区分独立检出目录与 refs、objects、config、hooks 权限；FinShield 跨 worktree 隔离仍未验证。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/built-in-sandbox-boundaries.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>Agent 已有内置沙箱，还可能需要哪些保护？</h3><p>以 Claude Code 官方本地 Shell 沙箱为例，按任务比较平台机制、默认值、凭据与边界外服务。</p><span class="blog-read">阅读全文</span></div>
</a>
</div>

## PII、文件与出站数据

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/pii-detection-and-delivery.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>PII 检测命中，是否意味着原始值没有发送？</h3><p>区分检测、告警、审批、阻止、有效改写、实际接收和留存，保留 Windows 演示更正后的判定。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/file-permissions-and-content-inspection.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>文件权限与敏感内容检查如何配合？</h3><p>沿用户输入、文件读取、工具结果和模型请求解释控制职责，保留 Windows、macOS、Linux 各自的证据限制。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/website-restrictions-and-disclosure.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>限制网站访问，能否防止敏感信息泄露？</h3><p>区分目标许可、载荷检查与接收服务账号权限，解释 host 默认值与 HTTPS 证据缺口。</p><span class="blog-read">阅读全文</span></div>
</a>
</div>

实际接入请查阅[兼容矩阵](../agents/compatibility.md)与[安装指南](../getting-started/install.md)。
