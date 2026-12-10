---
aside: false
sidebar: false
pageClass: fs-home
prev: false
next: false
---

<div class="fs-hero">
<div class="fs-hero-copy">

# Agent照常干活，有风险的操作才拦下

FinShield（智安盾）用操作系统自带的沙箱给Agent划一个范围：范围内读写文件、跑命令、调模型都不受影响，越界的操作由系统直接拒绝

<div class="fs-actions">

[开始安装](getting-started/install.md) [先看效果](getting-started/demos.md)

</div>

[English](../en/README.md) · [GitHub](https://github.com/finogeeks/finsafe) · [下载最新版](https://github.com/finogeeks/finsafe/releases/latest)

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

macOS实测输出，[自己跑一遍](getting-started/demos.md#macos-和-linux对比文件访问)

</div>
</div>

<span id="按主题浏览"></span>

## 照常使用，只拦风险

<div class="fs-cards">
<div class="fs-card">

### 只读文件改不了，没授权的文件读不到

- <span class="fs-yes">照常</span> 在工作目录里新建、读取、修改文件
- <span class="fs-no">拦下</span> 覆盖或删除只读文件，读取没授权的私有文件

[用自己的文件试一次](protection/file-access.md)

</div>
<div class="fs-card">

### 密钥和浏览器资料，Agent读不到

- <span class="fs-yes">照常</span> 读取项目目录里的文件
- <span class="fs-no">拦下</span> 读取`.ssh`、`.aws`和Chrome、Edge的用户资料目录

[默认保护哪些目录](protection/defaults.md)

</div>
<div class="fs-card">

### 敏感内容在发给模型之前拦下

- <span class="fs-yes">照常</span> 普通消息正常发出
- <span class="fs-no">拦下</span> 带身份证号的消息发不出去，也可以改成告警或询问

[运行`finsafe demo inspector`看一遍](getting-started/demos.md#敏感信息发送前先过-inspector)

</div>
<div class="fs-card">

### 其他网站只能读，上传被拦下

- <span class="fs-yes">照常</span> 把数据发给你指定的模型，浏览其他网页
- <span class="fs-no">拦下</span> 往其他网站上传文件、提交数据

[需要手动开启，看配置方法](protection/network-pii.md#http-request-rules)

</div>
</div>

<span id="快速开始"></span>
<span id="agent-接入指南"></span>
<span id="继续使用你熟悉的-agent"></span>

## 不用换Agent

Agent和账号都用原来的

![Codex、Claude Code、Pi、Gemini、Kimi Code、GitHub Copilot、Kilo、Hermes、OpenCode、DeepSeek Harness、WorkBuddy、千问、豆包及更多Python／Node.js Agent CLI](../assets/agent-logos/finshield-agent-icons-light.png)

| 平台 | Agent | 接入方式 |
| --- | --- | --- |
| Windows | [DSH Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md)、[OpenCode Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md) | 插件 |
| Windows | [WorkBuddy](agents/workbuddy.md)、[Hermes Desktop](getting-started/install.md#hermes-desktop) | 从FinShield桌面入口启动 |
| Windows | [Codex CLI](agents/codex.md)、[Claude Code CLI](agents/claude.md) | 命令行 |
| Windows | [Kilo CLI](getting-started/install.md#kilo-cli) | 测试版插件 |
| macOS、Linux | Python／Node.js命令行Agent | 用`finsafe run`启动 |

支持的版本见[兼容矩阵](agents/compatibility.md)，接入自己的程序见[开发与集成](development/README.md)

<span id="企业-ai-安全治理白皮书"></span>

## 和Agent自带的防护比

38个Windows风险场景里，拦住了多少个

| Agent | 只用自带防护 | 加上FinShield |
| --- | --- | --- |
| DSH | 0/38 | 38/38 |
| WorkBuddy | 9/38 | 38/38 |
| Codex CLI | 17/38 | 38/38 |
| Claude CLI | 2/38 | 38/38 |

数据来自2026-11-25的[Safety Arena](https://safety.finaios.ai/)，测评由FinShield团队维护，[方法](https://safety.finaios.ai/methodology/)和[原始材料](https://github.com/finogeeks/agent-safety-arena)公开

管不到的情况见[哪些范围不受保护](overview/README.md#哪些范围不受保护)，拿不准该不该用，看[和内置沙箱、Docker、模型网关怎么选](overview/selection-guide.md)

## 选择你的系统

<div class="fs-cards fs-cards-three">
<div class="fs-card">

### Windows

安装程序，带桌面悬浮控件和控制台，桌面版和命令行Agent都能用

[Windows安装步骤](getting-started/install.md#windows)

</div>
<div class="fs-card">

### macOS

命令行工具，Apple芯片，解压后用`finsafe run`启动Agent

[macOS安装步骤](getting-started/install.md#macos)

</div>
<div class="fs-card">

### Linux

命令行工具，x86_64，先装`bubblewrap`

[Linux安装步骤](getting-started/install.md#linux)

</div>
</div>

装好后按[防护自检](protection/verify.md)试两次：一个该成功的操作，一个该被拒绝的操作

<span id="深入了解安全机制"></span>
<span id="认识-finshield-与防护配置"></span>
<span id="架构与图示"></span>
<span id="pii-插件开发"></span>
<span id="企业方案与深入阅读"></span>
<span id="参考与支持"></span>

## 继续了解

| 想了解 | 看这里 |
| --- | --- |
| FinShield能控制什么 | [产品概览](overview/README.md)、[防护范围](protection/README.md) |
| 怎样改防护设置 | [配置项作用与生效](protection/configuration.md)、[CLI参考](reference/cli-configuration.md) |
| 沙箱在各系统上怎样工作 | [安全原理](architecture/README.md)、[Windows](overview/windows.md)、[Linux与macOS](overview/linux-macos.md)、[图解](overview/finshield.html) |
| 实际测过什么 | [验证证据](reference/verification.md)、<a href="/zh-CN/blog/">技术博客</a>、<a href="/zh-CN/blog/appcontainer-child-processes.html">AppContainer工具链兼容实测</a>、[文档与文章合集](reference/collection.md) |
| 团队怎样评估和试点 | [企业方案](enterprise/README.md)、[白皮书](resources/agent-security-governance.md) |
| 增加敏感信息检测规则 | [PII开发包](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README-zh.md) |
| 遇到问题 | [常见问题](reference/faq.md)、[安装排错](getting-started/install.md#troubleshoot)、[获取帮助](getting-started/install.md#获取帮助) |

[版本记录](https://github.com/finogeeks/finsafe/blob/main/CHANGELOG.md) · [问题反馈](https://github.com/finogeeks/finsafe/issues/new/choose) · [企业联系](mailto:contact@finogeeks.com)
