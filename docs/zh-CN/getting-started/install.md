---
pageType: task
---

<a id="安装finshield"></a>

# Agent 沙箱安装：FinShield 个人版

[English](../../en/getting-started/install.md)

安装 FinShield 个人版，为本机受支持的 Agent 工具接入沙箱。先按系统和处理器选择安装包，装好后核对版本与主机条件，再检查防护是否生效。

DSH Desktop 请先比较[插件与 Windows 个人版入口](https://finshield.finogeeks.club/zh-CN/agents/dsh.html)。只接入 Kilo CLI？先看 [Kilo 插件指南](../agents/kilo.md)，无需预装独立客户端。下载其他个人版安装包，请到[下载页](download.md)。

安装后，打开[功能演示](demos.md)，按对应平台和策略检查实际结果。

| 系统 | 下载 | 装好后有什么 |
| --- | --- | --- |
| Windows x64 | [Windows 安装包](https://github.com/finogeeks/finsafe/releases/latest)或 [Chocolatey](#chocolatey) | 安装程序、桌面悬浮控件、辅助控制台和`finsafe`命令 |
| macOS（Apple 芯片或 Intel） | [Homebrew](#homebrew) 或[发行归档](https://github.com/finogeeks/finsafe/releases/latest) | `finsafe` 命令行工具 |
| Linux（x86_64 GNU） | `finshield-<版本>-linux-x64.tar.zst` | `finsafe`命令行工具及配套程序 |

到[最新发行版](https://github.com/finogeeks/finsafe/releases/latest)下载。

选择安装方式：[Homebrew](#homebrew) · [Windows](#windows) · [macOS 归档](#macos) · [Linux 归档](#linux)

## Homebrew

macOS（Apple 芯片或 Intel）、Linux x86_64 安装 Homebrew 后，运行：

```console
$ brew install finogeeks/tap/finshield
$ finsafe --version
finsafe <版本号>
```

[Finogeeks tap](https://github.com/finogeeks/homebrew-tap) 安装个人版 CLI，命令名是 `finsafe`。

运行 `finsafe probe`，按 [macOS/Linux 主机指南](../overview/linux-macos.md)配置策略。Linux 的 helper 与 cgroup 仍需单独设置。卸载包使用 `brew uninstall finshield`。

## Windows

**1 下载并安装**

从[最新发行版](https://github.com/finogeeks/finsafe/releases/latest)下载 `finshield-<版本>-x64-setup.exe`，双击运行。出现管理员授权窗口时确认，再按安装向导完成安装。

<a id="chocolatey"></a>

如果已经安装 Chocolatey，也可以改用[社区包](https://community.chocolatey.org/packages/finshield)。以管理员身份打开 PowerShell：

```powershell
choco install finshield --source=https://community.chocolatey.org/api/v2/ -y
```

成功后显示 `The install of finshield was successful.`。

悬浮控件显示“待准备”时，点击圆形按钮，选择“开始准备”，在辅助控制台授权

**2 核对版本**

新开一个PowerShell：

```powershell
finsafe version
```

打印出来的版本与安装包一致。

**3 看效果**

到[先看效果](demos.md#windows)，把四个基本功能跑一遍

## macOS

**1 下载并安装**

以下归档步骤适用于 Apple 芯片。Intel 用户可使用 [Homebrew](#homebrew)。在空目录打开终端。解压需要`zstd`，确认它在`PATH`里

```sh
curl -fsSL --max-time 60 -o SHA256SUMS \
  https://github.com/finogeeks/finsafe/releases/latest/download/SHA256SUMS
tr -d '\r' < SHA256SUMS |
  awk '$2 ~ /macos-arm64[.]tar[.]zst$/ {print}' > SHA256SUMS.macos
archive=$(awk '{print $2}' SHA256SUMS.macos)
curl -fL --max-time 60 -o "$archive" \
  "https://github.com/finogeeks/finsafe/releases/latest/download/$archive"
shasum -a 256 -c SHA256SUMS.macos
```

文件名后面显示`OK`再解压

```text
finshield-<版本号>-macos-arm64.tar.zst: OK
```

```sh
tar -xf "$archive"
cd finsafe-*/
```

**2 核对版本**

```console
$ ./finsafe --version
finsafe <版本号>
$ ./finsafe probe
host: macos aarch64
$ ./finsafe doctor
host: macos aarch64
summary: 0 error, 0 warn, 2 info
```

**3 看效果**

到[先看效果](demos.md#macos)，把四个基本功能跑一遍

## Linux

**1 下载并安装**

Debian、Ubuntu先安装`bubblewrap`、`zstd`、`curl`。其他发行版用自己的包管理器装这三样

```sh
sudo apt-get install -y bubblewrap zstd curl
```

在空目录打开终端，下载并校验

```sh
curl -fsSL --max-time 60 -o SHA256SUMS \
  https://github.com/finogeeks/finsafe/releases/latest/download/SHA256SUMS
tr -d '\r' < SHA256SUMS |
  awk '$2 ~ /linux-x64[.]tar[.]zst$/ {print}' > SHA256SUMS.linux
archive=$(awk '{print $2}' SHA256SUMS.linux)
curl -fL --max-time 60 -o "$archive" \
  "https://github.com/finogeeks/finsafe/releases/latest/download/$archive"
sha256sum -c SHA256SUMS.linux
```

文件名后面显示`OK`再解压。压缩包里的文件留在一起，包括`finsafe-helper`、`finsafe-supervisor`、`finsafe-landlock-shim`，不要只复制主程序

```sh
tar -xf "$archive"
cd finsafe-*/
```

**2 核对版本**

```console
$ ./finsafe --version
finsafe <版本号>
$ ./finsafe probe
host: linux x86_64
$ ./finsafe doctor
```

`doctor`打出的汇总里，error是0

**3 看效果**

到[先看效果](demos.md#linux)，把四个基本功能跑一遍

> **限制**
>
> - Chocolatey 安装社区已审批的版本，可能晚于 GitHub 发行版；安装前可在[包页面](https://community.chocolatey.org/packages/finshield)查看版本。用户安装无需发布者 API 密钥。
> - Linux路径规则需要Landlock。用`./finsafe probe`检查。主机没有Landlock时，策略没有列出的文件仍可读取
>
> 记录：[Chocolatey 安装验证](../reference/chocolatey-verification-2026-12-17.md) · [Linux验证](../reference/linux-verification-2026-12-03.md)

## 下一步

- 用自己的Agent：[Agent接入](../agents/README.md#选择平台和启动方式)
- 改保护范围：[FinShield防护什么](../protection/README.md)
- 某一步失败：[首次使用排错](troubleshoot.md#troubleshoot)
