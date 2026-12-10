---
pageType: task
---

# 安装FinShield

[English](../../en/getting-started/install.md)

装好FinShield，核对版本，再打开[先看效果](demos.md)，把四个基本功能跑一遍

| 系统 | 下载 | 装好后有什么 |
| --- | --- | --- |
| Windows x64 | [`install-finshield.cmd`](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd)，离线用`finshield-<版本>-x64-setup.exe` | 安装程序、桌面悬浮控件、辅助控制台和`finsafe`命令 |
| macOS（Apple芯片） | `finshield-<版本>-macos-arm64.tar.zst` | `finsafe`命令行工具，没有Intel版 |
| Linux（x86_64 GNU） | `finshield-<版本>-linux-x64.tar.zst` | `finsafe`命令行工具及配套程序 |

发行版v0.11.87（2026-12-04）：Windows安装程序是0.11.87，macOS和Linux压缩包里的命令行是0.11.48。到[最新发行版](https://github.com/finogeeks/finsafe/releases/latest)下载

选你的系统：[Windows](#windows) · [macOS](#macos) · [Linux](#linux)

## Windows

**1 下载并安装**

[下载`install-finshield.cmd`](https://github.com/finogeeks/finsafe/releases/latest/download/install-finshield.cmd)，双击。英文提示出现后按Enter。脚本校验SHA-256和发布者签名。确认管理员提示，按向导安装。离线安装直接运行同版`finshield-<版本>-x64-setup.exe`

悬浮控件显示“待准备”时，点击圆形按钮，选择“开始准备”，在辅助控制台授权

**2 核对版本**

新开一个PowerShell：

```powershell
finsafe version
```

打印出来的版本与安装包一致。v0.11.87的Windows安装程序是0.11.87

**3 看效果**

到[先看效果](demos.md#windows)，把四个基本功能跑一遍

## macOS

**1 下载并安装**

在空目录打开终端。解压需要`zstd`，确认它在`PATH`里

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
finshield-0.11.87-macos-arm64.tar.zst: OK
```

```sh
tar -xf "$archive"
cd finsafe-*/
```

**2 核对版本**

```console
$ ./finsafe --version
finsafe 0.11.48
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
finsafe 0.11.48
$ ./finsafe probe
host: linux x86_64
$ ./finsafe doctor
```

`doctor`打出的汇总里，error是0

**3 看效果**

到[先看效果](demos.md#linux)，把四个基本功能跑一遍

> **限制**
>
> - Linux路径规则需要Landlock。用`./finsafe probe`检查。主机没有Landlock时，策略没有列出的文件仍可读取
>
> 记录：[Linux验证记录](../reference/linux-verification-2026-12-03.md)

## 下一步

- 用自己的Agent：[Agent接入](../agents/README.md#选择平台和启动方式)
- 改保护范围：[FinShield防护什么](../protection/README.md)
- 某一步失败：[首次使用排错](troubleshoot.md#troubleshoot)
