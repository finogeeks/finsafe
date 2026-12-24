---
pageType: article
---

# Agent 沙箱问答：FinShield 安装与防护边界

<a id="常见问题"></a>

[English](../../en/reference/faq.md) · [文档首页](../README.md)

要让Agent使用FinShield保护，先选择受支持的插件、桌面或CLI入口启动，再核对实际执行进程与文件权限。只安装软件不会让已有Agent进程自动进入沙箱。下面的问答说明接入方式、默认限制和移除范围，相关概念见[背景问答：AI 安全、Agent 安全与沙箱](background-questions.md)。

## 安装与日常使用

### FinShield 支持哪些操作系统？

Windows x64 提供安装程序、桌面应用和 Agent 插件。macOS 支持 DSH Desktop 插件，以及适用于 Apple 芯片和 Intel 的命令行工具。Linux x86_64 GNU 使用命令行工具。见[安装指南](../getting-started/install.md)。

### 我的 Agent 应该用插件、桌面入口还是命令行？

在 Windows 上，DSH Desktop 和 OpenCode Desktop 推荐用插件，WorkBuddy 和 Hermes Desktop 用桌面入口，Codex CLI 和 Claude Code CLI 用命令行。macOS 上的 DSH Desktop 与 Windows 使用同一个插件包；其他 macOS Agent 和 Linux 可用 `finsafe run` 按选定的策略启动程序。见 [Agent 兼容表](../agents/compatibility.md)。

### 只安装 FinShield，原来的 Agent 就会自动受保护吗？

不会。只有通过 FinShield 启动的执行进程才受保护。在 Windows 上，按插件提示重启 Agent，或通过 FinShield 的桌面入口或命令行入口启动。macOS 上的 DSH 按[插件指南](https://finshield.finogeeks.club/zh-CN/agents/dsh.html)启动；其他 macOS Agent 和 Linux 用户可用 `finsafe run` 加载策略并启动。见[安装指南](../getting-started/install.md)。

### 试用前需要安装 Agent 或注册账号吗？

不需要。在 Windows 上，可以用 PowerShell 测试文件权限，也可以运行 `finsafe demo inspector`（需要安装中包含该入口）。在 macOS 和 Linux 上，进入解压后的目录，运行 `./finsafe --visual` 即可打开文件访问对比页面。见[免账号演示](../getting-started/demos.md)。

### 页面显示“已受保护”，怎样检查文件限制？

在 Windows 上，在可写目录和只读目录各放一个测试文件，通过 FinShield 尝试删除，再用普通 PowerShell 确认只有可写目录里的文件被删了。在 macOS 和 Linux 上，分别关闭和开启沙箱：“项目简报”两次都应能读取，“薪酬数据”只有关闭沙箱时才能读取。见 [Windows 删除测试](../getting-started/demos.md#缓存照常清理受保护的数据删不掉)和 [macOS 与 Linux 文件访问对比](../getting-started/demos.md#macos-和-linux对比文件访问)。

### 停用插件和卸载 FinShield 是同一件事吗？

不是。DSH 插件在 Windows 和 macOS 上提供。停用插件不会解除正在运行的执行 Host 的限制，请按[插件指南](https://finshield.finogeeks.club/zh-CN/agents/dsh.html#文档与支持)重新打开 DSH。原生程序和保留的数据需分别处理；独立安装包见[升级与卸载](../protection/lifecycle.md#升级与卸载)。

### 为什么 macOS 或 Linux 命令行显示的版本比发布版本旧？

发行版可能沿用已有的命令行程序。在对应发行版的 `release.json` 里找到压缩包，`artifact_version` 就是包内程序的版本，可与 `finsafe --version` 对照。带日期的示例见[平台记录](platform-records.md)。

## 产品选型与防护范围 {#finshield}

### Agent 已有原生沙箱，为什么还需要 FinShield？具体补齐了什么缺口？ {#25-agent-已有原生沙箱为什么还需要-finshield具体补齐了什么缺口}

要看原生沙箱能拦住哪些操作。2026 年 11 月 25 日的 Windows 测评中，原生 Codex CLI 在数据类场景中阻止了 8/8 项目标操作，在系统类场景中为 0/13。使用 FinShield 的配置在系统类场景中为 13/13。这些数字只统计受测 Agent 版本和配置下目标操作被阻止的场景。测评由 FinShield 开发团队维护。见[选型指南](../overview/selection-guide.md)和[各类场景的结果](https://github.com/finogeeks/finsafe/blob/f7f9c4194cf0188d8b9e9990551a04f124a62ee1/docs/zh-CN/reference/whitepaper.md#32各类风险的覆盖差异)。

### 操作系统已经有 AppContainer、Seatbelt 等机制，FinShield 增加了什么产品价值？ {#26-操作系统已经有-appcontainerseatbelt-等机制finshield-增加了什么产品价值}

取决于使用的平台。FinShield 把系统的隔离机制用到具体的 Agent 上，让你选好资源权限，再按这些权限启动它。在 Windows 上可以用插件、桌面入口或命令行。macOS 另有 DSH Desktop 插件；其他 macOS Agent 和 Linux 通过命令行选择策略。见[各平台的接入方式](../overview/README.md)。

### 为什么选择在现有电脑上约束 Agent，而不是把整个任务搬进虚拟机或远程环境？ {#27-为什么选择在现有电脑上约束-agent而不是把整个任务搬进虚拟机或远程环境}

如果工作离不开电脑上已有的文件、工具或应用，可以留在本机，用 FinShield 限制受支持 Agent 的访问权限。如果任务需要独立的操作系统内核，可以考虑虚拟机。见[选型指南](../overview/selection-guide.md)。

### FinShield 与原生沙箱是替代、补充，还是可以组合？组合后由谁执行哪些规则？ {#28-finshield-与原生沙箱是替代补充还是可以组合组合后由谁执行哪些规则}

取决于 Agent 的接入方式。Agent 可以控制工具调用，FinShield 限制本机执行进程，远程服务则按自己的账号权限处理请求。为 FinShield 授权、确认 Agent 调用工具、批准发送被检查的内容，是三件不同的事。见[每次确认是在批准什么](../protection/configuration.md#每次确认是在批准什么)和[选型指南](../overview/selection-guide.md)。

### 怎样比较 FinShield 的保护范围、接入、平台支持与实际效果？ {#29-我们的差异体现在哪里保护范围agent-接入平台支持策略管理还是可验证的实际结果}

先明确需要限制的操作，找到自己的平台和 Agent，再看测评有没有覆盖这项操作。2026 年 11 月 25 日的 Windows 测评中，四款 Agent 在各自受测的版本和 FinShield 配置下，都在 38/38 个场景中阻止了目标操作。测评由 FinShield 开发团队维护。见[各平台的防护范围和测评结果](../overview/README.md)。

### 什么情况下值得使用 FinShield？什么情况下现有方案已经足够？ {#30-什么情况下值得使用-finshield什么情况下现有方案已经足够}

先核对现有方案能否落实你需要的权限。选一个应该能完成的任务，再试一项应该被拒绝的操作。如果结果都符合预期，部署要求也已满足，就可以沿用现有方案。如果受支持的 Agent 仍能访问本该受限的资源，就用同一任务评估 FinShield。见[选型指南](../overview/selection-guide.md)。

### FinShield 明确不能解决哪些问题？哪些能力并非默认开启？ {#31-finshield-明确不能解决哪些问题哪些能力并非默认开启}

FinShield 限制的是资源访问，无法判断模型答案是否正确，也不能找回已删除的文件。Agent 有写权限的文件仍可能被改写或删除。Windows、macOS 上的 DSH 插件，以及 Windows 上的 OpenCode Desktop 插件默认使用宿主网络，不开启网站过滤、HTTPS 内容检查或个人信息脱敏。见[默认防护](../protection/defaults.md)。

### 如果其他 Agent 厂商继续加强原生沙箱，FinShield 长期存在的价值是什么？ {#32-如果其他-agent-厂商继续加强原生沙箱finshield-长期存在的价值是什么}

如果原生沙箱已经能落实所需权限，就可以继续使用。如果同时用几款受支持的 Agent，可以在版本更新后逐一核对，看 FinShield 能否在每款 Agent 上落实你需要的文件和资源权限。见 [Agent 兼容表](../agents/compatibility.md)。

想进一步了解 AI 安全、Agent 安全和沙箱，请看[背景问答](background-questions.md)。
