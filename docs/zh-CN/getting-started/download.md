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

# 下载 FinShield 个人版

Windows x64 桌面客户端；macOS 与 Linux 命令行工具。

FinShield 个人版按产品条款免费使用。选择你的系统，下载按钮会打开最新正式发行页，再选择对应文件。

[English](../../en/getting-started/download.md) · [发行记录](https://github.com/finogeeks/finsafe/releases)

</div>

## 选择你的系统

<div class="fs-cards fs-cards-three fs-platforms">
<div class="fs-card" id="windows">

### Windows

**x64 · 桌面客户端**

在最新发行页选择以 `-x64-setup.exe` 结尾的文件。安装包包含桌面入口和命令行工具。

<div class="fs-actions">

[获取 Windows 安装包](https://github.com/finogeeks/finsafe/releases/latest)

</div>

[Windows 安装指南](install.md#windows)

</div>
<div class="fs-card" id="macos">

### macOS

**Apple 芯片 / Intel · 命令行**

两种芯片均可使用 Homebrew。最新发行页还提供以 `-macos-arm64.tar.zst` 结尾的 Apple 芯片归档。

<div class="fs-actions">

[获取 macOS 归档](https://github.com/finogeeks/finsafe/releases/latest)

</div>

[Homebrew 与 macOS 安装指南](install.md#homebrew) · [DSH Desktop 插件](https://finshield.finogeeks.club/zh-CN/agents/dsh.html)

</div>
<div class="fs-card" id="linux">

### Linux

**x86_64 GNU · 命令行**

选择以 `-linux-x64.tar.zst` 结尾的归档。按主机指南安装依赖，并检查沙箱能力。

<div class="fs-actions">

[获取 Linux 归档](https://github.com/finogeeks/finsafe/releases/latest)

</div>

[Linux 安装指南](install.md#linux)

</div>
</div>

发行页提供下载镜像、校验文件和更新说明。需要预览版或历史版本，请打开[全部发行记录](https://github.com/finogeeks/finsafe/releases)。

## 装好之后，接入你的 Agent

[选择 Agent 接入方式](../agents/README.md)，再用允许和禁止两种操作[检查保护是否生效](../protection/verify.md)。各 Agent 形态有自己的接入步骤，安装客户端不会自动保护所有正在运行的应用。

> **限制**
>
> - Windows 提供桌面客户端；macOS 与 Linux 提供命令行工具，启动 Agent 前按对应平台完成主机设置。
> - Agent 接入与防护范围取决于平台、入口和配置。请查看[兼容范围](../agents/compatibility.md)和[各平台记录](../reference/platform-records.md)。

[先看效果](demos.md) · [获取帮助](troubleshoot.md#获取帮助) · [团队部署](../enterprise/README.md)
