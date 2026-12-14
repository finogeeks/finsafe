---
pageType: task
---

# Install FinShield

[中文](../../zh-CN/getting-started/install.md)

Install FinShield, check the version, then open [See the results](demos.md) and run the four basic functions

| System | Download | You get |
| --- | --- | --- |
| Windows x64 | [Windows installer](https://github.com/finogeeks/finsafe/releases/latest): `finshield-<version>-x64-setup.exe` | Installer, desktop widget, console and the `finsafe` command |
| macOS, Apple Silicon or Intel | [Homebrew](#homebrew) or [release archives](https://github.com/finogeeks/finsafe/releases/latest) | The `finsafe` command |
| Linux, x86_64 GNU | `finshield-<version>-linux-x64.tar.zst` | The `finsafe` command and the helper programs |

In release v0.11.87 (2026-12-04), the Windows installer is 0.11.87 and the CLI in the macOS and Linux archives is 0.11.48. Download the [latest release](https://github.com/finogeeks/finsafe/releases/latest)

Select your route: [Homebrew](#homebrew) · [Windows](#windows) · [macOS archive](#macos) · [Linux archive](#linux)

## Homebrew

With Homebrew installed on macOS (Apple Silicon or Intel) or Linux x86_64:

```console
$ brew install finogeeks/tap/finshield
$ finsafe --version
finsafe 0.11.90
```

The [Finogeeks tap](https://github.com/finogeeks/homebrew-tap) installs the Personal CLI and keeps its runtime files together. The command is `finsafe`. The v0.12.2 release bundle reuses Unix CLI 0.11.90; the formula tracks the CLI version. This package does not include the Windows desktop widget.

Run `finsafe probe` and follow the [macOS/Linux host guide](../overview/linux-macos.md) before choosing a policy. Linux helper and cgroup setup remain separate. Remove the package with `brew uninstall finshield`.

## Windows

**1 Download and install**

Download `finshield-<version>-x64-setup.exe` from the [latest release](https://github.com/finogeeks/finsafe/releases/latest) and double-click it. Confirm the administrator prompt, then follow the installation wizard.

When the widget shows `待准备`, click the round button and choose `开始准备`. Authorize in the console

**2 Check the version**

Open a new PowerShell window:

```powershell
finsafe version
```

The printed version matches the installer. For v0.11.87, the Windows installer is 0.11.87

**3 See the results**

Go to [See the results](demos.md#windows) and run the four basic functions

## macOS

**1 Download and install**

The following archive steps are for Apple Silicon. Intel users can use [Homebrew](#homebrew). Open Terminal in an empty folder. Extraction needs `zstd` on your `PATH`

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

Extract the archive after the file name shows `OK`

```text
finshield-0.11.87-macos-arm64.tar.zst: OK
```

```sh
tar -xf "$archive"
cd finsafe-*/
```

**2 Check the version**

```console
$ ./finsafe --version
finsafe 0.11.48
$ ./finsafe probe
host: macos aarch64
$ ./finsafe doctor
host: macos aarch64
summary: 0 error, 0 warn, 2 info
```

**3 See the results**

Go to [See the results](demos.md#macos) and run the four basic functions

## Linux

**1 Download and install**

On Debian or Ubuntu, install `bubblewrap`, `zstd` and `curl` first. On another distribution, use that distribution's package manager

```sh
sudo apt-get install -y bubblewrap zstd curl
```

Open a terminal in an empty folder, then download and check the archive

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

Extract after the file name shows `OK`. Keep every file from the archive together, including `finsafe-helper`, `finsafe-supervisor` and `finsafe-landlock-shim`. Do not copy only the main program

```sh
tar -xf "$archive"
cd finsafe-*/
```

**2 Check the version**

```console
$ ./finsafe --version
finsafe 0.11.48
$ ./finsafe probe
host: linux x86_64
$ ./finsafe doctor
```

In the `doctor` summary, error is 0

**3 See the results**

Go to [See the results](demos.md#linux) and run the four basic functions

> **Limits**
>
> - Linux path rules need Landlock. Check with `./finsafe probe`. On a host without Landlock, a file the policy does not name stays readable
>
> Record: [Linux verification record](../reference/linux-verification-2026-12-03.md)

## Next

- Use your own Agent: [Agent integration](../agents/README.md#select-a-platform-and-a-launch-route)
- Change what is protected: [What FinShield protects](../protection/README.md)
- A step failed: [Troubleshoot first use](troubleshoot.md#troubleshoot)
