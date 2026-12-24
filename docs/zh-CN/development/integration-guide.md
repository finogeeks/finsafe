---
pageType: task
---

# Agent CLI 集成：选择执行入口与进程范围

<a id="接入方式与cli示例"></a>

[English](../../en/development/integration-guide.md)

用FinShield CLI接入自有命令时，选择与平台、版本匹配的配置，再启动受保护进程。已有Agent先按它的插件、桌面或CLI指南接入；扩展敏感文本检测则使用PII开发包。

先用下面的表选入口。要接入自己的桌面应用，还要安排好三件事：宿主怎样启动受保护进程、怎样处理进程退出、怎样更新组件

开始之前，核对已安装产品的版本和它的[配置接口](../reference/cli-configuration.md)。各Agent的版本依据在[兼容范围](../agents/compatibility.md)。Windows上的命令和文件检查在[Windows CLI接入示例](integration-cli-example.md)，运行命令之前先做完那一页的配置和准备

## 按任务选入口

| 你的目标 | 建议入口 | 接入后还要确认 |
| --- | --- | --- |
| 在已支持的Agent里使用保护 | 打开对应的[Agent指南](../agents/README.md)，优先用已经发布的插件或桌面入口 | 确认实际执行的Host已经受保护，并确认当前配置允许哪些操作 |
| 从终端运行Codex或Claude | 打开[Codex CLI](../agents/codex.md)或[Claude Code CLI](../agents/claude.md) | 确认Codex的TUI连到受保护服务，并确认Claude的工具和shell在目标环境里可用 |
| 包住自己的命令或工具 | 使用和平台、发行版、配置相匹配的通用CLI。Windows模板在[Windows CLI接入示例](integration-cli-example.md) | 核对程序、依赖、配置目录、文件访问、网络访问、子进程和退出行为 |
| 给自己的桌面产品做原生接入 | 先分清宿主进程、执行进程和更新流程，再确认SDK和交付版本 | 确认应用适配、授权、状态和生命周期都有约定。只改一个集成名称是不够的 |
| 增加敏感信息检测或脱敏规则 | 打开[Windows PII开发包](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README-zh.md) | 确认真实请求经过检查路径，确认检测结果怎样影响发送，并核对插件许可 |
| 需要企业管理和组织级交付 | 打开[企业方案](../enterprise/README.md) | 联系并确认环境、试点范围、授权和交付要求 |

Linux和macOS的通用CLI示例，与Windows的有效配置入口不同。按[平台条件](../overview/linux-macos.md)和对应的[安装入口](../getting-started/install.md)选择。不要互换策略文件，也不要把Windows命令原样用在Linux或macOS上

## 哪些进程在保护里

普通终端把已授权的配置和命令交给FinShield CLI。CLI再启动受保护进程，以及这个任务创建的工具子进程

```mermaid
flowchart LR
    T[普通终端或宿主] --> F[FinShield CLI]
    F --> P[受保护命令进程]
    P --> C[该任务创建的工具子进程]
```

普通终端、单独的更新器，或已经在运行的桌面进程，不会因为这次调用就进入同一保护范围。程序若把工作交给一个已有的外部服务，要另外确认那个服务的身份和权限。应用已经连上，和执行进程受保护，要分成两次核对

## SDK和PII做的事不同

DSH和OpenCode插件通过公开的[FinSAFE Node SDK](https://www.npmjs.com/package/@finogeeks2026/finsafe-sdk)调用原生模块。开发新的桌面宿主时，要让SDK、原生组件和应用的版本对上。还要处理授权、状态和生命周期

不要依赖未公开的内部请求结构。需要这种适配时，先[联系并确认集成范围](../enterprise/README.md)

PII插件接收已经选定的文本，返回检测结果，也可以返回改写结果。它不启动Agent，也不授予权限

本地开发和真实产品接入见[PII开发包](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README-zh.md)和[脱敏示例](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md)。商用前先核对许可。参数、生效规则和证据记录见[CLI与配置参考](../reference/cli-configuration.md)

报告问题时带上产品版本、平台、应用版本和实际入口。再带上脱敏后的配置范围、原始错误，以及允许和拒绝的对照结果

## 示例步骤在哪里

<a id="最小-windows-cli-接入"></a>

| 你要找的 | 现在在这里 |
| --- | --- |
| 在Windows x64独立安装上安装、准备并启动PowerShell | [准备并启动](integration-cli-example.md#准备并启动) |
| 在受保护进程里检查文件 | [在受保护进程里检查](integration-cli-example.md#在受保护进程里检查) |
| 收尾，并换成你自己的程序 | [收尾](integration-cli-example.md#收尾) |
