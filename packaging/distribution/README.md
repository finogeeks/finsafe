---
pageType: reference
---

# Package distribution candidates

[简体中文](#简体中文)

This public repository maintains these package definitions for released FinShield
downloads. Both definitions are candidates; package-manager publication is pending.

| Definition | Package version | Payload |
| --- | --- | --- |
| [Chocolatey finshield](chocolatey/finshield.nuspec) | 0.12.2 | Windows x64 Personal installer |
| [Vendor Homebrew formula](homebrew/Formula/finsafe.rb) | 0.11.90 | macOS arm64/Intel and Linux x64 Personal CLI |

The [v0.12.2 release metadata](https://github.com/finogeeks/finsafe/releases/download/v0.12.2/release.json)
declares that its Unix archives reuse CLI 0.11.90. The formula uses that payload
version and pins the release URLs and SHA-256 values.

Chocolatey downloads the official installer and uses its silent mode. Automatic
uninstall belongs to Chocolatey and the installed product's registration. The
Homebrew definition retains runtime companions and capability metadata beside
the real CLI executable, with a command symlink in Homebrew's bin directory.
It is intended for a vendor tap; this folder is not an active tap.

> **Limits**
>
> - Chocolatey install, upgrade and automatic uninstall need isolated Windows acceptance.
> - Homebrew install, test, companion discovery and uninstall need native Linux and macOS acceptance, including macOS Gatekeeper.
> - Publisher account access and review are required before package submission.

For current supported installation, use the [product installation guide](../../docs/en/getting-started/install.md).

## 简体中文

本公开仓库维护这些面向 FinShield 发行包的分发定义。两个定义均为候选版本，尚未发布到包管理器。

| 定义 | 包版本 | 安装内容 |
| --- | --- | --- |
| [Chocolatey finshield](chocolatey/finshield.nuspec) | 0.12.2 | Windows x64 个人版安装程序 |
| [Homebrew 自有 tap 的 formula](homebrew/Formula/finsafe.rb) | 0.11.90 | macOS arm64/Intel 和 Linux x64 个人版 CLI |

[v0.12.2 发行元数据](https://github.com/finogeeks/finsafe/releases/download/v0.12.2/release.json)
声明 Unix 归档复用了 CLI 0.11.90。formula 使用实际 CLI 版本，并固定发行包 URL 和 SHA-256。

Chocolatey 下载官方安装程序并调用静默安装。自动卸载使用 Chocolatey 和产品写入的卸载注册信息。
Homebrew 定义将辅助程序、能力元数据和实际 CLI 保存在同一目录，并在 Homebrew 的 bin 目录建立命令链接。
它用于后续的自有 tap，本目录目前不是可直接使用的 tap。

> **限制**
>
> - Chocolatey 安装、升级和自动卸载需要在隔离 Windows 环境验收。
> - Homebrew 安装、测试、辅助程序发现和卸载需要 Linux、macOS 原生验收，macOS 还需检查 Gatekeeper。
> - 提交包管理器前需要发布者账号及审核。

当前安装方式见[产品安装指南](../../docs/zh-CN/getting-started/install.md)。
