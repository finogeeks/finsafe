---
aside: false
---

# 技术博客

[English](../../en/blog/README.md)

<p class="blog-eyebrow">FINSHIELD ENGINEERING</p>

这些文章记录 Agent 工具链在 Windows 沙箱中的兼容性实验：从具体代码和错误出发，比较不同配置下的执行结果。

<div class="blog-feature-wrap">
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/appcontainer-child-processes.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测文章 · 执行隔离</p><h3>AppContainer 中的 Agent 工具链：兼容性实测</h3><p>对照原生 AC、MXC 1.0.1 与 FinShield 0.11.72，检查 Python、Node.js 子进程及六个实际 Agent 执行入口。</p><span class="blog-read">阅读全文</span></div>
</a>
<a class="blog-feature blog-feature-editorial" href="/zh-CN/blog/msys-git-bash-compatibility.html">
  <div class="blog-feature-copy"><p class="blog-meta">实测文章 · GitBash兼容</p><h3>Git Bash 与 AppContainer：MSYS 兼容性实测</h3><p>区分 MSYS 初始化错误、MXC 超时与兼容 DLL 复测，检查 CodeBuddy 的模型工具调用和 Hermes 的 Shell 组件。</p><span class="blog-read">阅读全文</span></div>
</a>
</div>

实际接入请查阅[兼容矩阵](../agents/compatibility.md)与[安装指南](../getting-started/install.md)。
