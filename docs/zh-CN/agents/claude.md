---
pageType: task
---

<a id="接入claude-code-cliwindows"></a>

# Claude Code 权限与沙箱防护：Windows CLI 接入 FinShield

[English](../../en/agents/claude.md)

FinShield 个人版按准备好的 Windows 策略限制 Claude Code CLI 的文件与系统资源访问。它用 `self-confine` 启动原生 `claude.exe`，之后仍在这个终端交互使用，无需安装 Claude Code 插件。

| 项 | 范围 |
| --- | --- |
| 系统 | Windows x64 |
| Agent | Claude Code CLI `2.1.314`。用原生`claude.exe` |
| FinShield | 个人版独立安装的Windows版，用已经准备好的`effective.yaml`。升级后重新检查一次。版本范围见[兼容范围](compatibility.md) |
| 不含 | 桌面版、macOS、Linux |

## 先确定这次 Claude 会话的权限

Claude Code 自带[权限与 Bash 沙箱](https://code.claude.com/docs/zh-CN/sandbox-reference)。本页介绍 FinShield 对 Windows 原生 CLI 的接入，Claude Desktop 和网页会话另有各自的入口。Claude 的权限提示仍按下文保留。

在[个人版配置](../protection/configuration-windows.md)中选择可写工作目录、只读资料和禁止路径，改完后重新启动受保护进程。这个进程之外的应用与独立服务使用各自的权限。

## 开始前

- 按[安装FinShield](../getting-started/install.md#windows)装好，并做完准备和授权
- Claude Code CLI已安装、已登录。不经过FinShield时，普通运行和要用的工具都正常
- 命令用原生`claude.exe`。如果只有npm启动脚本，先核对安装方式。不要用`.cmd`或`.ps1`代替EXE
- 在辅助控制台确认工作区、Claude程序、配置和状态目录、shell能访问。用这份安装已经准备好的`effective.yaml`。不要直接改生成的文件，也不要拿DSH插件的配置来用
- 本页按PowerShell来写。先确认这个Claude版本的Windows shell配置能用。Git Bash起不来是兼容问题，不是被拦住。别的shell要另外确认
- 独立安装默认是`%ProgramFiles%\FinSAFE\finsafe.exe`和`%ProgramData%\FinSAFE\config\effective.yaml`。按[配置、准备和核对](../development/integration-guide.md#最小-windows-cli-接入)找到安装器生成的配置。下面的命令用这组默认路径。自定义安装改成实际路径，不要换成插件专用配置。工作区路径换成你自己的

## 步骤

**1 核对路径和准备结果**

在普通PowerShell里核对独立安装的路径，并把工作区换成你自己的

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
$claudeExe = (Get-Command claude.exe -CommandType Application -ErrorAction Stop).Source
$effectiveYaml = Join-Path $env:ProgramData 'FinSAFE\config\effective.yaml'
$workspace = 'C:\YourAuthorizedWorkspace'

foreach ($file in @($finshieldExe, $claudeExe, $effectiveYaml)) {
    if (-not (Test-Path -LiteralPath $file -PathType Leaf)) { throw "File not found: $file" }
}
if (-not (Test-Path -LiteralPath $workspace -PathType Container)) { throw "Workspace not found: $workspace" }
& $finshieldExe --version
& $claudeExe --version
& $finshieldExe prepare check --yaml-path $effectiveYaml --json
```

读JSON里的`result`，是`same`再继续。退出码0只说明这次查询成功。还没准备、配置对不上，或诊断报错，先在产品里改好并完成授权，再在同一个终端继续

**2 启动Claude CLI**

<a id="启动-claude-cli"></a>

```powershell
Set-Location -LiteralPath $workspace
& $finshieldExe self-confine --yaml-path $effectiveYaml --stdio inherit --integration-id claude -- $claudeExe
```

在这个会话里照常输入任务，Claude的权限提示照常处理。这条路径不用远程`app-server`。不要加`--dangerously-skip-permissions`、`--permission-mode`，也不要加关掉沙箱的参数。不用为了包裹去改`.claude/settings.local.json`

`--stdio inherit`保留交互的输入和输出。包住的是Claude CLI。终端本身，以及你在别的终端里另外敲的命令，不在这次保护里

```mermaid
flowchart LR
    A[普通终端] --> B[FinShield启动Claude CLI]
    B --> C[授权范围内的工具和文件操作]
```

## 检查一次

用自己的临时文件做[三件检查](README.md#检查一次任务并处理失败)。看工具结果和文件内容。文件本来就不存在，那不是被拦住

`--integration-id claude`只给记录标上来源，不选权限。网络和PII检查只覆盖已经接上、查得到的路径。这条启动命令不打开内容检查。要加检测或脱敏规则，见[Windows PII插件开发包](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README-zh.md)

## 退出

正常退出Claude CLI，确认这次包住的进程已经结束。换配置、升级，或改回普通运行时，启动新进程。在别的终端里直接运行`claude`，不是这次受保护的入口。改权限走产品配置和准备，不要直接改生成的有效配置

## 常见问题

| 你看到的 | 怎么做 |
| --- | --- |
| 找不到`claude.exe` | 核对原生安装和PATH，或写上真实EXE的路径 |
| 界面没有输出，或不能输入 | 用普通的交互终端，保留`--stdio inherit`。交互会话不要加捕获输出的参数 |
| shell或工具起不来 | 先确认同一个shell在普通Claude会话里能用，再看有效配置是否允许它的路径。留着原始报错 |
| 配置或准备报错 | 核对FinShield安装、有效配置和准备结果，在产品里改。不要靠跳过权限确认来排错 |
| 登录、模型或网络失败 | 分开看Agent自己的配置，和沙箱的网络限制。检查实际的代理和证书，日志要脱敏 |

更多情况见[首次使用排错](../getting-started/troubleshoot.md)。反馈见[获取帮助](../getting-started/troubleshoot.md#获取帮助)

> **限制**
>
> - 本页只接Windows命令行里的Claude Code CLI。桌面版、macOS和Linux不在这里
> - 本页按PowerShell来写。Git Bash起不来是兼容问题，不是被拦住
