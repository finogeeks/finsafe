---
pageType: reference
---

# Package distribution

[简体中文](#简体中文)

| Channel | Definition owner | Status |
| --- | --- | --- |
| Homebrew | [finogeeks/homebrew-tap](https://github.com/finogeeks/homebrew-tap/blob/main/Formula/finshield.rb) | Public vendor tap for macOS and Linux CLI |
| Chocolatey | [finshield.nuspec](chocolatey/finshield.nuspec) in this repository | Candidate; native Windows acceptance and submission are pending |

Homebrew users install `finogeeks/tap/finshield`; the command is `finsafe`.
The formula version is CLI 0.11.90, reused by release v0.12.2 according to
[release.json](https://github.com/finogeeks/finsafe/releases/download/v0.12.2/release.json).
The tap owns the formula and its [native acceptance workflow](https://github.com/finogeeks/homebrew-tap/actions/workflows/acceptance.yml).
Keep one formula source there instead of a second copy in this repository.

Chocolatey downloads the official Windows x64 installer and uses its silent mode.
Automatic uninstall belongs to Chocolatey and the installed product's registration.

> **Limits**
>
> - Chocolatey installation, upgrade and automatic uninstall still need isolated Windows acceptance before submission.
> - Homebrew installs the CLI. Kernel capabilities, policy configuration and Linux helper/cgroup setup remain host requirements.
> - Homebrew package checks and macOS signature-integrity checks are not a full sandbox assessment or an Apple notarization claim.

Installation: [Install FinShield](../../docs/en/getting-started/install.md#homebrew).

## 简体中文

| 渠道 | 定义维护位置 | 状态 |
| --- | --- | --- |
| Homebrew | [finogeeks/homebrew-tap](https://github.com/finogeeks/homebrew-tap/blob/main/Formula/finshield.rb) | macOS、Linux CLI 的公开厂商 tap |
| Chocolatey | 本仓库的 [finshield.nuspec](chocolatey/finshield.nuspec) | 候选包，待 Windows 原生验收和提交 |

Homebrew 安装名是 `finogeeks/tap/finshield`，命令名是 `finsafe`。
formula 使用实际 CLI 版本 0.11.90，[release.json](https://github.com/finogeeks/finsafe/releases/download/v0.12.2/release.json)
记录 v0.12.2 发行包复用了此 Unix 版本。formula 及其
[原生验收流程](https://github.com/finogeeks/homebrew-tap/actions/workflows/acceptance.yml)
由 tap 仓库维护，本仓库不再保留第二份 formula。

Chocolatey 下载官方 Windows x64 安装程序并调用静默安装。
自动卸载使用 Chocolatey 和产品写入的卸载注册信息。

> **限制**
>
> - Chocolatey 安装、升级和自动卸载仍需隔离 Windows 验收，通过后才能提交。
> - Homebrew 安装 CLI；内核能力、策略配置及 Linux helper/cgroup 设置仍由主机负责。
> - Homebrew 包检查和 macOS 签名完整性检查不是完整沙箱评估或 Apple 公证认证。

安装方式：[安装 FinShield](../../docs/zh-CN/getting-started/install.md#homebrew)。
