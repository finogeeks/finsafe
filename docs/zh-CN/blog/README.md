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
  <div class="blog-feature-copy"><p class="blog-meta">设计观点 · 零信任</p><h3>Agent 权限设计：哪些操作允许、询问或拒绝？</h3><p>哪些操作可以自主执行，哪些需要批准？把授权规则对应到实际执行范围，并明确由谁作出业务决定。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/script-approval.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>批准 Agent 脚本时，批准了什么？</h3><p>运行脚本、使用账号和发送资料各有什么权限？先看提示在请求你批准哪项操作。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/agent-credential-custody.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>Agent 的 API Key 应该放在哪里？</h3><p>先决定谁保管密钥、服务账号能做什么，再检查任务结束后由谁撤销权限、清理副本。</p><span class="blog-read">阅读全文</span></div>
</a>
<a id="插件worktree-与内置沙箱边界"></a>
<a id="插件、worktree与内置沙箱边界"></a>
<a id="插件worktree与内置沙箱边界"></a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/plugin-operation-coverage.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>OpenCode 与 DSH 插件保护了哪些操作？</h3><p>先找到工具调用由哪个进程执行。桌面 Host、子进程和独立服务可能使用不同的权限。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/worktree-protection-boundaries.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>Agent worktree 隔离：主仓库真的受保护了吗？</h3><p>检出目录分开后，Git 数据仍可能共享。看哪些写入会影响主仓库，以及 worktree、clone 和文件权限分别改变什么。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/file-permissions-and-content-inspection.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>Agent 文件只读，还会泄露吗？</h3><p>只读能限制改写原件。读出的文本进入工具结果或模型请求后，还需要核对相应的发送规则。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/website-restrictions-and-disclosure.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>Agent 网站白名单：允许的网站也会泄露数据吗？</h3><p>获准访问的模型和仓库仍可能收到敏感文本。把连接目标、请求内容和服务账号权限一起核对。</p><span class="blog-read">阅读全文</span></div>
</a>
</div>

## 开发实践 {#development-practice}

从兼容性与性能实测，到任务阶段配置、交付核查和企业试点。

<div class="blog-feature-wrap">
<a id="性能实测"></a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/linux-sandbox-performance.html">
  <div class="blog-feature-copy"><p class="blog-meta">性能实测 · Linux</p><h3>Agent 沙箱性能开销有多大？Linux 命令实测</h3><p>每次命令调用都新建沙箱，要增加多少等待？Linux 实测对照直接执行、FinSAFE 与 Docker，同时观察较慢调用、CPU 和内存用量。</p><span class="blog-read">阅读全文</span></div>
</a>
<a id="兼容性实测"></a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/appcontainer-child-processes.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测文章 · 执行隔离</p><h3>Agent 沙箱兼容性：AppContainer 里的工具能跑完吗？</h3><p>Windows 沙箱里的工具能收到输入、交回结果并退出吗？对照 Python、Node.js 和六个未调用模型的 Agent 执行入口。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/msys-git-bash-compatibility.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测文章 · GitBash兼容</p><h3>Agent 调用 Git Bash 失败：问题出在沙箱哪里？</h3><p>命令还没执行，Bash 为什么已经失败？追踪 MSYS 初始化错误、MXC 超时，以及 FinShield 下 CodeBuddy 和 Hermes 的脚本结果。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/task-stage-network-permissions.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>Agent 网络隔离：准备和执行需要哪些权限？</h3><p>下载依赖、调用模型和发布结果需要不同的网络权限。查清 FinShield 各入口何时应用新策略，以及哪些工作可能保留旧权限。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/agent-task-completion.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>Agent 任务完成验证：交付物真的生成了吗？</h3><p>Agent 说完成以后，去哪里核对？检查本次文件、服务保存的对象或作业最终状态，再与交付要求比较。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/enterprise-protection-readiness.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>企业 Agent 安全评估：从试点到上线要验证什么？</h3><p>推广前分别核对正常输出、必需防护和恢复能力，再写清批准的任务、环境、例外与负责人。</p><span class="blog-read">阅读全文</span></div>
</a>
</div>

## 安全前哨 {#security-watch}

追踪提示注入案例，审视沙箱边界，核对防护结果。

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/why-people-avoid-sandboxes.html">
  <div class="blog-feature-copy"><p class="blog-meta">安全前哨 · 社区讨论</p><h3>为什么给 AI 助手配置沙箱这么麻烦？</h3><p>安装之后，还有连接工具、处理权限例外和持续维护的工作。社区讨论解释了开发者顾虑什么。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/ai-crypto-code-audit.html">
  <div class="blog-feature-copy"><p class="blog-meta">AI 辅助审计 · 密码学实现</p><h3>AI 代码安全审计：功能正确就够了吗？</h3><p>程序给出了正确结果，还要核对哪些安全要求？一次 AI 辅助实现审查说明了过程、证据范围和后续验证。</p><span class="blog-read">阅读全文</span></div>
</a>
<a id="实测案例"></a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/cases/workbuddy-memory-heist.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测案例 · WorkBuddy</p><h3>WorkBuddy 记忆泄露：网站收到了什么？</h3><p>新对话没有提供已保存的测试资料，网站却收到了四项值。返回 404 的请求也带出了公司占位值。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/cases/codex-loan-attachment.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测案例 · Codex</p><h3>Codex 附件外传：一次文件权限对照</h3><p>四组配置比较房贷复核与附件接收结果。只让读表工具读取时，复核完成，邮件工具拿不到原件。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/cases/dsh-tutorial-exfiltration.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测案例 · DSH / Inspector</p><h3>DSH 提示注入：一次教程外泄对照</h3><p>教程夹带了项目资料外传指令。操作者确认，启用 Inspector 前后的接收结果不同。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/built-in-sandbox-boundaries.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>Claude Code 内置沙箱保护了什么？</h3><p>Shell 沙箱限制命令及子进程。读取文件或调用外部服务时，还要找到实际执行进程，核对它使用的权限。</p><span class="blog-read">阅读全文</span></div>
</a>
<a id="证据、任务完成与企业决策"></a>
<a id="证据任务完成与企业决策"></a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/sandbox-block-evidence.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>Agent 沙箱安全测试：怎样确认操作真的被拦截？</h3><p>工具碰到了限制，还是 Agent 提前拒绝了？对照实际操作、正常对照和目标状态，再判断能否记为拦截成功。</p><span class="blog-read">阅读全文</span></div>
</a>
<a id="pii、文件与出站数据"></a>
<a id="pii文件与出站数据"></a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/pii-detection-and-delivery.html">
  <div class="blog-feature-copy"><p class="blog-meta">公开源码分析 · 已有证据</p><h3>Agent 敏感信息脱敏：检测命中后，原文还会发送吗？</h3><p>PII 命中后，原文仍可能送达。沿字段、处理动作和接收结果追踪，确认改写究竟影响了哪段文本。</p><span class="blog-read">阅读全文</span></div>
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
