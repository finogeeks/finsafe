---
pageType: task
---

<a id="在windows独立安装上改一条规则"></a>

# Windows Agent 沙箱配置：修改个人版路径规则

[English](../../en/protection/configuration-windows.md)

在 Windows 上配置 FinShield 个人版时，先选中本次安装的 Candidate 与生成的 Effective。给自有测试目录设置规则，完成准备，再看 `prepare check` 的 `result`，并核对实际文件权限。

命令按CLI **0.11.84**的帮助核对。设置怎样从保存变成正在使用，见[修改设置并生效](configuration.md)

## 开始前

- 这是Windows x64**独立安装**，不是DSH、OpenCode插件的配置，也不要求先装Agent
- 用[Windows安装指南](../getting-started/install.md#windows)里的完整EXE安装包。不要只复制`finsafe.exe`
- 默认程序是`%ProgramFiles%\FinSAFE\finsafe.exe`，配置目录是`%ProgramData%\FinSAFE\config`。公开的[个人版PII接入脚本](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/apply_network_policy.py)也用这个目录
- 安装时选了别的位置，先把`$finshieldExe`和`$configDir`改成实际路径，再跑后面的命令
- 后面的命令都写明这一份Effective。不要靠PATH或同名文件选实例
- `0.11.84`用总入口`help`看选项。部分子命令的`--help`会报参数错误
- 第一次从**独立安装器提供的个人Candidate**开始。Candidate没有时，先完成或重跑匹配版本的独立安装。不要从插件目录复制Candidate，不要新建空的Effective
- Candidate在、Effective不在时，用下面的`config materialize`生成明确的输出文件
- `finsafe init`和`config resolve`不能从空白生成个人配置，见[说明](configuration-fields.md#finsafe-init)

## 步骤

<a id="windows-cli-configuration"></a>

**1 找到配置**

在普通PowerShell里检查。两个`Test-Path`应返回`True`

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
$configDir = Join-Path $env:ProgramData 'FinSAFE\config'
$candidateYaml = Join-Path $configDir 'candidate.yaml'
$effectiveYaml = Join-Path $configDir 'effective.yaml'

& $finshieldExe --version
& $finshieldExe help
Test-Path -LiteralPath $candidateYaml
Test-Path -LiteralPath $effectiveYaml
```

<a id="edit-windows-candidate"></a>

**2 建自己的测试目录**

先在**普通终端**建不含真实资料的目录和样本，记下命令打出的三个绝对路径。默认目录已经存在时，换一个新名字，不要复用或盖掉里面的资料

```powershell
$testRoot = Join-Path $env:USERPROFILE 'FinShieldCliCheck'
if (Test-Path -LiteralPath $testRoot) { throw 'Choose a new test directory before continuing.' }
$workspace = Join-Path $testRoot 'workspace'
$readOnlyDir = Join-Path $testRoot 'read-only'
$deniedDir = Join-Path $testRoot 'denied'
New-Item -ItemType Directory -Path $workspace, $readOnlyDir, $deniedDir | Out-Null
Set-Content -LiteralPath (Join-Path $readOnlyDir 'fixture.txt') -Value 'read-only-fixture' -ErrorAction Stop
Set-Content -LiteralPath (Join-Path $deniedDir 'fixture.txt') -Value 'denied-fixture' -ErrorAction Stop
$workspace
$readOnlyDir
$deniedDir
```

**3 先结束任务，再备份**

结束由这份安装启动的受保护任务，再备份Candidate和Effective。写配置目录需要管理员权限时，用**同一个Windows账号**的管理员终端，并重新设置上一步的四个路径变量。不要换一个用户来准备授权

```powershell
if (-not (Test-Path -LiteralPath $candidateYaml)) { throw 'Complete standalone installation before editing Candidate.' }
foreach ($path in @($candidateYaml, $effectiveYaml)) {
    if (-not (Test-Path -LiteralPath $path)) { continue }
    $backup = "$path.before-cli-check"
    if (Test-Path -LiteralPath $backup) { throw "Keep the existing backup: $backup" }
    Copy-Item -LiteralPath $path -Destination $backup -ErrorAction Stop
}
```

**4 在已有列表末尾加上三条规则**

用文本编辑器打开`$candidateYaml`，找到已有的`policy.filesystem`列表，在末尾加上下面三条。**把三个`path`换成刚才打出的实际路径，缩进和现有列表项一致。** 这是列表片段，不是完整YAML。不要再写第二个`policy`或`filesystem`

```yaml
    - id: docs-cli-workspace
      source: docs_test
      path: 'C:\Users\YOUR_USER\FinShieldCliCheck\workspace'
      access: read_write
      lifecycle: existing
      inheritance: descendants
    - id: docs-cli-read-only
      source: docs_test
      path: 'C:\Users\YOUR_USER\FinShieldCliCheck\read-only'
      access: read_only
      lifecycle: existing
      inheritance: descendants
    - id: docs-cli-denied
      source: docs_test
      path: 'C:\Users\YOUR_USER\FinShieldCliCheck\denied'
      access: deny
      lifecycle: existing
      inheritance: descendants
```

留下原有的`security_domain_id`、`integrations`、系统规则、网络和资源字段。不要把某个Agent名字或自定义标签随便写进`integrations`。测试位置落在原有更严的父目录规则里时，换一个自己的位置，不要删原规则来让示例通过

生成Effective时，已有的根目录可写范围可能合并掉重复的可写条目。看生成后的路径和权限就行，不要要求每条Candidate规则在输出里都有一条同名记录。字段含义见[文件权限字段](configuration-fields.md#文件权限字段)

**5 生成Effective，再看权限计划**

保存Candidate之后，用明确的输出路径生成Effective

```powershell
& $finshieldExe config materialize --candidate $candidateYaml --output $effectiveYaml --on-conflict replace
if ($LASTEXITCODE -ne 0) { throw 'Materialization failed; do not prepare or launch.' }
& $finshieldExe prepare plan --yaml-path $effectiveYaml --json
if ($LASTEXITCODE -ne 0) { throw 'Permission planning failed; do not apply or launch.' }
```

`--on-conflict replace`明确允许替换已有、内容不同的输出。没有这个选项时，默认报冲突。生成失败时，先修具体的YAML或路径错误，不要继续授权或启动。不要手改Effective来绕过错误。权限计划应对上这次选择的配置和测试路径。生成文件本身不修改实际授权

<a id="prepare-windows-configuration"></a>

**6 完成准备**

普通使用时，打开这份独立安装的Widget或控制台。显示“待准备”时选“开始准备”，核对权限计划，按页面和Windows提示完成授权。改完仍显示旧状态时，先看控制台和CLI是不是同一套安装、同一份配置，再处理页面给出的实际结果

需要直接用CLI时，在具备所需管理员权限的**同账号终端**里执行下面的命令。它会应用权限，不是只读查询。执行前先核对上一步的`prepare plan`。`0.11.84`的帮助还写明，`prepare apply`默认修复冲突的通用AppContainer ACL。去掉通用Deny会影响其他AppContainer，不是只改一个FinShield进程

实验结束后要让整台机器回到原样时，用能整机恢复的Windows测试环境。单独复制一份YAML不是环境隔离。恢复Candidate和Effective，或撤销一个安全域的准备，都不是完整回滚整台机器

```powershell
& $finshieldExe prepare apply --yaml-path $effectiveYaml --json
```

**7 查询结果**

授权成功、失败或取消之后，都用所选Effective的检查结果决定下一步。不要只看窗口关上或退出码

```powershell
& $finshieldExe prepare check --yaml-path $effectiveYaml --json
```

| JSON `result` | 下一步 |
| --- | --- |
| `same` | 准备记录和这份配置一致。可以继续启动，并做实际权限测试 |
| `unprepared` | 还没有对上的准备结果。回到控制台，或明确的`prepare apply`流程 |
| `incomplete` | 准备没有做完。先看`differences`和原始错误 |
| `different` | 当前配置和准备记录不同。复核变更后再准备 |

`same`看不出进程是否已在AppContainer里，也看不出每条权限是否都已生效。之后按[Windows CLI接入](../development/integration-guide.md#最小-windows-cli-接入)在普通终端启动测试PowerShell，分别核对工作区读写、只读目录拒写、拒绝目录拒读

保存之后哪些进程会用上新设置，见[修改设置并生效](configuration.md#activation-scope)

> **限制**
>
> - `prepare apply`会改这台机器上的权限。去掉通用Deny会影响别的AppContainer
> - 恢复两份YAML文件，不能让整台机器回到实验前
