---
pageType: capability
aside: false
sidebar: false
pageClass: fs-home fs-download
prev: false
next: false
---

<div class="fs-download-hero">

<p class="fs-eyebrow">FINSHIELD 个人版</p>

<a id="下载-finshield-个人版"></a>

# Agent 沙箱下载：FinShield 个人版

Windows x64 桌面客户端；macOS 与 Linux 命令行工具。

FinShield 个人版按产品条款免费使用。按系统和处理器选择最新正式版，在本机的操作系统沙箱中运行支持接入的 Agent 工具。需要 Agent 插件时，查看[对应的安装指南](#agent-插件)。

[English](../../en/getting-started/download.md) · [发行记录](https://github.com/finogeeks/finsafe/releases)

</div>

## 选择你的系统

<ReleaseDownloads>
<div class="fs-cards fs-cards-three fs-platforms">
<div class="fs-card" id="windows">

<span class="fs-platform-symbol" aria-hidden="true">⊞</span>

### Windows

**x64 · 桌面客户端**

在最新发行页选择以 `-x64-setup.exe` 结尾的文件。安装包包含桌面入口和命令行工具。

<div class="fs-download-options">

<a class="fs-download-button" data-release-asset="windows" href="https://github.com/finogeeks/finsafe/releases/latest">下载 Windows 版 <span aria-hidden="true">↓</span></a>

<span class="fs-download-format">.exe 安装包 · x64</span>

</div>

[Windows 安装指南](install.md#windows)

</div>
<div class="fs-card" id="macos">

<span class="fs-platform-symbol" aria-hidden="true">⌘</span>

### macOS

**Apple 芯片 / Intel · 命令行**

按 Mac 的处理器选择归档。两种芯片均可使用 Homebrew。

<div class="fs-download-options">

<a class="fs-download-button" data-release-asset="macos-arm64" href="https://github.com/finogeeks/finsafe/releases/latest">下载 Apple 芯片版 <span aria-hidden="true">↓</span></a>

<span class="fs-download-format">.tar.zst · arm64</span>

<a class="fs-download-button" data-release-asset="macos-intel" href="https://github.com/finogeeks/finsafe/releases/latest">下载 Intel 版 <span aria-hidden="true">↓</span></a>

<span class="fs-download-format">.tar.zst · x86_64</span>

</div>

[Homebrew 安装](install.md#homebrew) · [DSH Desktop 插件](https://finshield.finogeeks.club/zh-CN/agents/dsh.html)

</div>
<div class="fs-card" id="linux">

<span class="fs-platform-symbol" aria-hidden="true">&gt;_</span>

### Linux

**x86_64 GNU · 命令行**

选择以 `-linux-x64.tar.zst` 结尾的归档。按主机指南安装依赖，并检查沙箱能力。

<div class="fs-download-options">

<a class="fs-download-button" data-release-asset="linux" href="https://github.com/finogeeks/finsafe/releases/latest">下载 Linux 版 <span aria-hidden="true">↓</span></a>

<span class="fs-download-format">.tar.zst 归档 · x64</span>

</div>

[Linux 安装指南](install.md#linux)

</div>
</div>

</ReleaseDownloads>

<div class="fs-download-help">

发行页提供下载镜像、校验文件和更新说明。需要预览版或历史版本，请打开[全部发行记录](https://github.com/finogeeks/finsafe/releases)。

**不确定 Mac 的芯片？** 打开苹果菜单 → 关于本机。“芯片”栏对应 Apple 芯片；“处理器”栏含 Intel 则对应 Intel Mac。

Intel 归档文件名以 `-x86_64-apple-darwin.tar.zst` 结尾。Apple 芯片归档以 `-macos-arm64.tar.zst` 结尾。

</div>

## Agent 插件

| 应用 | 支持平台 | 分发方式 | 安装说明 |
| --- | --- | --- | --- |
| DSH Desktop | Windows / macOS（Apple 芯片） | npm | [查看说明](https://finshield.finogeeks.club/zh-CN/agents/dsh.html) |
| OpenCode Desktop | Windows | npm | [查看说明](https://finshield.finogeeks.club/zh-CN/agents/opencode.html) |
| Kilo CLI | Windows | npm | [查看说明](https://finshield.finogeeks.club/zh-CN/agents/kilo.html) |
| Hermes Desktop | Windows | Git | [查看说明](https://github.com/finogeeks/finsafe/tree/main/integrations/hermes/windows#readme) |

## 装好之后，接入你的 Agent

<div class="fs-download-next">

[选择 Agent 接入方式](../agents/README.md)，再用允许和禁止两种操作[检查保护是否生效](../protection/verify.md)。各 Agent 形态有自己的接入步骤，安装客户端不会自动保护所有正在运行的应用。

</div>

> **限制**
>
> - Windows 提供桌面客户端；macOS 与 Linux 提供命令行工具，启动 Agent 前按对应平台完成主机设置。
> - Agent 接入与防护范围取决于平台、入口和配置。请查看[兼容范围](../agents/compatibility.md)和[各平台记录](../reference/platform-records.md)。

[先看效果](demos.md) · [获取帮助](troubleshoot.md#获取帮助) · [团队部署](../enterprise/README.md)
