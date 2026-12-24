---
pageType: capability
aside: false
sidebar: false
pageClass: fs-home fs-download
prev: false
next: false
---

<div class="fs-download-hero">

<p class="fs-eyebrow">FINSHIELD PERSONAL EDITION</p>

<a id="download-finshield-personal-edition"></a>

# AI agent sandbox download: FinShield Personal Edition

Windows x64 desktop client; macOS and Linux command-line tools.

FinShield Personal Edition is free to use under its product terms. Choose your system and processor to get the latest stable release for sandboxing supported Agent tools on your computer. If you want an Agent plugin, use its [installation guide below](#agent-plugins).

[中文](../../zh-CN/getting-started/download.md) · [Release history](https://github.com/finogeeks/finsafe/releases)

</div>

## Download for your system

<ReleaseDownloads>
<div class="fs-cards fs-cards-three fs-platforms">
<div class="fs-card" id="windows">

<span class="fs-platform-symbol" aria-hidden="true">⊞</span>

### Windows

**x64 · Desktop client**

Choose the file ending in `-x64-setup.exe` in the latest release. The installer includes the desktop entry and command-line tools.

<div class="fs-download-options">

<a class="fs-download-button" data-release-asset="windows" href="https://github.com/finogeeks/finsafe/releases/latest">Download for Windows <span aria-hidden="true">↓</span></a>

<span class="fs-download-format">.exe installer · x64</span>

</div>

[Windows installation guide](install.md#windows)

</div>
<div class="fs-card" id="macos">

<span class="fs-platform-symbol" aria-hidden="true">⌘</span>

### macOS

**Apple Silicon / Intel · CLI**

Choose the archive for your Mac’s processor. Homebrew supports both architectures.

<div class="fs-download-options">

<a class="fs-download-button" data-release-asset="macos-arm64" href="https://github.com/finogeeks/finsafe/releases/latest">Download for Apple Silicon <span aria-hidden="true">↓</span></a>

<span class="fs-download-format">.tar.zst · arm64</span>

<a class="fs-download-button" data-release-asset="macos-intel" href="https://github.com/finogeeks/finsafe/releases/latest">Download for Intel <span aria-hidden="true">↓</span></a>

<span class="fs-download-format">.tar.zst · x86_64</span>

</div>

[Homebrew installation](install.md#homebrew) · [DSH Desktop plugin](https://finshield.finogeeks.club/en/agents/dsh.html)

</div>
<div class="fs-card" id="linux">

<span class="fs-platform-symbol" aria-hidden="true">&gt;_</span>

### Linux

**x86_64 GNU · CLI**

Choose the archive ending in `-linux-x64.tar.zst`. Follow the host setup guide for dependencies and sandbox capabilities.

<div class="fs-download-options">

<a class="fs-download-button" data-release-asset="linux" href="https://github.com/finogeeks/finsafe/releases/latest">Download for Linux <span aria-hidden="true">↓</span></a>

<span class="fs-download-format">.tar.zst archive · x64</span>

</div>

[Linux installation guide](install.md#linux)

</div>
</div>

</ReleaseDownloads>

<div class="fs-download-help">

Release pages provide download mirrors, checksums and release notes. For a preview or an older build, open [all releases](https://github.com/finogeeks/finsafe/releases).

**Not sure which Mac you have?** Open Apple menu → About This Mac. “Chip” identifies Apple Silicon; “Processor” with Intel identifies an Intel Mac.

Intel archive filenames end in `-x86_64-apple-darwin.tar.zst`. Apple Silicon archives end in `-macos-arm64.tar.zst`.

</div>

## Agent plugins

| Application | Platform | Distribution | Instructions |
| --- | --- | --- | --- |
| DSH Desktop | Windows / macOS (Apple silicon) | npm | [Read guide](https://finshield.finogeeks.club/en/agents/dsh.html) |
| OpenCode Desktop | Windows | npm | [Read guide](https://finshield.finogeeks.club/en/agents/opencode.html) |
| Kilo CLI | Windows | npm | [Read guide](https://finshield.finogeeks.club/en/agents/kilo.html) |
| Hermes Desktop | Windows | Git | [Read guide](https://github.com/finogeeks/finsafe/tree/main/integrations/hermes/windows#readme) |

## Installed? Connect your Agent

<div class="fs-download-next">

[Choose an Agent integration](../agents/README.md), then [check protection](../protection/verify.md) with one allowed and one denied operation. Each Agent form has its own setup; installing the client does not automatically protect every running application.

</div>

> **Limits**
>
> - Windows includes a desktop client. macOS and Linux packages are command-line tools; follow their platform setup before running an Agent.
> - Agent and protection coverage depends on platform, entry and configuration. Check [compatibility](../agents/compatibility.md) and the [platform records](../reference/platform-records.md).

[See the results](demos.md) · [Get help](troubleshoot.md#get-help) · [Team deployment](../enterprise/README.md)
