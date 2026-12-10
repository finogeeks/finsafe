---
aside: false
sidebar: false
pageClass: fs-home
prev: false
next: false
---

<div class="fs-hero">
<div class="fs-hero-copy">

# Agent 照常干活，有风险的操作才拦下

FinShield（智安盾）用操作系统自带的沙箱，给 AI Agent 划定可以访问的范围。范围以内，读写文件、运行命令、调用模型都照常进行。越出范围的操作，由系统直接拒绝。

<div class="fs-actions">

[开始安装](getting-started/install.md) [先看效果](getting-started/demos.md)

</div>

Windows x64 · macOS（Apple 芯片）· Linux x86_64。演示不需要 Agent、账号和 API Key。

[English](../en/README.md) · [GitHub](https://github.com/finogeeks/finsafe) · [下载最新版](https://github.com/finogeeks/finsafe/releases/latest)

</div>
<div class="fs-hero-proof">

**同样两份文件，关闭和开启沙箱各读一次**

| 文件 | 关闭沙箱 | 开启沙箱 |
| --- | --- | --- |
| 项目简报 | 可读 | 可读 |
| 薪酬数据 | 可读 | `Operation not permitted` |

开启沙箱后，读取薪酬数据时终端显示：

```text
head: vault/HR-Salaries-2026.csv: Operation not permitted
```

这是 macOS（Apple 芯片）上的实际结果，命令行版本 0.11.48，文件是合成样例。运行 `./finsafe --visual` 可以自己重现，见[对照步骤](getting-started/demos.md#macos-和-linux对比文件访问)。

</div>
</div>

<span id="按主题浏览"></span>

## 照常使用，只拦风险

下面每一项都有两个结果：正常操作照常成功，有风险的操作被拒绝。

<div class="fs-cards">
<div class="fs-card">

### 只读和未授权的文件，改不了也删不掉

- <span class="fs-yes">照常</span> 在授权的工作目录里创建、读取和修改文件。
- <span class="fs-no">拦下</span> 覆盖或删除只读文件，读取未授权的私有文件。

Windows 0.11.84 和 macOS 的实际运行都观察到了这两个结果。Linux 上限制读取需要主机支持 Landlock。

[用自己的文件试一次](protection/file-access.md)

</div>
<div class="fs-card">

### 密钥和浏览器资料，Agent 读不到

- <span class="fs-yes">照常</span> 读取授权目录里的项目文件。
- <span class="fs-no">拦下</span> 读取 `.ssh`、`.aws` 以及 Chrome、Edge 用户资料等已列出的目录。

规则按路径生效。放在其他位置的密钥，需要自己加进规则。

[查看默认保护的目录](protection/defaults.md)

</div>
<div class="fs-card">

### 敏感内容发给模型之前被拦下

- <span class="fs-yes">照常</span> 普通消息通过检查，接收端正常收到。
- <span class="fs-no">拦下</span> 含身份证号的消息被阻止，接收端没有收到。也可以改为告警或询问。

这是 Windows 本机演示的结果。为实际使用的 Agent 开启内容检查，需要另外配置。

[运行 `finsafe demo inspector`](getting-started/demos.md#敏感信息发送前先过-inspector)

</div>
<div class="fs-card">

### 其他网站只能读取，上传被拦下

- <span class="fs-yes">照常</span> 向你指定的模型地址发送数据，用 GET 打开其他网页。
- <span class="fs-no">拦下</span> 向其他网站发送带正文的请求，例如用 POST 上传文件。

这是可选配置，Windows 0.11.87 已包含，目前还没有实际 Agent 的验收记录。网址和请求头仍然可能带出数据。

[查看 HTTP 请求规则](protection/network-pii.md#http-request-rules)

</div>
</div>

<span id="快速开始"></span>
<span id="agent-接入指南"></span>
<span id="继续使用你熟悉的-agent"></span>

## 不用换 Agent

继续用原来的 Agent 和原来的登录方式。FinShield 负责启动它，并限制它的执行进程。

![Codex、Claude Code、Pi、Gemini、Kimi Code、GitHub Copilot、Kilo、Hermes、OpenCode、DeepSeek Harness、WorkBuddy、千问、豆包及更多 Python／Node.js Agent CLI](../assets/agent-logos/finshield-agent-icons-light.png)

| 平台 | Agent | 接入方式 |
| --- | --- | --- |
| Windows | [DSH Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md)、[OpenCode Desktop](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md) | 插件 |
| Windows | [WorkBuddy](agents/workbuddy.md)、[Hermes Desktop](getting-started/install.md#hermes-desktop) | 从 FinShield 桌面入口启动 |
| Windows | [Codex CLI](agents/codex.md)、[Claude Code CLI](agents/claude.md) | 命令行 |
| Windows | [Kilo CLI](getting-started/install.md#kilo-cli) | 测试版插件 |
| macOS、Linux | Python／Node.js 命令行 Agent | 用 `finsafe run` 加载策略后启动 |

支持的版本和形态见[兼容矩阵](agents/compatibility.md)。接入自己的程序见[开发与集成](development/README.md)。

<span id="企业-ai-安全治理白皮书"></span>

## 和 Agent 自带的防护比

<div class="fs-split">
<div>

38 个 Windows 风险场景中，目标操作被阻止的场景数：

| Agent | 只用自带防护 | 加上 FinShield |
| --- | --- | --- |
| DSH | 0/38 | 38/38 |
| WorkBuddy | 9/38 | 38/38 |
| Codex CLI | 17/38 | 38/38 |
| Claude CLI | 2/38 | 38/38 |

来源是 2026-11-25 的 [Safety Arena](https://safety.finaios.ai/)。这项测评由开发 FinShield 的团队维护，[方法](https://safety.finaios.ai/methodology/)和[原始材料](https://github.com/finogeeks/agent-safety-arena)公开。结果只适用于被测的 Agent 版本和配置。macOS 和 Linux 还没有公开测评。

</div>
<div class="fs-limits">

**它不做什么**

- 允许写入的目录里，文件仍然可以被修改或删除。FinShield 不做备份。
- 没有通过 FinShield 启动的程序，不在保护范围内。
- DSH 和 OpenCode 的 Windows 插件默认使用宿主网络，不检查发给模型的内容。
- 外部 MCP 服务器、浏览器和远端服务，需要各自的权限控制。
- Windows 上，受保护的进程仍然可以读取同一桌面的屏幕。

完整说明见[哪些范围不受保护](overview/README.md#哪些范围不受保护)。不确定该不该用，先看[和内置沙箱、Docker、模型网关怎么选](overview/selection-guide.md)。

</div>
</div>

## 选择你的系统

<div class="fs-cards fs-cards-three">
<div class="fs-card">

### Windows

安装程序，带桌面悬浮控件和控制台。支持桌面版 Agent 和命令行 Agent。

[Windows 安装步骤](getting-started/install.md#windows)

</div>
<div class="fs-card">

### macOS

命令行工具，适用于 Apple 芯片。解压后用 `finsafe run` 启动 Agent。

[macOS 安装步骤](getting-started/install.md#macos)

</div>
<div class="fs-card">

### Linux

命令行工具，适用于 x86_64。需要先安装 `bubblewrap`。

[Linux 安装步骤](getting-started/install.md#linux)

</div>
</div>

装好之后，按[防护自检](protection/verify.md)各试一次允许的操作和被拒绝的操作。

<span id="深入了解安全机制"></span>
<span id="认识-finshield-与防护配置"></span>
<span id="架构与图示"></span>
<span id="pii-插件开发"></span>
<span id="企业方案与深入阅读"></span>
<span id="参考与支持"></span>

## 继续了解

| 你想知道 | 从这里看 |
| --- | --- |
| FinShield 能控制什么 | [产品概览](overview/README.md)、[防护范围](protection/README.md) |
| 怎样修改防护设置 | [配置项作用与生效](protection/configuration.md)、[CLI 参考](reference/cli-configuration.md) |
| 沙箱在各系统上怎样工作 | [安全原理](architecture/README.md)、[Windows](overview/windows.md)、[Linux 与 macOS](overview/linux-macos.md)、[图解](overview/finshield.html) |
| 实际测过什么 | [验证证据](reference/verification.md)、<a href="/zh-CN/blog/">技术博客</a>、<a href="/zh-CN/blog/appcontainer-child-processes.html">AppContainer 工具链兼容实测</a>、[文档与文章合集](reference/collection.md) |
| 团队怎样评估和试点 | [企业方案](enterprise/README.md)、[白皮书](resources/agent-security-governance.md) |
| 增加敏感信息检测规则 | [PII 开发包](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README-zh.md) |
| 遇到问题 | [常见问题](reference/faq.md)、[安装排错](getting-started/install.md#troubleshoot)、[获取帮助](getting-started/install.md#获取帮助) |

[版本记录](https://github.com/finogeeks/finsafe/blob/main/CHANGELOG.md) · [问题反馈](https://github.com/finogeeks/finsafe/issues/new/choose) · [企业联系](mailto:contact@finogeeks.com)
