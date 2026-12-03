# 运行时限与资源限制

[English](../../en/protection/resource-limits.md) · [配置说明](configuration.md#资源字段) · [防护指南](README.md)

按操作系统、可执行文件版本和执行模式，选择 FinSAFE 实际执行的限制。资源限制作用于受保护的本地执行；Agent 接入另外决定哪些进程进入这个边界。

运行时限、内存或进程数限制，不能限制模型 Token、外部 API 调用次数或第三方费用。

## 平台支持与证据

Windows 结果来自已安装的 **0.11.84** 独立 CLI。公开 **v0.11.85** 的 macOS、Linux 归档沿用 **0.11.48** 可执行文件。归档标签与实际程序版本需要分别记录。以下结果只适用于列出的入口和设置。

| 平台与被测入口 | 运行时限 | 内存 | 进程数 | CPU 配额 |
| --- | --- | --- | --- | --- |
| Windows 11 x64，0.11.84 `run`／`self-confine` | `1500` 毫秒结束了五秒等待；退出码 124 | `128M` 设置了 134,217,728 字节的 Job 上限；有界分配失败 | `2` 允许主进程和一个子进程，再启动子进程被拒绝 | **被测 `run` 未执行此限制**：接受 `1000 100000`，但 Job CPU 控制标志为零 |
| macOS 26.6.1 arm64，0.11.48 个人 CLI `run` | `1500` 毫秒结束了 `sleep 5` | **该入口未执行此限制**：`32M` 下仍成功分配 80 MiB | **该入口未执行此限制**：`2` 下仍启动三个额外进程 | 演示健康接口报告**未强制执行**；没有测量 CPU 配额 |
| Linux，0.11.48 个人 CLI `run`，特权 Docker Desktop linuxkit／模拟 amd64 | 结束了 `sleep 5` | `32M` 分配测试的内部退出码为 137 | `2` 阻止 bubblewrap 派生进程；应用没有启动 | `10000 100000` 减少了有界忙循环完成的工作量 |

Windows **0.11.85 插件内程序**的测试在负载启动前停止，原因是 `transparent caller is not this installation's Inspector executable`。这不能证明资源限制的执行效果。0.11.84 的结果也不代表 0.11.85 已验收。本次资源测试没有验收 Windows RestrictedToken、其他桌面／插件启动、macOS `self-confine` 资源行为或 Linux `self-confine` 配额。

[Windows 记录](../reference/windows-verification-2026-12-03.md#资源限制)保存了本次对照和 Job 查询。macOS／Linux 表格引用已有 [macOS 报告](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261)和 [Linux 报告](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7373101907)。[Linux 记录](../reference/linux-verification-2026-12-03.md)区分公开 x64 归档与另一份 aarch64 **0.9.105** 程序；后者的 Landlock 结果不能当作公开 0.11.48 的资源验收。

## 字段、单位与作用范围

Windows Candidate 的路径是 `policy.resources.<字段>`。macOS／Linux 个人 CLI wrapper YAML 使用顶层 `resources.<字段>`。两者不能整份互换配置。

| 字段 | 输入／单位 | 范围及触限行为 |
| --- | --- | --- |
| `timeout_ms` | 有限值以毫秒计，或 `max` | 实际经过的执行时间上限。已有 `run` 任务被结束；Windows `self-confine` 也发生超时。它与 CPU 时间、模型请求超时分别计算 |
| `memory_max` | 内存大小；Windows `128M` 解析为 134,217,728 字节，Linux 测试使用 `32M`。`max` 不设置本字段的有限上限 | 被测 Windows 限制整个 Job 的提交内存，不是某个进程的工作集。Linux 限制计入受控 cgroup 的内存。两种统计边界不同 |
| `pids_max` | 数量，或 `max` | Windows 统计 Job 中同时活动的进程，包含启动的主程序。Linux cgroup `pids.max` 统计任务／线程；还要为启动器预留数量 |
| `cpu_max` | Linux 的配额与周期，单位均为微秒；`10000 100000` 表示整个 cgroup 使用一个 CPU 时间的 10% | 在周期内节流。`100000 100000` 相当于一个 CPU 的时间，不是全部宿主 CPU。本次测试没有建立有效的 Windows／macOS 配额 |

Job 内存和进程数的含义依据 Microsoft 的[扩展限制](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_extended_limit_information)和[基本 Job 限制](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_basic_limit_information)。Linux 内存、任务计数和 CPU 周期的含义依据 [cgroup v2 控制器](https://docs.kernel.org/admin-guide/cgroup-v2.html)。这些资料解释操作系统机制；上表说明产品测试的实际结果。

### 默认值与不设上限

已核对的 DSH／OpenCode Windows Candidate 快照及被测独立版 Candidate 明确将运行时限、内存、进程数设为 `max`，并保留 `cpu_max: '100000 100000'`。这些是相应配置的基线，不是所有 FinSAFE 版本的全局默认值。`max` 表示该字段不设置有限限制；宿主限制和其他控制仍然适用。CPU 字符串不能证明 Windows 已执行配额。

macOS／Linux 测量使用显式 wrapper 设置。本页不为省略字段指定默认值，也不借用历史 SaaS 默认值。需要限制的值应显式填写。不要用 `0` 代替 `max`：测试没有建立跨平台通用的“零等于无限制”约定。进程或内存限制过紧，可能在应用开始工作前就阻止启动器／运行时启动。

## 配置与生效

| 平台／入口 | 编辑方式 | 主机与生效条件 |
| --- | --- | --- |
| Windows Candidate／Effective | 修改所选 Candidate 副本的 `policy.resources`；用该安装的 CLI 生成 Effective；启动时用 `--yaml-path` 选择输出 | 已准备的 AppContainer 配置及所需 Inspector 必须匹配该安装。测试要求 `prepare check` JSON 中 `result: same`，没有应用新权限 |
| macOS 个人 CLI | 修改 `finsafe --policy <文件> run` 所选 wrapper 的顶层 `resources` | 配套可执行文件和系统 Seatbelt／`sandbox-exec` 入口；新启动加载设置。被测 0.11.48 `run` 可使用时限，其他资源字段没有执行限制 |
| Linux 个人 CLI | 修改所选 wrapper 的顶层 `resources`，再启动新的 `run` | 配套 helper／supervisor／shim、可用的 cgroup v2 及所需控制器委派，还有执行入口要求的 bubblewrap／内核条件 |

各安装的具体步骤见[配置生效流程](configuration.md#选择生效流程)。插件没有滑块，可能仍有其他受支持配置接口，但不表示不同安装的文件可以互换。本页没有确认桌面／插件界面提供资源编辑器。YAML 解析成功不能证明控制器已经可用。

## Windows 有界检查：已安装 0.11.84

以下步骤已在 Windows 11 Pro 23H2 x64、构建 22631、Windows PowerShell 5.1 和已准备的独立版配置上执行。无需 Agent、模型账号或网络请求。这不是 0.11.85 插件的操作方案。

先保存工作，选择**同一套安装**的 EXE 和 Candidate。下面路径对应被测独立版布局。创建临时副本，保留 Candidate 的其他设置，包括已有更窄的文件和网络规则：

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

只编辑副本中的 `policy.resources`。运行时限检查使用：

```yaml
# 位于原有 policy 节中；保留其他设置。
resources:
  timeout_ms: 1500
  memory_max: max
  pids_max: max
  cpu_max: '100000 100000'
```

生成新的输出并检查。错误或结果不是 `same` 时停止，不为了通过测试而应用新权限：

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

已记录结果：退出码 **124**、`timed_out: true`、`termination_reason: timeout_killed`，出现 START，没有 END。对照把 `timeout_ms` 设为 `10000`，同一五秒等待正常完成。wrapper 总耗时还包含启动时间。已安装 0.11.84 的 `run --help` 返回 `unknown flag: --help`；该版本用 `finsafe help` 查看命令列表。

### 其他有界检查

每项检查使用新的 Candidate／输出文件，生成后再次要求 `result: same`。将 `timeout_ms` 设为 `10000`，每次只修改**一个**资源字段，其他值沿用上述基线。用上面显式 `run` 命令执行各项 `$command`。

| 检查 | 可选设置与有界负载 | 已记录对照／限制结果 |
| --- | --- | --- |
| 内存 | `memory_max: '128M'`；最多持有十个 16 MiB 数组、访问其页面，并捕获分配失败 | `max` 时持有 160 MiB，退出 0。`128M` 时持有 64 MiB 后出现 `allocation_failed=MethodInvocationException`，退出 23；运行时开销也占用 Job 内存 |
| 进程数 | `pids_max: '2'`、内存 `max`；最多尝试三个五秒子进程，在 `finally` 中回收 | `max` 时启动并回收三个子进程。`2` 时启动一个，再启动时报 `Not enough quota is available to process this command` |

有界测试文件为 [windows-memory.ps1](https://github.com/finogeeks/finsafe/blob/main/examples/resource-limits/windows-memory.ps1) 和 [windows-processes.ps1](https://github.com/finogeeks/finsafe/blob/main/examples/resource-limits/windows-processes.ps1)。将所选文件保存到本地，设置对应资源值，再生成新的、检查通过的 Effective。在宿主读取测试文本并以内联命令传入；记录环境中的受保护 `-File` 入口另有授权失败：

```powershell
$command = Get-Content -Raw -LiteralPath 'C:\YourFixtureDirectory\windows-memory.ps1'
& $finshieldExe run --yaml-path $effective --stdio capture --json -- $shellExe -NoLogo -NoProfile -NonInteractive -Command $command
```

进程检查改选 `windows-processes.ps1`。脚本只结束自身的有界测试负载，不按进程名批量终止程序。

[Windows 证据记录](../reference/windows-verification-2026-12-03.md#资源限制)说明探测过程及独立 Job 查询。同一配置下的 Windows `self-confine` 也出现这两种结果。程序捕获分配失败后不一定被终止；捕获子进程启动错误后也可能退出 0，必须核对错误和实际进程数量。

本页不提供 Windows CPU 配额操作方案：`cpu_max: '1000 100000'` 下，`QueryInformationJobObject` 返回 CPU 控制标志／速率 **0/0**，2.5 秒循环也没有出现相应下降。输出中的 `windows_job_limits` CPU 字符串没有成为实际配额。参见 Microsoft 的 [CPU 速率控制标志](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_cpu_rate_control_information)。

### 已记录的 macOS 与 Linux 设置

macOS 报告将 `resources.timeout_ms: 1500` 用于 `/bin/sleep 5`。Linux 分别用 `memory_max: '32M'`、`pids_max: '2'`、`cpu_max: '10000 100000'` 做有界测试。这些是已有设置记录，不是完整策略或本次重新执行的跨平台操作方案。应使用记录版本支持的 wrapper 和启动语法。本次 Windows 主机工作没有验证新的 macOS／Linux 可执行示例。

## 停止与清理

正常退出、中断、并行工作及保留授权见[会话、停止与清理](lifecycle.md)。本节保留资源测试结果与对应限制设置。

Windows `run` 的 1500 毫秒时限结束了五秒父子进程测试；返回后，所记录的子进程 PID 已不在运行。Job 查询显示设置了关闭时终止进程的标志。这只覆盖该 Job 和启动，不覆盖独立服务或所有桌面／插件生命周期。

macOS／Linux 记录确认超时结束了指定 `run`，没有证明所有后代都已回收。另行中断测试中，macOS 的 SIGTERM 留下了子进程；公开 Linux 0.11.48 在 `network: host` 时留下子进程，在 `network: none` 时回收。超时、中断 wrapper 和应用退出是不同事件。

保留结果、错误和有效设置，独立检查剩余测试子进程。子进程退出后，只清理实际创建并核实过的临时目录。本次 Windows 测试没有替换已安装 Candidate／Effective。停止执行不会撤销文件修改、撤销凭据或取消远端已经接受的请求。

## 服务能力与费用预算

| 需求 | 已审阅本地入口的状态 |
| --- | --- |
| SaaS 租户并发 | 属于独立服务能力；本地 `pids_max` 不是租户限制。本次没有验证服务专属设置接口或默认值 |
| 宿主调度／托管预算 | 属于管理员／调度器契约，不是每次 `run` 的资源字段 |
| 模型 Token | 本次审阅没有建立受支持的 Token 预算设置接口；很短的进程也可能提交大请求 |
| 外部 API 调用次数 | 没有建立调用计数预算；目标访问许可不会统计请求次数 |
| 金额预算 | 没有建立金额预算控制；费用由远端服务计费，资源限制不是费用上限 |

以上说明已审阅的公开接口和证据，不代表每种企业交付。服务需求按[企业交付范围](../enterprise/README.md)确认。另行验证过的服务控制，应与本地执行默认值分别说明。
