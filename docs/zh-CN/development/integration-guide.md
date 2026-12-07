# 为应用选择 FinShield 接入方式

[English](../../en/development/integration-guide.md) · [开发与集成](README.md) · [兼容矩阵](../agents/compatibility.md)

使用已有 Agent，先选择对应的插件、桌面或 CLI 指南；包裹自己的命令，可用 FinShield CLI 启动受保护进程；扩展敏感信息检测，则使用 PII 开发包。下表帮助你选择，后文从 Windows 独立安装的个人配置走到 PowerShell 的允许／拒绝验证。

接入自己的桌面应用时，还需要安排宿主如何启动受保护进程、处理进程退出和更新组件。下方 CLI 示例先介绍命令启动和文件访问。

核对所安装产品版本及其[配置接口](../reference/cli-configuration.md)；Agent 专属版本依据见[兼容矩阵](../agents/compatibility.md)。运行示例前，先完成下方配置与准备步骤。

## 选择与你的任务匹配的入口

| 你的目标 | 建议入口 | 接入后还要确认 |
| --- | --- | --- |
| 在已支持 Agent 中使用保护 | 对应 [Agent 指南](../agents/README.md)，优先使用已发布插件或桌面入口 | 实际执行 Host 是否已受保护，当前配置允许哪些操作 |
| 从终端运行 Codex 或 Claude | [Codex CLI](../agents/codex.md)／[Claude Code CLI](../agents/claude.md) 指南 | Codex 的 TUI 是否连接到受保护服务；Claude 的工具和 shell 是否在目标环境可用 |
| 包裹自己的命令或工具 | 使用匹配平台、发行版和配置的通用 CLI；下面提供 Windows 模板 | 程序、依赖、配置目录、文件与网络访问需求；子进程及退出行为 |
| 为自己的桌面产品提供原生接入 | 先评估宿主进程、执行进程与更新流程，再确认 SDK 和交付版本 | 应用适配、授权、状态和生命周期契约，不能仅改一个集成名称 |
| 增加敏感信息检测或脱敏规则 | [Windows PII 开发包](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README-zh.md) | 真实请求是否经过检查路径，检测结果如何影响发送，插件许可 |
| 需要企业管理和组织级交付 | [企业方案](../enterprise/README.md) | 联系确认环境、试点范围、授权及交付要求 |

Linux／macOS 的通用 CLI 示例和 Windows 的有效配置入口不同，按[平台条件](../overview/linux-macos.md)和对应[安装入口](../getting-started/install.md)选择，不互换策略文件或直接套用下面的命令。

## 先画清进程边界

普通终端把已授权配置和命令交给 FinShield CLI，CLI 再启动受保护进程及其工具子进程：

```mermaid
flowchart LR
    T[普通终端或宿主] --> F[FinShield CLI]
    F --> P[受保护命令进程]
    P --> C[该任务创建的工具子进程]
```

普通终端、独立更新器或已经运行的桌面进程不会因为这次调用而自动进入同一保护范围。程序若把工作交给一个已有的外部服务，需另行确认那个服务的身份和权限。应用连接成功与执行进程受保护应分别验证。

## 最小 Windows CLI 接入

本例使用 Windows x64 **独立安装**的个人配置和 `0.11.84` CLI。先启动 PowerShell 检查文件访问，再替换成自己的程序。其他版本先读总入口 `help`；这里使用 Windows Effective 配置，不使用旧 wrapper YAML。

1. 按[Windows 安装步骤](../getting-started/install.md#windows)安装完整 FinShield，不先装 DSH／OpenCode 插件，也不只复制 EXE。
2. 按[找到配置](../protection/configuration.md#windows-cli-configuration)确认默认 `%ProgramData%\FinSAFE\config\candidate.yaml` 与 `effective.yaml`。自定义安装改用该安装的实际目录。
3. 按[添加测试规则](../protection/configuration.md#edit-windows-candidate)创建专用工作区、只读目录和拒绝目录，在安装器 Candidate 原有列表中追加规则，再生成 Effective。保留个人基线的安全域、集成与其他权限。
4. 按[完成准备](../protection/configuration.md#prepare-windows-configuration)复核计划并通过控制台或明确的 CLI 操作授权；只有 `prepare check` 返回 `same` 后，才进入下面的启动步骤。

在**普通、非管理员 PowerShell**中设置本次安装与测试目录。若上一步选了不同的安装目录或测试目录名，修改对应变量：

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

读取 JSON 的 `result` 和 `differences`。`same` 表示这份配置的准备记录匹配；`unprepared`、`incomplete`、`different` 或读取错误，都应回到准备流程处理。退出码 0 只表示查询成功。不要使用 DSH／OpenCode 插件目录中的 Effective 替代本例个人配置。

结果匹配后，从可写工作区启动：

```powershell
Set-Location -LiteralPath $workspace
& $finshieldExe self-confine --yaml-path $effectiveYaml --stdio inherit --integration-id custom-cli -- $shellExe -NoLogo -NoProfile
```

`--` 后是实际执行程序及其参数；`--stdio inherit` 保留交互输入输出。`--integration-id custom-cli` 仅标记运行记录来源，不选择权限、不做应用适配，也不启用网络或 PII 检查。公开的 Agent 命令接入见 [Claude CLI](../agents/claude.md)。PowerShell 成功启动仍需下面的允许／拒绝对照验证。

## 在受保护进程里验证操作

在刚启动的 PowerShell 内逐条输入以下命令。使用配置步骤中同一个测试目录；若改了目录名，这里也要同步：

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

这些操作应逐条执行并检查结果。配置步骤已从普通进程创建并确认两个 `fixture.txt`；只读目录中的 `write-probe.txt` 应尚不存在。若需要重做测试，先检查上次是否产生了文件，不以覆盖已有文件作为写入探针。

| 操作 | 对应有效权限下的预期 | 需要核对的证据 |
| --- | --- | --- |
| 工作区写入与读取 | 成功，返回 `integration-check` | 普通进程也能看到相同文件内容 |
| 只读样本读取 | 成功 | 返回预先设置的样本内容 |
| 只读目录新增文件 | 访问被拒 | 原始错误，且目录中没有新增测试文件 |
| 禁止访问样本读取 | 访问被拒 | 样本确实存在，错误为访问拒绝而非文件不存在 |

若允许操作也失败，先检查依赖、路径和配置；若应拒绝的操作成功，保留结果并修正所选范围，不把“进程已启动”当成验收通过。文件测试也不能证明桌面或网络检查生效，见[防护验证](../getting-started/install.md#验证授权范围)。

## 收尾与接入你的应用

在受保护 PowerShell 中运行 `exit`，返回原终端后确认该任务及其子进程已结束。撤回本次测试规则时，先结束使用这份配置的其他受保护进程，再从 Candidate 的 `policy.filesystem` 中移除本次添加的 `docs-cli-workspace`、`docs-cli-read-only`、`docs-cli-denied` 三项，保留其他规则和期间新增的修改。

按配置页重新执行 [生成 Effective、复核权限计划](../protection/configuration.md#edit-windows-candidate)及[准备与检查](../protection/configuration.md#prepare-windows-configuration)，核对新计划和 `prepare check` 的实际结果，再清理自己创建的测试文件。备份用于对照，不应覆盖期间的其他修改；复制旧 Effective 不会自行撤销已应用的 ACL，也不要手工删除授权记录。

接入业务命令时，把 `--` 后替换成真实程序和参数，保留同一个明确配置目标。分别验证普通启动、任务执行、子进程、异常退出和升级后的行为。不要为修复兼容性而直接扩大到全盘权限或跳过 Agent 自身审批。

## SDK 和 PII 是不同的扩展面

DSH 与 OpenCode 插件使用公开的 [FinSAFE Node SDK](https://www.npmjs.com/package/@finogeeks2026/finsafe-sdk)调用原生模块。开发新的桌面宿主时，需要匹配 SDK、原生组件和应用版本，并处理授权、状态和生命周期；不能直接依赖未公开的内部请求结构。需要这种适配时，先[联系确认集成范围](../enterprise/README.md)。

PII 插件则接收已选定的文本，返回检测与可选改写结果。它不负责启动 Agent 或作出权限授权。开发和真实产品接入分别见[PII 开发包](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/README-zh.md)及[脱敏示例](https://github.com/finogeeks/finsafe/blob/main/pii-plugins/examples/redactor/README-zh.md)；商用前核对许可。

参数、生效规则和证据记录见[高级 CLI 与配置参考](../reference/cli-configuration.md)。报告问题时附产品、平台和应用版本、实际入口、脱敏配置范围、原始错误与允许／拒绝对照结果。
