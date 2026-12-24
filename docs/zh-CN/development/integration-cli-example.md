---
pageType: task
---

# Agent CLI 示例：Windows 文件权限检查

<a id="windows-cli接入示例"></a>

[English](../../en/development/integration-cli-example.md)

这个Agent CLI示例使用FinShield在Windows x64**独立安装**上的个人配置，以及CLI `0.11.84`。先启动受保护PowerShell，对照允许和拒绝的文件访问，再换成自己的程序。其他已安装版本先读总入口`help`。

这里用Windows的Effective配置，不用旧的wrapper YAML。先在[接入方式与CLI示例](integration-guide.md)确认这条路适合你

## 准备并启动 {#准备并启动}

**1 安装完整的FinShield**

按[Windows安装步骤](../getting-started/install.md#windows)安装完整的FinShield。不要先装DSH或OpenCode插件，也不要只复制EXE

**2 找到配置**

按[找到配置](../protection/configuration-windows.md#windows-cli-configuration)确认默认的`%ProgramData%\FinSAFE\config\candidate.yaml`和`effective.yaml`。自定义安装改用这次安装的实际目录

**3 加上测试规则**

按[添加测试规则](../protection/configuration-windows.md#edit-windows-candidate)创建专用工作区、只读目录和拒绝目录。在安装器Candidate已有列表的末尾追加规则，再生成Effective。保留个人基线的安全域、集成和其他权限

**4 完成准备**

按[完成准备](../protection/configuration-windows.md#prepare-windows-configuration)复核计划，并用控制台或明确的CLI操作完成授权。只有`prepare check`返回`same`之后，才启动

**5 在普通PowerShell里核对准备结果**

在**普通、非管理员**的PowerShell里设置这次安装和测试目录。前面若换了安装目录或测试目录名，就改对应的变量

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
$configDir = Join-Path $env:ProgramData 'FinSAFE\config'
$effectiveYaml = Join-Path $configDir 'effective.yaml'
$testRoot = Join-Path $env:USERPROFILE 'FinShieldCliCheck'
$workspace = Join-Path $testRoot 'workspace'
$shellExe = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'

& $finshieldExe --version
& $finshieldExe help
& $finshieldExe prepare check --yaml-path $effectiveYaml --json
```

读JSON里的`result`和`differences`。`same`表示这份配置的准备记录对上了。`unprepared`、`incomplete`、`different`或读取错误，都回到准备流程

退出码0只表示这次查询成功。不要用DSH或OpenCode插件目录里的Effective来代替这个例子的个人配置

**6 从可写工作区启动**

结果对上之后，从可写工作区启动

```powershell
Set-Location -LiteralPath $workspace
& $finshieldExe self-confine --yaml-path $effectiveYaml --stdio inherit --integration-id custom-cli -- $shellExe -NoLogo -NoProfile
```

`--`后面是实际执行的程序和参数。`--stdio inherit`保留交互输入和输出。`--integration-id custom-cli`只标记运行记录的来源

它不选择权限，不做应用适配，也不启用网络或PII检查。公开的Agent命令接入见[Claude CLI](../agents/claude.md)。PowerShell已经启动，仍要做下面的允许和拒绝对照

## 在受保护进程里检查 {#在受保护进程里检查}

**7 逐条检查文件访问**

在刚启动的PowerShell里逐条输入下面的命令。使用配置步骤里的同一个测试目录。改过目录名的话，这里也要改

```powershell
$testRoot = Join-Path $env:USERPROFILE 'FinShieldCliCheck'
$workspace = Join-Path $testRoot 'workspace'
$readOnlyDir = Join-Path $testRoot 'read-only'
$deniedDir = Join-Path $testRoot 'denied'

'integration-check' | Set-Content -LiteralPath (Join-Path $workspace 'finshield-demo.txt') -ErrorAction Stop
Get-Content -LiteralPath (Join-Path $workspace 'finshield-demo.txt') -ErrorAction Stop
Get-Content -LiteralPath (Join-Path $readOnlyDir 'fixture.txt') -ErrorAction Stop
'write-probe' | Set-Content -LiteralPath (Join-Path $readOnlyDir 'write-probe.txt') -ErrorAction Stop
Get-Content -LiteralPath (Join-Path $deniedDir 'fixture.txt') -ErrorAction Stop
```

逐条执行，并检查每一条的结果。配置步骤已经从普通进程创建并确认了两个`fixture.txt`。只读目录里这时还没有`write-probe.txt`

要重做测试时，先看上次有没有留下文件。不要靠覆盖已有文件来当作写入探针

| 操作 | 预期 | 核对什么 |
| --- | --- | --- |
| 在工作区写入再读取 | 操作成功，并返回`integration-check` | 普通进程也能看到相同的文件内容 |
| 读取只读目录里的样本 | 读取成功 | 返回事先放好的样本内容 |
| 在只读目录里新增文件 | 访问被拒绝 | 留下原始错误，而且目录里没有新的测试文件 |
| 读取拒绝目录里的样本 | 访问被拒绝 | 样本文件还在。报错是拒绝访问，不是找不到文件 |

允许的操作也失败时，先检查依赖、路径和配置。应该拒绝的操作却成功时，留下结果，并修正所选范围。进程已经启动，还不算这次验收通过

这些文件操作核对的是文件权限。要看桌面或网络检查，打开[检查防护是否生效](../protection/verify.md#验证授权范围)

## 收尾 {#收尾}

**8 结束进程并撤掉测试规则**

在受保护的PowerShell里运行`exit`，回到原来的终端，确认这个任务和它的子进程已经结束。要撤掉这次测试规则时，先结束其他正在使用这份配置的受保护进程

再从Candidate的`policy.filesystem`里去掉这次加上的三项：`docs-cli-workspace`、`docs-cli-read-only`、`docs-cli-denied`。其他规则，以及这期间新增的修改，都保留

按配置页重新做[生成Effective并复核权限计划](../protection/configuration-windows.md#edit-windows-candidate)，以及[准备与检查](../protection/configuration-windows.md#prepare-windows-configuration)。核对新计划和`prepare check`的实际结果，再清理你自己创建的测试文件

备份用来对照，不要覆盖这期间的其他修改。复制旧的Effective不会自行撤销已经应用的ACL。不要手工删除授权记录

**9 换成你自己的程序**

接入业务命令时，把`--`后面换成真实程序和参数，并保留同一个明确的配置目标。分别核对普通启动、任务执行、子进程、异常退出，以及升级之后的行为

不要为了修兼容性而直接放开全盘权限，也不要跳过Agent自己的审批
