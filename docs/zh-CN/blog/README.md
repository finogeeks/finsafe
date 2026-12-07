---
aside: false
---

# 技术博客

[English](../../en/blog/README.md)

<p class="blog-eyebrow">FINSHIELD ENGINEERING</p>

阅读 Agent 执行实测，以及数据防护边界的解释。PII、文件与网站三篇文章使用公开资料、合成示例及已有记录，没有新增产品试验。

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/appcontainer-child-processes.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测文章 · 执行隔离</p><h3>FinShield 如何让 Agent 的工具链在 AppContainer 中正常工作</h3><p>从制作 PPT 的工具链讲起：原生 AC 与 MXC 卡在哪里，FinShield 怎样让 Python、Node.js 和实际 Agent 执行代码继续工作。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/msys-git-bash-compatibility.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测文章 · GitBash兼容</p><h3>FinShield如何让GitBash在Windows沙箱中正常工作</h3><p>从Bash初始化、管道与命令组合，到WorkBuddy内核CodeBuddy和Hermes的实际执行入口，对照原生AC、MXC与FinShield的结果。</p><span class="blog-read">阅读全文</span></div>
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
