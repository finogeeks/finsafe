# 配置项作用与生效

[English](../../en/protection/configuration.md) · [防护说明](README.md)

这里解释文件权限、网络、PII 和资源限制字段。先找到自己使用的配置来源：DSH／OpenCode 插件有随包配置，Windows PII 示例修改选定安装的网络配置，Linux／macOS 则使用各自的 CLI 策略。这些文件不能互相覆盖。

## 当前哪些入口已经公开

| 你正在做什么 | 从哪里操作或查阅 | 当前说明的范围 |
| --- | --- | --- |
| 安装、授权或更新 Agent 插件 | [DSH](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md)／[OpenCode](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README-zh.md) 指南 | 插件负责自身的准备和运行状态；目录默认值见[插件默认防护](defaults.md) |
| 理解插件的文件权限和网络基线 | 本页字段表及[随包配置来源](defaults.md) | 公开 YAML 可以解释默认值；这些资料没有提供任意路径、网站或 PII 的通用插件编辑流程 |
| 从独立 Windows 安装运行自己的命令 | 本页[找到配置](#windows-cli-configuration)、[添加测试规则](#edit-windows-candidate)和[完成准备](#prepare-windows-configuration)，再用 [CLI 运行示例](../development/integration-guide.md#最小-windows-cli-接入) | 使用安装器提供的个人基线，生成明确的 Effective 并验证允许／拒绝操作 |
| 配置 Windows PII 外部插件 | [脱敏示例接入](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md) | 使用匹配版本的开发包、配置脚本和生效步骤 |
| 使用 Linux／macOS 策略 | [平台说明](../overview/linux-macos.md)及[安装指南](../getting-started/install.md) | 按对应平台的包与 CLI 使用，不能套用下文 Windows Candidate |

Windows 文档中的 `candidate.yaml`（Candidate）保存期望配置；`effective.yaml`（Effective）是生成后供运行时使用的配置。不要直接编辑 Effective。不同插件和个人版可以使用不同目录和安全域，操作前先确定本次启动选择的是哪一份文件。

OpenCode 已停用手动指定原生程序、YAML 或版本根目录的旧覆盖入口。需要调整的设置若没有公开操作步骤，请[提供版本和接入方式获取帮助](../getting-started/install.md#获取帮助)，不要尝试旧参数或直接修改生成文件。

## Windows 独立安装：找到配置 {#windows-cli-configuration}

下面使用 Windows x64 **独立安装的 FinShield**，命令依据 `0.11.84` CLI 帮助核对。它不是 DSH／OpenCode 插件的配置入口，也不要求先安装 Agent。按[Windows 安装指南](../getting-started/install.md#windows)使用安装助手或对应版本的完整 EXE；不要只复制 `finsafe.exe`。

独立安装默认程序为 `%ProgramFiles%\FinSAFE\finsafe.exe`，配置目录为 `%ProgramData%\FinSAFE\config`。这一配置目录也用于公开的[个人版 PII 接入脚本](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/apply_network_policy.py)。在普通 PowerShell 中先检查：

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

若安装时选择了不同位置，先把 `$finshieldExe` 和 `$configDir` 改成该安装实际采用的路径，再运行其余命令。两个 `Test-Path` 应返回 `True`。后文始终显式传入这一份 Effective，不靠 PATH 或同名文件选择实例。`0.11.84` 使用总入口 `help` 查看选项；部分子命令的 `--help` 会报参数错误。

首次使用应从**独立安装器提供的个人 Candidate**开始。若 Candidate 缺失，先完成或重新运行匹配版本的独立安装流程；不要从插件目录复制 Candidate，不要新建空的 Effective。已有 Candidate 而 Effective 缺失时，可以用下文 `config materialize` 明确生成输出文件。

`finsafe init` 生成旧式 wrapper 示例，并非 Windows Candidate 初始化器。`config resolve` 需要作者提供的 manifest；当前公开仓库没有个人版 manifest，不能据此拼出“从空白生成个人配置”的命令。最小可用路线是使用完整独立安装提供的基线，保留其安全域、集成和系统规则，再修改自己的路径规则。

## 为自有测试目录增加规则 {#edit-windows-candidate}

先在**普通终端**创建不含真实资料的测试目录和样本，记下命令输出的三个绝对路径。若默认测试目录已经存在，选择另一个全新的目录名，不复用或覆盖其中的资料：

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

结束由这份安装启动的受保护任务，再备份 Candidate 和 Effective。需要管理员权限才能写配置目录时，使用**同一 Windows 账号**的管理员终端，并重新设置上节的四个路径变量；不要切换到另一个用户来准备授权。

```powershell
if (-not (Test-Path -LiteralPath $candidateYaml)) { throw 'Complete standalone installation before editing Candidate.' }
foreach ($path in @($candidateYaml, $effectiveYaml)) {
    if (-not (Test-Path -LiteralPath $path)) { continue }
    $backup = "$path.before-cli-check"
    if (Test-Path -LiteralPath $backup) { throw "Keep the existing backup: $backup" }
    Copy-Item -LiteralPath $path -Destination $backup -ErrorAction Stop
}
```

用文本编辑器打开 `$candidateYaml`，找到已有的 `policy.filesystem` 列表，在列表末尾添加下面三条。**把三个 `path` 替换为刚才输出的实际路径，并让缩进与现有列表项一致。** 这是列表项片段，不是完整 YAML；不要再创建第二个 `policy` 或 `filesystem` 键。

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

保留原有 `security_domain_id`、`integrations`、系统规则、网络和资源字段，不把某个 Agent 名称或自定义标签随意加入 `integrations`。若测试位置落在原有更严格的父目录规则内，换一个自有位置，不删除原规则来让示例通过。

生成 Effective 时，已有的根目录可写范围可能合并掉重复的可写条目。检查生成后的路径和权限即可，不必要求每条 Candidate 规则在输出中都有一条同名记录。字段含义见[文件权限字段](#文件权限字段)。

保存 Candidate 后，用明确输出路径生成 Effective，再查看权限计划：

```powershell
& $finshieldExe config materialize --candidate $candidateYaml --output $effectiveYaml --on-conflict replace
if ($LASTEXITCODE -ne 0) { throw 'Materialization failed; do not prepare or launch.' }
& $finshieldExe prepare plan --yaml-path $effectiveYaml --json
if ($LASTEXITCODE -ne 0) { throw 'Permission planning failed; do not apply or launch.' }
```

`--on-conflict replace` 明确允许替换已有、内容不同的输出；没有此选项时默认报冲突。若生成失败，先修复具体 YAML／路径错误，不继续授权或启动。不要手工改 Effective 来绕过错误。权限计划应对应本次选择的配置和测试路径；生成文件本身不修改实际授权。

## 完成准备，再查询结果 {#prepare-windows-configuration}

普通用户使用该独立安装的 Widget／控制台：显示“待准备”时选择“开始准备”，核对权限计划，按页面与 Windows 提示完成授权。如果修改后仍显示旧状态，先检查控制台和 CLI 是否选择同一安装与配置，再处理页面给出的实际结果。

需要直接使用 CLI 的操作者，可在具备所需管理员权限的**同账号终端**中执行下列命令。它会应用权限，不是只读查询；执行前先核对上一节的 `prepare plan`。`0.11.84` 的帮助还注明，`prepare apply` 默认修复冲突的通用 AppContainer ACL；移除通用 Deny 会影响其他 AppContainer，不能把它理解为只修改一个 FinShield 进程。

如果实验结束后必须让整台机器恢复原状，请使用有可恢复快照的 Windows 测试环境。单独复制一份 YAML 不构成环境隔离；恢复 Candidate 和 Effective，或撤销一个安全域的准备，都不等于完整回滚机器状态。

```powershell
& $finshieldExe prepare apply --yaml-path $effectiveYaml --json
```

授权成功、失败或取消后，都要通过所选 Effective 的检查结果判断下一步；不要仅凭窗口关闭或退出码判断已准备：

```powershell
& $finshieldExe prepare check --yaml-path $effectiveYaml --json
```

| JSON `result` | 下一步 |
| --- | --- |
| `same` | 准备记录与这份配置匹配；可以继续启动和实际权限测试 |
| `unprepared` | 尚无匹配准备结果，返回控制台或明确的 `prepare apply` 流程 |
| `incomplete` | 准备未完整完成，查看 `differences` 与原始错误后处理 |
| `different` | 当前配置与准备记录不同，复核变更后重新准备 |

退出码 0 只表示查询成功。`same` 也不证明程序已在 AppContainer 中运行，更不证明每条权限都已生效。下一步按 [Windows CLI 接入](../development/integration-guide.md#最小-windows-cli-接入)在普通终端启动测试 PowerShell，分别核对工作区读写、只读目录拒写和拒绝目录拒读。

## 文件权限字段

Windows 的 Job/UI 与初始桌面使用受支持版本的 CLI 启动参数，不是本页 Candidate 的文件权限字段。各组取值、默认行为和底层 API 边界见 [Windows 系统与桌面防护](windows-security.md)。

以下路径相对于 Windows Candidate 的 `policy` 部分。默认范围见[插件默认防护](defaults.md)。

| 字段／取值 | 作用 | 使用时注意 |
| --- | --- | --- |
| `filesystem_coverage.root` | 文件访问的覆盖基线；公开插件快照为 `read_write` | 不表示“只有默认工作区可写” |
| `filesystem[].path` | 规则针对的文件或目录位置 | 按实际解析后的路径核对；备份位置、迁移位置和另一个磁盘不自动覆盖 |
| `access: deny` | 拒绝对目标的访问 | 用自有测试目标验证读取及相关操作被拒绝 |
| `access: read_only` | 允许读取，限制修改 | 内容仍可被读取；它本身不阻止将内容发给模型 |
| `access: read_write` | 允许相应读写操作 | 包括可能产生破坏的覆盖或删除；不是自动备份 |
| `access: host` | 对应兼容性条目沿用宿主行为 | 公开回收站条目采用此值；不是额外拒绝规则 |
| `inheritance: descendants` | 将目录规则的范围延伸到后代 | 需连同目标路径和其他具体规则检查 |
| `lifecycle` | 区分已存在的位置与准备时创建的位置 | 属于配置与准备契约，不是应用页面中的权限开关 |
| `id`、`source` | 标记规则及来源，便于识别 | 改名字不等于增加保护或授权 |

`security_domain_id` 标识一组原生安全资源；`integrations` 标记集成。它们不是用来打开网站过滤或让进程自动获得保护的开关。通过正式配置与授权入口操作，不直接改这些标识来绕过现有流程。

## 网络与 PII 字段

这组字段来自公开的 Windows PII 集成示例，位于 `policy.network`。**它们不是 DSH／OpenCode 插件默认配置，也不是已确认开放的插件页面设置。**

| 字段 | 作用 |
| --- | --- |
| `mode: host` | 沿用宿主网络；公开接入插件默认采用此模式 |
| `mode: proxy` | 在支持该模式的产品配置中使用 FinSAFE 代理路径；仍需验证实际请求经过该路径 |
| `tls_terminate: true` | 允许检查经过该路径的 HTTPS 内容；还需匹配产品、证书信任及支持的协议格式 |
| `endpoints` | 配置允许访问的目标；示例的 `["*.*"]` 是宽泛范围，不是严格白名单 |
| `llm_content.retention` | 控制示例所述的原文留存；不是拦截或脱敏开关 |
| `llm_content.max_body_bytes` | 请求体大小上限；示例为 `16777216`，即 16 MiB，不表示任意大小或格式都被检查 |
| `llm_content.plugins` | 内容检测器列表；目前只选择第一项，其余不会作为后备依次运行 |
| `detector: pii`、`categories` | 使用内置 PII 检测，选择支持的类别；公开示例列出 `global.email`、`cn.resident_id` |
| `detector: external`、`executable` | 使用单独交付的外部检测器 EXE；该程序作为受信任扩展在 AppContainer 外运行 |
| 所选条目的 `on_finding` | 命中后的处理：`warning` 允许发送，`block` 阻止发送，`approval_required` 等待审批 |
| 外部条目的 `allow_rewrite` | 允许应用插件返回的有效文本修改；不保证插件一定返回修改 |
| 外部条目的 `timeout_ms` | 限制外部检测器的启动／调用等待；公开示例为 `2000` 毫秒，不是模型请求的总超时 |

发送与脱敏的实际结果见[网络访问、外泄与 PII](network-pii.md)。启用原文留存时，也应按所用产品的留存机制管理这些记录的访问和保存；不能把“发给模型的文本已脱敏”理解成“所有本地原文都已删除”。

## 资源字段

资源限制用于约束受保护负载的运行时限、内存、进程数和 CPU 使用。各平台的实施情况不同，下表说明字段，下方记录已有平台测试。Agent 接入还需确保执行负载进入这些控制所作用的进程或任务。

| 字段 | 作用 |
| --- | --- |
| `resources.timeout_ms` | 运行时限；有限值以毫秒计 |
| `resources.memory_max` | 内存上限；接受的单位与执行效果按所选平台／版本确认 |
| `resources.pids_max` | 进程数上限 |
| `resources.cpu_max` | CPU 配额；其他平台不能直接套用 Linux 配额语义 |

### 平台证据

下列结果引用 2026-12-03 的公开 [macOS](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261) 和 [Linux](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7373101907) 报告，本页未重新测试。两者均使用 **v0.11.85** 归档中的 **0.11.48** 可执行文件。

| 平台／执行模式 | 已报告结果 | 范围与前提 |
| --- | --- | --- |
| Windows | 本节没有有限配额的执行测试 | 需核对已安装版本与执行模式；下文随包默认值仅是配置证据 |
| macOS 个人 CLI `run` | `timeout_ms: 1500` 结束了 `sleep 5`；80 MiB 分配超过了 `memory_max: 32M`，`pids_max: 2` 下仍能启动三个额外进程。演示健康接口将 CPU 报告为未强制执行，未声称测量了 CPU 配额 | macOS 26.6.1 arm64、Seatbelt；Linux cgroup 配额不适用 |
| Linux 个人 CLI `run` | 超时结束了 `sleep 5`；`memory_max: 32M` 下分配 80 MiB 的内部退出码为 137；`pids_max: 2` 阻止 fork；`cpu_max: 10000 100000` 降低了有界忙循环的计数 | 特权 Docker Desktop linuxkit、Ubuntu 24.04.5、Apple Silicon 上模拟 amd64、cgroup v2 可用；不代表所有 Linux 主机验收 |

资源测试可以使用有界的等待、内存分配、派生进程或 CPU 负载，无需 Agent 或模型账号。记录有效值、受控进程／任务范围、错误或终止结果，以及剩余子进程。这些观察不能确定所有进程树、会话或调度任务的清理契约。托管／SaaS 的租户并发和主机调度预算需要单独说明与证据。

### Windows 插件默认值

公开 DSH 和 OpenCode Candidate 快照的 `timeout_ms`、`memory_max`、`pids_max` 为 `max`，这些字段未设置有限配额。`cpu_max` 保留 `'100000 100000'`，字段存在不能证明 Windows CPU 限制生效。这些是接入默认值，不是 FinSAFE 的全局默认值。配置来源和核对日期见[插件默认防护](defaults.md)。

这些字段控制运行资源，不是模型 Token、外部 API 调用次数或金额预算的配置项。需要有限资源配额时，先核对上面的平台结果和本次执行模式，再用有界负载验证所设值。

## 保存之后怎样生效

在[脱敏示例接入](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md)中，配置依次经过以下阶段：

1. `candidate.yaml` 保存期望配置。仅改此文件，不证明运行中的请求处理已改变。
2. `config materialize` 命令生成 `effective.yaml`。
3. Inspector 刷新后，后续请求使用新内容设置；已在处理中的请求保留原设置。没有 Inspector 运行时，下次正常受保护启动加载配置。
4. 扩大网络范围或启用原先未开启的 TLS 检查时，完成产品要求的授权。示例脚本不替用户授权。

示例脚本会备份 Candidate 与 Effective，再应用完整网络配置。生成或刷新失败时按实际错误处理；它没有自动回滚，也不负责把接入插件迁移成另一种网络产品。不要用完整示例覆盖现有更窄的目标范围、其他权限或另一实例的配置。

完整流程与失败后的恢复说明见[脱敏示例接入](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md)；协议与文本边界见[PII 协议](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/docs/protocol.md)。
