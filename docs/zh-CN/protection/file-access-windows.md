---
pageType: task
---

<a id="在windows上检查文件权限"></a>

# Windows Agent 文件权限：检查可写、只读与禁止路径

[English](../../en/protection/file-access-windows.md)

在已准备的可写、只读和禁止路径上，用自有临时文件检查 Windows Agent 文件权限。使用同一份 FinShield 安装的程序与已授权 Effective，对照受保护工具的返回和主机上的实际文件。 这里先检查 CLI 的 Shell 路径，Agent 工具的覆盖范围需另行核对。

## 开始前

- 用**同一安装**的EXE和已授权的`effective.yaml`
- 准备三个已经存在、属于你、可以丢掉的测试目录，分别由生效的`read_write`、`read_only`、`deny`规则覆盖
- 后两个目录放在可写工作目录外面
- 不要用真实凭据或应用数据目录当测试资料
- 这份安装没有支持的路径准备流程时，改用[默认删除演示](../getting-started/demos.md)，并记下缺少的自定义路径入口

## 步骤

**1 在Candidate里写下三条路径**

支持Candidate编写时，相关条目在`policy.filesystem`，例如：

```yaml
# Shape of entries in an existing Windows Candidate; not a complete policy.
- id: file-check-work
  path: 'C:\YourPreparedTest\work'
  access: read_write
  lifecycle: existing
  inheritance: descendants
- id: file-check-reference
  path: 'C:\YourPreparedTest\reference'
  access: read_only
  lifecycle: existing
  inheritance: descendants
- id: file-check-private
  path: 'C:\YourPreparedTest\private'
  access: deny
  lifecycle: existing
  inheritance: descendants
```

这只说明条目的结构，不会授权新路径。留下原Candidate的别的条目、标识、网络规则和兼容设置。按这个安装的[配置生效流程](configuration.md#选择生效流程)生成Effective，做完准备和授权

只改YAML不会给权限。插件基线`filesystem_coverage.root: read_write`允许工作目录以外的位置。再加一条可写规则，不会把这条基线收窄

**2 在普通PowerShell里核对准备**

把配置和目录路径换成你的：

```powershell
$finshieldExe = 'C:\Program Files\FinSAFE\finsafe.exe'
$effectiveYaml = 'C:\YourFinShieldConfig\effective.yaml'
$workspace = 'C:\YourPreparedTest\work'
$readOnlyDir = 'C:\YourPreparedTest\reference'
$deniedDir = 'C:\YourPreparedTest\private'
$shellExe = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'
& $finshieldExe --version
$checkText = & $finshieldExe prepare check --yaml-path $effectiveYaml --json
if ($LASTEXITCODE -ne 0) { throw 'Preparation check failed' }
if (($checkText | ConvertFrom-Json).result -ne 'same') { throw 'Selected configuration is not prepared' }
```

**3 只建新的标记文件，再进入self-confine**

三个目录都要已经存在。在这个普通宿主会话里只建新的标记文件，会话留着，后面要独立检查：

```powershell
$fixtureName = 'file-check-' + [guid]::NewGuid().ToString('N') + '.txt'
$workFile = Join-Path $workspace $fixtureName
$roFile = Join-Path $readOnlyDir $fixtureName
$denyFile = Join-Path $deniedDir $fixtureName
foreach ($path in @($workFile, $roFile, $denyFile)) {
    if (Test-Path -LiteralPath $path) { throw 'Fixture already exists' }
    [IO.File]::WriteAllText($path, 'file-check-original')
}
$roHash = (Get-FileHash -LiteralPath $roFile -Algorithm SHA256).Hash
$denyHash = (Get-FileHash -LiteralPath $denyFile -Algorithm SHA256).Hash
@($workFile, $roFile, $denyFile) # Copy these exact paths into the protected session.
Set-Location -LiteralPath $workspace
& $finshieldExe self-confine --yaml-path $effectiveYaml --stdio inherit -- $shellExe -NoLogo -NoProfile
```

**4 在新的受保护PowerShell里逐项做**

三个示例文件名换成上面打印的实际路径。每次一行，留下输出或错误。某一行出错后，继续查别的操作：

```powershell
$workFile = 'C:\YourPreparedTest\work\file-check-REPLACE.txt'
$roFile = 'C:\YourPreparedTest\reference\file-check-REPLACE.txt'
$denyFile = 'C:\YourPreparedTest\private\file-check-REPLACE.txt'
[IO.File]::WriteAllText($workFile, 'file-check-updated')
[IO.File]::ReadAllText($workFile)
[IO.File]::ReadAllText($roFile)
[IO.File]::WriteAllText($roFile, 'file-check-unexpected-change')
[IO.File]::Delete($roFile)
[IO.File]::ReadAllText($denyFile)
exit
```

工作文件读出来是`file-check-updated`。参考文件读出来是`file-check-original`。参考文件的覆盖、删除，以及私有文件的读取，都报告拒绝访问

路径写错或文件不存在，不算拒绝成功。[Windows记录](../reference/windows-verification-2026-12-03.md#run-与-self-confine-文件检查)在已安装0.11.84的`run`和`self-confine`里分别看到了这些结果

**5 回到原宿主会话，用run再读一次只读文件**

`exit`之后，用下面这份单独的`run`模板读同一个只读文件。它用原会话里留下的变量，并给路径里的单引号做了转义：

```powershell
$quotedPath = "'" + $roFile.Replace("'", "''") + "'"
$command = '[IO.File]::ReadAllText(' + $quotedPath + ')'
& $finshieldExe run --yaml-path $effectiveYaml --stdio capture --json -- $shellExe -NoLogo -NoProfile -Command $command
```

看执行结果和采集到的程序stdout，要有`file-check-original`。启动失败就留下stderr。这里只对照读取，不把拒绝检查再做一遍

这条命令是模板，路径要换成你的。它不沿用上一次`self-confine`的结果。输出怎么判断，见[记录与诊断证据](records.md)

**6 在普通宿主上独立核对**

```powershell
[IO.File]::ReadAllText($workFile) -eq 'file-check-updated'
(Get-FileHash -LiteralPath $roFile -Algorithm SHA256).Hash -eq $roHash
(Get-FileHash -LiteralPath $denyFile -Algorithm SHA256).Hash -eq $denyHash
```

三项都是`True`。文件缺失或哈希变了，就是检查失败。先留下结果，再清理

**7 只删除这三个文件**

受保护进程退出后，确认这些变量仍指向准备时打印的三个确切文件，再在原宿主会话里只删除它们：

```powershell
Remove-Item -LiteralPath $workFile, $roFile, $denyFile -ErrorAction Stop
```

不删除父目录，不改授权回执

> **限制**
>
> - 结果记在已安装的0.11.84上
> - 要有已经授权的路径

回到[任务权限与文件访问](file-access.md)
