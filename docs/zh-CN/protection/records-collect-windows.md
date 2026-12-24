---
pageType: task
---

<a id="在windows采集一次记录"></a>

# Windows Agent 日志：采集一次 CLI 记录

[English](../../en/protection/records-collect-windows.md)

排查 Windows Agent 日志时，先用自有临时文件采集 FinShield 个人 CLI 一次 `run --json` 的原始输出。命令来自已安装 0.11.84 的记录；路径或版本变化后要重新核对。这里采集 CLI 负载，Agent 实际工具路径要另查。

## 开始之前

- 用[文件访问检查](file-access.md)里你自己的临时资料。先在宿主上确认测试文件存在，里面有预期的合成标记
- 除了要被拒绝的操作，再运行一项允许的操作当对照
- 记下实际时间、时区、目标路径、所选的策略和入口
- 不要为了制造一次拒绝去读真实凭据，也不要改全局权限
- 采集目录建在测试边界以外，每次用新目录。里面的文件可能含有本机路径和程序输出，分享之前要检查

## 采集步骤

**1 选好程序和测试文件**

用同一个安装里的EXE和已经准备好的Effective。测试文件用已有拒绝规则覆盖到的合成文件。没有受支持的测试路径时，留下启动时的诊断，按[文件访问指南](file-access.md)找出缺少的前提

**2 运行并保存输出**

下面的命令先打印版本，再运行`run --json`，把标准输出和stderr分别存进新目录

```powershell
$finshieldExe = 'C:\Program Files\FinSAFE\finsafe.exe'
$effectiveYaml = 'C:\YourFinShieldConfig\effective.yaml'
$fixture = 'C:\YourPreparedTest\private\fixture.txt'
$captureDir = Join-Path $env:TEMP ('finsafe-records-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $captureDir | Out-Null
& $finshieldExe --version
& $finshieldExe run --yaml-path $effectiveYaml --stdio capture --json -- cmd.exe /d /c type $fixture 1> (Join-Path $captureDir 'run.json') 2> (Join-Path $captureDir 'run.stderr.txt')
$runExit = $LASTEXITCODE
$runExit
Get-Content -Raw -LiteralPath (Join-Path $captureDir 'run.json') | ConvertFrom-Json
Get-Content -LiteralPath (Join-Path $captureDir 'run.stderr.txt')
```

**3 读两个文件**

读`run.json`和`run.stderr.txt`。如果`type`还没执行就出现了启动或授权错误，这不算成功拒绝了文件读取

[Windows记录](../reference/windows-verification-2026-12-03.md#run-与-self-confine-文件检查)在已安装的0.11.84上看到的结果是：读取被拒绝，合成文件没有变化。这份记录不是完整的操作审计，也不是Windows 0.11.85的验收

输出和stderr按原样留着。字段怎么读，见[记录与诊断](records.md#理解记录及其缺口)

> **限制**
>
> - 这里采集的是`run`。不要假设`self-confine --json`给出同样的envelope：另一次在已安装的0.11.84上的检查里，它回放的是broker文本，不是预期的JSON。JSON解析失败不是策略拒绝
> - 已安装的帮助说文件拒绝日志是尽力采集，并提供`--no-audit`把它关掉。排查缺失的事件时，不要关掉采集
> - Job、UI、注册表和底层API的拒绝不一定出现在日志里，原因见[Windows系统与桌面防护](windows-security.md)。诊断日志能不能访问、来源在不在，也会影响实际采集到的内容
> - macOS和Linux上`--audit`的意思不同，见[在macOS或Linux采集一次记录](records-collect-unix.md#audit)
