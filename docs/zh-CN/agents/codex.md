---
pageType: task
---

<a id="接入codex-cliwindows"></a>

# Codex 文件权限与沙箱防护：Windows CLI 接入 FinShield

[English](../../en/agents/codex.md)

FinShield 个人版通过 Windows 沙箱限制 Codex CLI `app-server` 的文件与系统访问，再让平时的终端连接到它。权限由这份安装准备好的策略决定，无需安装 Codex 插件。

| 项 | 范围 |
| --- | --- |
| 系统 | Windows x64 |
| Agent | Codex CLI，要支持`app-server --listen`和TUI `--remote`。这条接法记录时的版本是`0.166.0` |
| FinShield | 个人版独立安装。这条接法记录时的版本是`0.10.9`。升级后重新检查一次。版本范围见[兼容范围](compatibility.md) |
| 不含 | 桌面版、IDE扩展、macOS、Linux |

## 先选 Codex 的执行入口

Codex 自带[沙箱与权限配置](https://openai.com/zh-Hans-CN/index/inside-the-codex-sandbox/)。本页采用 Windows 个人版保护 app-server，并保留下文的 Codex 审批设置。macOS、Linux 的 CLI 入口见[兼容范围](compatibility.md)。

需要资料只读、输出目录可写时，在[个人版配置](../protection/configuration-windows.md)中设置路径，完成准备后启动新服务。已经运行的桌面版、IDE 和独立服务仍使用各自的权限。

## 开始前

- 按[安装FinShield](../getting-started/install.md#windows)装好，并做完准备和授权
- Codex CLI已安装、已登录，不经过FinShield时能正常用
- 在辅助控制台确认工作区、Codex程序、配置和状态目录都在访问范围内。用这份安装已经准备好的`effective.yaml`。不要拿DSH插件的配置来用，也不要直接改生成的`effective.yaml`
- 改了授权范围，要在产品里重新生成配置并完成准备，再开新会话。FinShield不管Codex的账号和模型配置
- 独立安装默认是`%ProgramFiles%\FinSAFE\finsafe.exe`和`%ProgramData%\FinSAFE\config\effective.yaml`。按[配置、准备和核对](../development/integration-guide.md#最小-windows-cli-接入)找到安装器生成的配置。下面的命令用这组默认路径。自定义安装改成实际路径，不要换成插件专用配置。工作区路径换成你自己的

## 步骤

**1 核对路径和准备结果**

在普通PowerShell里设置路径。`Get-Command`要找到真正的`codex.exe`。不要用npm的`.cmd`或`.ps1`代替这个EXE

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
$codexExe = (Get-Command codex.exe -CommandType Application -ErrorAction Stop).Source
$effectiveYaml = Join-Path $env:ProgramData 'FinSAFE\config\effective.yaml'
$workspace = 'C:\YourAuthorizedWorkspace'

foreach ($file in @($finshieldExe, $codexExe, $effectiveYaml)) {
    if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "File not found: $file" }
}
if (-not (Test-Path -LiteralPath $workspace -PathType Container)) { throw "Workspace not found: $workspace" }
& $finshieldExe --version
& $codexExe --version
& $codexExe app-server --help
& $codexExe --help
& $finshieldExe prepare check --yaml-path $effectiveYaml --json
```

读JSON里的`result`，是`same`再继续。退出码0只说明这次查询成功。还没准备、配置对不上，或诊断报错，先在产品里解决，不要启动

**2 启动受保护的服务**

选一个没人用的本机端口，例如`8765`。在同一个终端运行

```powershell
Set-Location -LiteralPath $workspace
& $finshieldExe self-confine --yaml-path $effectiveYaml --stdio inherit --integration-id codex -- $codexExe app-server --listen ws://127.0.0.1:8765
```

这个终端和服务保持运行。确认已经在监听，再去连接。只监听`127.0.0.1`。端口被占用时，两条命令一起改成另一个空闲端口

**3 连接终端**

<a id="连接-codex-终端界面"></a>

再开一个普通PowerShell，用同一个Codex EXE和工作区

```powershell
$codexExe = (Get-Command codex.exe -CommandType Application -ErrorAction Stop).Source
$workspace = 'C:\YourAuthorizedWorkspace'
& $codexExe --remote ws://127.0.0.1:8765 -C $workspace --sandbox danger-full-access --ask-for-approval on-request
```

干活的是第一个终端里受保护的`app-server`。第二个终端是界面。你在第二个终端里另外敲的PowerShell命令，不在FinShield保护里。连这个服务要用`--remote`。已经开着的桌面或IDE会话，不是这个服务

`--sandbox danger-full-access`把执行边界交给FinShield，审批仍是`on-request`。只有确认连的是这个受保护服务时，才用这个设置。不要写进全局配置。不要用同时跳过审批和沙箱的组合开关。不用改`config.toml`

```mermaid
flowchart LR
    A[普通终端里的Codex TUI] --> B[FinShield启动的app-server]
    B --> C[授权范围内的工具和文件操作]
```

## 检查一次

用自己的临时文件做[三件检查](README.md#检查一次任务并处理失败)。看工具结果和文件内容。服务在监听，只说明能连上

`--integration-id codex`只给记录标上来源，不选权限。这条启动命令不打开PII检查。要检查内容，另配网络和内容检查

## 退出

先退出第二个终端里的Codex会话，再在第一个终端结束`app-server`，确认服务已经退出。换配置、升级，或要改回普通运行时，先结束旧服务，再开一个新会话，免得连上旧进程

## 常见问题

| 你看到的 | 怎么做 |
| --- | --- |
| 找不到EXE，只有npm启动脚本 | 用真正的`codex.exe`完整路径。不要猜带版本号的目录 |
| `--remote`或`--listen`不支持 | 看这个版本的帮助。没有这两个接口，不用本页 |
| 准备检查失败，或启动被拒 | 核对安装、有效配置和已授权目录，在产品里改好再准备。不要放成全盘权限来排错 |
| 连不上服务 | 看第一个终端的原始报错、监听地址和端口，确认服务还在 |
| 模型连不上，或登录失败 | 先确认不经过FinShield时能登录、能调模型、网络可用，再看授权、代理和证书。不要把凭据发出去 |

更多情况见[首次使用排错](../getting-started/troubleshoot.md)。反馈见[获取帮助](../getting-started/troubleshoot.md#获取帮助)

> **限制**
>
> - 本页只接Windows命令行里的Codex CLI。桌面版、IDE扩展、macOS和Linux不在这里
> - 只监听`127.0.0.1`。`--sandbox danger-full-access`只在连到这个受保护服务时使用，不要写进全局配置
