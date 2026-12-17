---
pageType: reference
---

# Package distribution

[简体中文](#简体中文)

| Channel | Definition owner | Status |
| --- | --- | --- |
| Homebrew | [finogeeks/homebrew-tap](https://github.com/finogeeks/homebrew-tap/blob/main/Formula/finshield.rb) | Public vendor tap for macOS and Linux CLI |
| Chocolatey | [finshield.nuspec](chocolatey/finshield.nuspec) in this repository | [Community package approved](https://community.chocolatey.org/packages/finshield/0.12.3) |

Homebrew users install `finogeeks/tap/finshield`; the command is `finsafe`.
The formula version is CLI 0.11.90, reused by release v0.12.2 according to
[release.json](https://github.com/finogeeks/finsafe/releases/download/v0.12.2/release.json).
The tap owns the formula and its [native acceptance workflow](https://github.com/finogeeks/homebrew-tap/actions/workflows/acceptance.yml).
Keep one formula source there instead of a second copy in this repository.
The tap distributes gzip archives of the same tar payload, with
[provenance and checksums](https://github.com/finogeeks/homebrew-tap/releases/tag/cli-0.11.90).
macOS needs no additional Homebrew package or compilation for installation;
Linux retains bubblewrap as a runtime dependency.

Chocolatey downloads the official Windows x64 installer and uses its silent mode.
Automatic uninstall belongs to Chocolatey and the installed product's registration.
Install with `choco install finshield --source=https://community.chocolatey.org/api/v2/ -y`
from an administrator PowerShell. Users do not need a publisher API key.
See the [verification record](../../docs/en/reference/chocolatey-verification-2026-12-17.md) for approval and lifecycle evidence.
To submit a new version, configure the repository secret `CHOCOLATEY_API_KEY` and run
[Chocolatey package acceptance](../../.github/workflows/chocolatey-acceptance.yml)
on `main` with `publish` enabled. It submits the tested package only after both lifecycle jobs pass.

> **Limits**
>
> - Chocolatey installs the community-approved version; check the package page when you need a newer GitHub release. New submissions need publisher credentials and community moderation.
> - Homebrew installs the CLI. Kernel capabilities, policy configuration and Linux helper/cgroup setup remain host requirements.
> - The Apple Silicon CLI retains its ad-hoc signature; the Intel CLI is unsigned. Package checks are not a full sandbox assessment or an Apple notarization claim.

Installation: [Install FinShield](../../docs/en/getting-started/install.md#homebrew).

## 简体中文

| 渠道 | 定义维护位置 | 状态 |
| --- | --- | --- |
| Homebrew | [finogeeks/homebrew-tap](https://github.com/finogeeks/homebrew-tap/blob/main/Formula/finshield.rb) | macOS、Linux CLI 的公开厂商 tap |
| Chocolatey | 本仓库的 [finshield.nuspec](chocolatey/finshield.nuspec) | [社区包已审批](https://community.chocolatey.org/packages/finshield/0.12.3) |

Homebrew 安装名是 `finogeeks/tap/finshield`，命令名是 `finsafe`。
formula 使用实际 CLI 版本 0.11.90，[release.json](https://github.com/finogeeks/finsafe/releases/download/v0.12.2/release.json)
记录 v0.12.2 发行包复用了此 Unix 版本。formula 及其
[原生验收流程](https://github.com/finogeeks/homebrew-tap/actions/workflows/acceptance.yml)
由 tap 仓库维护，本仓库不再保留第二份 formula。
tap 使用 gzip 重新压缩相同 tar 内容，并提供
[来源记录和校验值](https://github.com/finogeeks/homebrew-tap/releases/tag/cli-0.11.90)。
macOS 安装无需额外的 Homebrew 软件包或编译；Linux 保留 bubblewrap 运行依赖。

Chocolatey 下载官方 Windows x64 安装程序并调用静默安装。
自动卸载使用 Chocolatey 和产品写入的卸载注册信息。
在管理员 PowerShell 运行 `choco install finshield --source=https://community.chocolatey.org/api/v2/ -y`。
用户安装无需发布者 API 密钥。审批与安装生命周期证据见[验证记录](../../docs/zh-CN/reference/chocolatey-verification-2026-12-17.md)。
提交新版本时，在仓库中配置 `CHOCOLATEY_API_KEY` Secret，然后在 `main` 上运行
[Chocolatey package acceptance](../../.github/workflows/chocolatey-acceptance.yml)，启用 `publish`。
两个安装生命周期测试均通过后，流程才会提交已测试的包。

> **限制**
>
> - Chocolatey 安装社区已审批版本；需要较新 GitHub 发行版时先核对包页面。新版本投稿仍需发布账号密钥和社区审核。
> - Homebrew 安装 CLI；内核能力、策略配置及 Linux helper/cgroup 设置仍由主机负责。
> - Apple Silicon CLI 保留 ad-hoc 签名，Intel CLI 未签名。包检查不是完整沙箱评估或 Apple 公证认证。

安装方式：[安装 FinShield](../../docs/zh-CN/getting-started/install.md#homebrew)。
