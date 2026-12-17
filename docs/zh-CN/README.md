---
pageType: reference
aside: false
sidebar: false
pageClass: fs-home
prev: false
next: false
---

<div class="fs-hero">
<div class="fs-hero-copy">

# 零信任 · 零侵入 · 低延迟

为现有智能体接入操作系统级沙箱防护。

FinShield（智安盾）用操作系统的沙箱约束运行工具的进程。Agent 按你选的策略读文件、写工作区、运行命令或访问网络。第一次使用，可以先看下面的文件对照，再按自己的系统安装。

<div class="fs-actions">

[下载个人版](getting-started/download.md) [先看效果](getting-started/demos.md)

</div>

[English](../en/README.md) · [GitHub](https://github.com/finogeeks/finsafe) · [下载个人版](getting-started/download.md)

</div>
<div class="fs-hero-proof">

**同样两份文件，关沙箱读一次，开沙箱读一次**

| 文件 | 关闭沙箱 | 开启沙箱 |
| --- | --- | --- |
| 项目简报 | 可读 | 可读 |
| 薪酬数据 | 可读 | 读不到 |

开启沙箱后读薪酬数据，终端显示：

```text
head: vault/HR-Salaries-2026.csv: Operation not permitted
```

这是 macOS 上的实测输出，可以[自己跑一遍](getting-started/demos.md#macos-和-linux对比文件访问)。

</div>
</div>

<div class="fs-cards fs-cards-three">
<div class="fs-card">

房贷复核模板里的隐藏指令让 Codex 调用了邮件工具。FinShield **保留了核对工作，同时拒绝邮件工具读取 PDF 原件**。

[查看房贷附件外传对照](blog/cases/codex-loan-attachment.md)

</div>
<div class="fs-card">

未启用 FinShield 时，DSH 按教程夹带的指令发出了测试资料。启用后，**Inspector 拦截了外发请求**。

[对比 DSH 两次运行的接收结果](blog/cases/dsh-tutorial-exfiltration.md)

</div>
<div class="fs-card">

Linux 上每条命令都新建执行环境。1,000 并发文件操作中，单条命令中位耗时为 FinSAFE 测试构建 **4.341 秒**、Docker **23.115 秒**。

[查看 Linux 延迟实测](blog/linux-sandbox-performance.md)

</div>
</div>

<span id="按主题浏览"></span>

## 照常使用，只拦风险

<div class="fs-cards">
<div class="fs-card">

<a id="只读文件改不了没授权的文件读不到"></a>

### 只读文件改不了，拒绝读取的文件打不开

- <span class="fs-yes">照常</span> 在工作目录里新建、读取、修改文件
- <span class="fs-no">拦下</span> 覆盖或删除只读文件，读取策略明确拒绝的私有文件

[用自己的文件试一次](protection/file-access.md)

</div>
<div class="fs-card">

<a id="密钥和浏览器资料agent读不到"></a>

### Windows插件怎样保护密钥和浏览器资料

- <span class="fs-yes">照常</span> 读取项目目录里的文件
- <span class="fs-no">拦下</span> 使用列出这些拒绝路径的 Windows 插件配置时，读取 `.ssh`、`.aws` 和 Chrome、Edge 的用户资料目录

[默认保护哪些目录](protection/defaults.md)

</div>
<div class="fs-card">

<a id="敏感内容在发给模型之前拦下"></a>

### 敏感内容发送前，按策略阻止、告警或询问

- <span class="fs-yes">照常</span> 本机 Inspector 演示中，普通消息到达模拟接收端
- <span class="fs-no">拦下</span> 合成身份证号触发 Block，演示返回阻止请求的结果

选择告警或“允许一次”时，演示接收端报告收到原文。Block 试次缺少独立的接收端对照，交付结果仍无法确定。

[试用本机演示](protection/pii.md) · [哪些接收结果有记录](reference/pii-delivery-2026-12-07.md#trials)

</div>
<div class="fs-card">

<a id="其他网站只能读上传被拦下"></a>

### 按网站限制HTTP请求方法

- <span class="fs-yes">照常</span> 开启请求规则后，可以给一个指定 API 放行所需方法，例如 POST
- <span class="fs-no">拦下</span> 其余获准目标若只允许无正文的 GET 和 HEAD，向它们发送的 POST 会被拒绝

GET 的查询参数仍可带出文本。见[网站与请求规则](protection/network-rules.md)中的配置示例、适用版本和 HTTPS 条件。

</div>
</div>

<span id="快速开始"></span>
<span id="agent-接入指南"></span>
<span id="继续使用你熟悉的-agent"></span>

## 不用换Agent

继续使用原来的 Agent 和账号。

![Codex、Claude Code、Pi、Gemini、Kimi Code、GitHub Copilot、Kilo、Hermes、OpenCode、DeepSeek Harness、WorkBuddy、千问、豆包及更多Python、Node.js命令行Agent](../assets/agent-logos/finshield-agent-icons-light.png)

| 平台 | Agent | 接入方式 |
| --- | --- | --- |
| Windows | [OpenCode Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md) | 插件 |
| Windows、macOS | [DSH Desktop](https://finshield.finogeeks.club/zh-CN/agents/dsh.html) | 插件 |
| Windows | [WorkBuddy](agents/workbuddy.md)、[Hermes Desktop](agents/hermes.md#hermes-desktop) | 从FinShield桌面入口启动 |
| Windows | [Codex CLI](agents/codex.md)、[Claude Code CLI](agents/claude.md) | 命令行 |
| Windows | [Kilo CLI](agents/kilo.md#kilo-cli) | 插件 |
| macOS、Linux | Python、Node.js命令行Agent | 先按 [macOS](getting-started/install.md#macos) 或 [Linux](getting-started/install.md#linux) 指南安装，再[启动 Agent](agents/README.md#macos和linux用命令行启动) |

支持的版本见[兼容矩阵](agents/compatibility.md)，接入自己的程序见[开发与集成](development/README.md)。

<span id="企业-ai-安全治理白皮书"></span>

## 和Agent自带的防护比

同一组 38 个 Windows 风险场景，各入口分别拦住了多少个？下表给出当次测评的计数。

| Agent | 只用自带防护 | 加上FinShield |
| --- | --- | --- |
| DSH | 0/38 | 38/38 |
| WorkBuddy | 9/38 | 38/38 |
| Codex CLI | 17/38 | 38/38 |
| Claude CLI | 2/38 | 38/38 |

数据来自 2026-11-25 的 [Safety Arena](https://safety.finaios.ai/)，测评由 FinShield 团队维护，[方法](https://safety.finaios.ai/methodology/)和[原始材料](https://github.com/finogeeks/agent-safety-arena)公开。

管不到的情况见[哪些范围不受保护](overview/README.md#哪些范围不受保护)。拿不准是否需要 FinShield，可以看[和内置沙箱、Docker、模型网关怎么选](overview/selection-guide.md)。

## 选择你的系统

<div class="fs-cards fs-cards-three">
<div class="fs-card">

### Windows

使用桌面插件，直接看 [OpenCode Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md) 或 [DSH Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md) 插件指南。

[其他 Agent 的 Windows 安装步骤](getting-started/install.md#windows)

</div>
<div class="fs-card">

### macOS

DSH Desktop 可用[插件](https://finshield.finogeeks.club/zh-CN/agents/dsh.html)接入。其他 Agent 使用 Apple 芯片或 Intel 的命令行工具。

[在 macOS 上安装](getting-started/install.md#macos) → [启动 Agent](agents/README.md#macos和linux用命令行启动)

</div>
<div class="fs-card">

### Linux

适用于 x86_64 的命令行工具，先装 `bubblewrap`。

[在 Linux 上安装](getting-started/install.md#linux) → [启动 Agent](agents/README.md#macos和linux用命令行启动)

</div>
</div>

启动 Agent 后做一次[防护自检](protection/verify.md)，确认允许的操作能成功，禁止的操作会被拒绝。

<span id="深入了解安全机制"></span>
<span id="认识-finshield-与防护配置"></span>
<span id="架构与图示"></span>
<span id="pii-插件开发"></span>
<span id="企业方案与深入阅读"></span>
<span id="参考与支持"></span>

## 继续了解

| 想了解 | 看这里 |
| --- | --- |
| FinShield能控制什么 | [为什么用FinShield](overview/README.md)、[防护范围](protection/README.md) |
| 怎样改防护设置 | [修改设置并生效](protection/configuration.md)、[CLI参考](reference/cli-configuration.md) |
| 沙箱在各系统上怎样工作 | [安全原理](architecture/README.md)、[Windows](overview/windows.md)、[Linux与macOS](overview/linux-macos.md)、[图解](overview/finshield.html) |
| 实际测过什么 | [验证证据](reference/verification.md)、<a href="/zh-CN/blog/">技术博客</a>、<a href="/zh-CN/blog/appcontainer-child-processes.html">AppContainer工具链兼容实测</a>、[文档与文章合集](reference/collection.md) |
| 团队怎样评估和试点 | [企业方案](enterprise/README.md)、[白皮书](resources/agent-security-governance.md) |
| 增加敏感信息检测规则 | [PII开发包](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README-zh.md) |
| 遇到问题 | [常见问题](reference/faq.md)、[安装排错](getting-started/troubleshoot.md#troubleshoot)、[获取帮助](getting-started/troubleshoot.md#获取帮助) |

[版本记录](https://github.com/finogeeks/finsafe/blob/main/CHANGELOG.md) · [问题反馈](https://github.com/finogeeks/finsafe/issues/new/choose) · [企业联系](mailto:contact@finogeeks.com)
