---
pageType: task
---

<a id="在windows上检查资源限制"></a>

# Windows Agent 限制：核对时限与资源

[English](../../en/protection/resource-limits-windows.md)

在 FinShield Windows 配置的临时副本中检查时限、内存和进程数。这项 Windows Agent 限制检查使用已安装的独立版 0.11.84 和本机程序；该记录中的 CPU 配额未执行，Agent 工具覆盖范围需另行核对。

## 开始前

- 记录用的主机是Windows 11 Pro 23H2 x64，构建22631，Windows PowerShell 5.1
- 用已安装的独立版0.11.84和它已经准备好的配置。不需要Agent、模型账号或网络请求
- 先保存工作。EXE和Candidate用**同一套安装**
- 这不是0.11.85插件的步骤

## 步骤

**1 复制Candidate**

下面的路径是被测独立版的布局。做一个临时副本，保留Candidate里的其他设置，包括已经更窄的文件规则和网络规则

```powershell
$finshieldExe = 'C:\Program Files\FinSAFE\finsafe.exe'
$sourceCandidate = 'C:\ProgramData\FinSAFE\config\candidate.yaml'
$shellExe = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'
$trial = Join-Path $env:TEMP ('finsafe-resource-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $trial | Out-Null
$candidate = Join-Path $trial 'candidate.yaml'
$effective = Join-Path $trial 'effective.yaml'
Copy-Item -LiteralPath $sourceCandidate -Destination $candidate
& $finshieldExe --version
```

**2 只改副本里的`policy.resources`**

时限检查用下面这一段：

```yaml
# 位于原有 policy 节中；保留其他设置。
resources:
  timeout_ms: 1500
  memory_max: max
  pids_max: max
  cpu_max: '100000 100000'
```

**3 生成Effective，核对`result: same`，再跑五秒等待**

出错，或者结果不是`same`，就停。不要为了通过检查而申请新权限

```powershell
& $finshieldExe config materialize --candidate $candidate --output $effective --json
if ($LASTEXITCODE -ne 0) { throw 'Materialization failed' }
$checkText = & $finshieldExe prepare check --yaml-path $effective --json
if ($LASTEXITCODE -ne 0) { throw 'Preparation check failed' }
$check = $checkText | ConvertFrom-Json
if ($check.result -ne 'same') { throw 'The test configuration is not prepared' }
$command = "[Console]::WriteLine('RESOURCE104-START'); [Threading.Thread]::Sleep(5000); [Console]::WriteLine('RESOURCE104-END')"
& $finshieldExe run --yaml-path $effective --stdio capture --json -- $shellExe -NoLogo -NoProfile -NonInteractive -Command $command
```

**4 读结果**

退出码是124，`timed_out: true`，`termination_reason: timeout_killed`。输出里有START，没有END

对照测试把`timeout_ms`设为`10000`，同一段五秒等待会完成。wrapper的总耗时还包含启动时间

已安装的0.11.84上，`run --help`返回`unknown flag: --help`。命令列表用`finsafe help`查看

探测过程和独立的Job查询见[Windows记录](../reference/windows-verification-2026-12-03.md#资源限制)

**5 检查内存和进程数**

每一项用新的Candidate和输出文件，生成后再要求`result: same`。把`timeout_ms`设为`10000`，一次只改一个资源字段，其余沿用上面的基线

用上面那条`run`命令执行各项`$command`

| 检查 | 设置和有界负载 | 记录结果 |
| --- | --- | --- |
| 内存 | `memory_max: '128M'`。最多持有十个16 MiB数组，访问这些页面，并捕获分配失败 | `max`时持有160 MiB，退出0。`128M`时持有64 MiB，然后出现`allocation_failed=MethodInvocationException`，退出23。运行时开销也占用Job内存 |
| 进程数 | `pids_max: '2'`，内存用`max`。最多试三个五秒的子进程，在`finally`里回收 | `max`时启动并回收三个子进程。`2`时启动一个，再启动时报`Not enough quota is available to process this command` |

有界测试文件是[windows-memory.ps1](https://github.com/finogeeks/finsafe/blob/main/examples/resource-limits/windows-memory.ps1)和[windows-processes.ps1](https://github.com/finogeeks/finsafe/blob/main/examples/resource-limits/windows-processes.ps1)。把所选文件存到本机，设好对应的资源值，再生成一份新的、检查通过的Effective

在宿主上读取测试文本，以内联命令传入。记录环境里，受保护的`-File`入口另有授权失败

```powershell
$command = Get-Content -Raw -LiteralPath 'C:\YourFixtureDirectory\windows-memory.ps1'
& $finshieldExe run --yaml-path $effective --stdio capture --json -- $shellExe -NoLogo -NoProfile -NonInteractive -Command $command
```

进程检查改用`windows-processes.ps1`。脚本只结束自己的有界负载，不按进程名成批结束别的程序

同一份配置下，Windows`self-confine`也出现了这两种结果。程序接住分配失败时，不一定会被结束。程序接住子进程启动错误时，退出码可以是0。所以要核对错误文本和实际进程数

**6 只清理你创建并核对过的临时目录**

子进程退出后，只删除你创建并核对过的那个临时目录。这次测试没有替换已安装的Candidate和Effective

> **限制**
>
> - 这里不写Windows CPU配额的步骤。`cpu_max: '1000 100000'`时，`QueryInformationJobObject`返回的控制标志和速率是0/0，2.5秒循环没有相应下降
> - 输出里的`windows_job_limits` CPU字符串没有成为实际配额。见Microsoft的[CPU速率控制标志](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_cpu_rate_control_information)

回到[运行时限与资源限制](resource-limits.md)
