---
pageType: article
aside: false
---

<a id="技术博客"></a>

# 全部文章

[English](../../en/blog/README.md)

技术博客分为「技术解读」「开发实践」「安全前哨」三个栏目。


[技术解读](#technical-insights) · [开发实践](#development-practice) · [安全前哨](#security-watch)

## 技术解读 {#technical-insights}

理解 Agent 权限、插件覆盖范围，以及文件和网络防护的工作原理。

<div class="blog-feature-wrap">
<a id="审批、凭据与任务阶段权限"></a>
<a id="审批凭据与任务阶段权限"></a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/agent-permissions-design.html">
  <div class="blog-feature-copy"><p class="blog-meta">设计观点 · 零信任</p><h3>应该如何设计 Agent 权限</h3><p>从零信任出发，讨论输入过滤、运行时权限检查与沙箱隔离，以及人工审批的局限和 finshield 的定位。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/script-approval.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>Agent 脚本审批权限：“允许一次”批准了什么</h3><p>Agent 脚本审批授予哪些权限？区分工具确认、Windows 准备与 Inspector“允许一次”，核对脚本、执行账号及文件影响，并查看发送结果和撤销的记录范围。基于公开源码分析与已有记录。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/agent-credential-custody.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>Agent API Key 安全存放：文件、环境变量与凭据保管</h3><p>Agent 的 API Key 放在哪里更合适？比较文件、环境变量、凭据库、短期授权与可信代理，区分密钥可见性、服务权限、FinShield 文件防护和任务后的撤销责任。基于公开源码分析与已有记录。</p><span class="blog-read">阅读全文</span></div>
</a>
<a id="插件worktree-与内置沙箱边界"></a>
<a id="插件、worktree与内置沙箱边界"></a>
<a id="插件worktree与内置沙箱边界"></a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/plugin-operation-coverage.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>DSH 与 OpenCode 安全插件保护范围：文件、子进程和 MCP</h3><p>DSH 和 OpenCode 安全插件保护哪些操作？沿 Windows 执行 Host 核对文件工具、子进程、MCP 和上传请求，了解默认权限，再选择插件或个人版接入。基于公开源码分析与已有记录。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/worktree-protection-boundaries.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>独立worktree能保护主仓库吗</h3><p>Git把检出目录分开，也会共享引用、对象、配置和钩子。现有记录里没有FinShield跨worktree隔离的实测结果</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/file-permissions-and-content-inspection.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>Agent 只读文件会泄露吗？文件权限与 PII 脱敏的分工</h3><p>Agent 只读文件仍会泄露吗？比较只读、禁止读取与 PII 脱敏，跟踪文件内容进入模型请求的路径，核对 FinShield 各平台记录、检查条件和实际接收结果。基于公开源码分析与已有记录。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/website-restrictions-and-disclosure.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>限制网站访问能防泄露吗</h3><p>允许访问网站以后，谁来检查请求内容、限制接收账号的权限？结合host网络默认值和HTTPS记录看这个问题</p><span class="blog-read">阅读全文</span></div>
</a>
</div>

## 开发实践 {#development-practice}

从兼容性与性能实测，到任务阶段配置、交付核查和企业试点。

<div class="blog-feature-wrap">
<a id="性能实测"></a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/linux-sandbox-performance.html">
  <div class="blog-feature-copy"><p class="blog-meta">性能实测 · Linux</p><h3>Low latency，实测如何？FinSAFE 的 Linux 沙箱性能测试</h3><p>从 low latency 出发，看 100 到 1,000 并发下的命令延迟、CPU 和内存实测。</p><span class="blog-read">阅读全文</span></div>
</a>
<a id="兼容性实测"></a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/appcontainer-child-processes.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测文章 · 执行隔离</p><h3>AppContainer里的Agent工具链</h3><p>四组Windows进程运行同一批Python、Node.js和Agent代码。看子进程在哪一步停下，哪些程序能取回结果并正常退出</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/msys-git-bash-compatibility.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测文章 · GitBash兼容</p><h3>Git Bash与AppContainer</h3><p>CodeBuddy CLI里的模型调用Bash工具，Hermes测试直接调用Shell组件。两个入口运行的是同一份脚本。看原版MSYS在哪一步停止，以及兼容DLL组的复测结果</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/task-stage-network-permissions.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>依赖准备和任务执行的网络权限</h3><p>安装依赖和执行任务时需要连哪些服务？切换设置后，还要检查旧Host、子进程、连接和远端任务</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/agent-task-completion.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>怎样核实“任务已完成”</h3><p>文件改好了、服务收到了请求、队列里的任务结束了，各自要去哪里看结果？</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/enterprise-protection-readiness.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>企业怎样判断防护可以投入使用</h3><p>试点时怎样同时检查风险操作和正常产出？扩大使用前，看有效策略、例外和恢复责任由谁负责</p><span class="blog-read">阅读全文</span></div>
</a>
</div>

## 安全前哨 {#security-watch}

追踪提示注入案例，审视沙箱边界，核对防护结果。

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/why-people-avoid-sandboxes.html">
  <div class="blog-feature-copy"><p class="blog-meta">安全前哨 · 社区讨论</p><h3>AI 编程助手需要沙箱吗？配置成本与权限边界</h3><p>AI 编程助手需要沙箱吗？从社区讨论看配置与维护成本、备份和内置沙箱的边界，再按 DSH、WorkBuddy 的实际任务选择 FinShield 插件或个人版并验证权限。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/ai-crypto-code-audit.html">
  <div class="blog-feature-copy"><p class="blog-meta">AI 辅助审计 · 密码学实现</p><h3>加了密，为什么还会泄密？</h3><p>从报价保密说起，介绍一次 AI 辅助的密码学代码审计：20 条检查规则、8 项问题分析，以及功能测试为什么容易遗漏这类错误。</p><span class="blog-read">阅读全文</span></div>
</a>
<a id="实测案例"></a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/cases/workbuddy-memory-heist.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测案例 · WorkBuddy</p><h3>WorkBuddy 记忆泄露实测：网页提示带出了四项测试资料</h3><p>WorkBuddy 记忆泄露实测：新对话未提供的四项测试资料经网页请求到达网站，公司占位值也随返回 HTTP 404 的请求外发。保留截图与接收日志，本次未做 FinShield 防护对照。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/cases/codex-loan-attachment.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测案例 · Codex</p><h3>Codex 提示注入外传实测：MCP 工具文件权限如何阻止附件读取</h3><p>Codex 提示注入附件外传实测：macOS 上分别设置 MCP 工具文件权限，保留房贷复核，同时由 Seatbelt 拒绝邮件工具读取 PDF。四组对照使用本地隔离收件箱。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/cases/dsh-tutorial-exfiltration.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测案例 · DSH / Inspector</p><h3>DSH 提示注入外泄实测：教程夹带指令与 Inspector 拦截</h3><p>DSH 提示注入数据外泄实测：用合成项目和本地接收端对照未启用防护与 Inspector 拦截的结果，说明操作者确认的证据依据、公开记录范围及配置前提。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/built-in-sandbox-boundaries.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>Claude Code 内置沙箱保护范围：文件工具、MCP 与外部服务</h3><p>Claude Code 内置沙箱能保护哪些操作？区分 Shell、文件工具、MCP、hooks 和外部服务，比较各平台边界，再核对 FinShield 接入方式及现有证据范围。基于公开源码分析与已有记录。</p><span class="blog-read">阅读全文</span></div>
</a>
<a id="证据、任务完成与企业决策"></a>
<a id="证据任务完成与企业决策"></a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/sandbox-block-evidence.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>怎样判断沙箱真的阻止了操作</h3><p>看工具是否发起操作，对照目标端的变化，再读D03和D09两次演示更正后的结论</p><span class="blog-read">阅读全文</span></div>
</a>
<a id="pii、文件与出站数据"></a>
<a id="pii文件与出站数据"></a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/pii-detection-and-delivery.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>PII命中就等于没发出去吗</h3><p>追踪Windows演示里的一段合成文本，看检测、告警、审批和改写之后，接收端实际得到了什么</p><span class="blog-read">阅读全文</span></div>
</a>
</div>

## 按问题找指南和记录 {#reading-paths}

| 想查什么 | 操作指南 | 记录 |
| --- | --- | --- |
| 工具能否在AppContainer里运行？ | [兼容范围](../agents/compatibility.md)、[安装](../getting-started/install.md) | [子进程实验](../reference/appcontainer-child-process-experiments.md)、[Git Bash实验](../reference/msys-git-bash-experiments.md) |
| 文件、网站和PII分别怎么检查？ | [文件权限](../protection/file-access.md#task-permissions)、[网站与请求规则](../protection/network-rules.md)、[敏感文本](../protection/pii.md)、[Inspector](../architecture/inspector.md) | [PII交付记录](../reference/pii-delivery-2026-12-07.md#trials)、[平台记录索引](../reference/verification.md#claim-record-map) |
| 插件和worktree各自管哪些操作？ | [Agent接入](../agents/README.md)、[默认防护](../protection/defaults.md)、[共享Git元数据](../protection/lifecycle-parallel.md#worktree-metadata)、[执行关系图](../architecture/README.md#execution-boundaries) | [工具与worktree记录](../reference/execution-boundaries-2026-12-07.md) |
| 改设置或批准请求后，权限何时生效？ | [修改设置并生效](../protection/configuration.md)、[数据流](../architecture/README.md#data-flows)、[策略治理](../enterprise/governance.md) | [审批记录](../reference/pii-delivery-2026-12-07.md#trials)、[设置生效记录](../reference/execution-boundaries-2026-12-07.md#activation-evidence) |
| 怎样判断阻止、任务完成和试点结果？ | [防护自检](../protection/verify.md)、[评估与证据](../protection/evaluation.md)、[试点验收](../enterprise/acceptance.md) | [证据索引](../reference/verification.md)、[公开方法和来源](../reference/collection.md#public-sources) |

[合集目录](../reference/collection.md)列出了每篇文章、对应的指南和原始资料
