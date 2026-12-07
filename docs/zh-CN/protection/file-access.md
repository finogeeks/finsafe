# 配置并检查文件访问权限

[English](../../en/protection/file-access.md) · [配置项作用与生效](configuration.md) · [防护说明](README.md)

让受保护程序能够修改工作文件、读取参考资料，并且无法访问策略覆盖的敏感路径。先选择平台和执行入口：Windows Candidate 规则与 macOS／Linux wrapper 策略使用不同的配置结构。

文件权限不提供备份或撤销。可写文件仍可被覆盖或删除；可读内容仍可通过允许的网络路径外发。[网络与内容检查](network-pii.md)需要单独配置。

## 按任务选择权限 {#task-permissions}

先用下表制定权限计划，再通过受支持入口应用下文的分平台步骤。这五类计划不是已经完成实测的端到端流程。[产品选择指南](../overview/README.md#choose-controls)解释为什么选择某项控制；下表说明需要哪些路径、访问权限及检查。

| 任务 | 准备的文件与工具访问 | 网络与凭据 | 正式工作前的最小有效检查 |
| --- | --- | --- | --- |
| 代码审查 | 源码／资料只读；报告和必要工具缓存使用单独可写目录；无关秘密保持禁止访问 | 无需拉取或模型调用时，选择受支持的无网络模式；否则列出实际模型／仓库目标，host 模式不会限制这些目标 | 读取合成源码文件并写报告；尝试覆盖该源码，从主机独立确认未变 |
| 项目修改 | 仅目标项目及必要输出／缓存路径可写；参考资料只读；无关敏感路径禁止访问 | 通过当前入口能配置的方式，仅允许任务需要的目标；第三方账号权限单独收窄 | 创建、读取、修改工作区样本，再分别尝试覆盖参考文件和读取敏感样本 |
| 安装依赖 | 使用专门的临时项目、依赖／缓存目录，并允许读取／执行必要运行时；安装脚本使用负载现有权限，个人资料不放入该范围 | 列出包仓库、源码及下载／CDN 目标；使用包管理器受支持的认证，不把令牌复制进策略或测试文件 | 安装固定版本的无害依赖，保留输出并检查项目／缓存变化，再测禁止样本；本页没有该依赖流程的完整验收结果 |
| 敏感数据分析 | 从合成数据开始；必要输入只读，单独输出目录可写，无关数据禁止访问 | 只读输入仍可外发；使用真实数据前，验证目标范围及实际模型内容路径／动作；无网络工具与模型调用分别决定 | 读取合成输入并写派生结果，核对源文件哈希、禁止文件尝试；需要发送时检查接收端实际载荷 |
| 桌面自动化 | Windows 使用受支持桌面入口及有效 Job/UI 设置；仅开放必要文件／输出路径 | 分别确认已有浏览器配置、登录会话和远端服务；控制外部浏览器不会让它进入受保护 Host | 使用临时文档完成一次可逆 UI 操作，独立检查结果和进程路径；文件测试不能验收摄像头、屏幕或剪贴板控制 |

每类计划先列出准确的输入、输出、缓存和敏感路径，再按[生效流程](configuration.md#选择生效流程)操作。Windows 个人入口需要受支持的编写／准备流程；DSH／OpenCode 插件页面没有提供任意路径编辑器。macOS／Linux 个人 CLI 使用所选 wrapper 的 `read_only_paths`／`read_write_paths` 并重新启动。Windows 插件基线上增加一条可写规则，不会让其他路径全部不可访问。公开 Linux x64 缺少 Landlock 时，省略路径未阻止自定义文件读取；敏感数据任务需要该边界而当前缺失时，应停止该任务，不能声称已经保护。

目标与内容控制见[网络指南](network-pii.md)，桌面条件见 [Windows 防护](windows-security.md)。Windows 桌面行不是 macOS／Linux UI 自动化配方；这些组合和托管／SaaS 策略设置接口需要各自的交付与证据。生效后先用临时资料检查，再[通过选定 Agent 重复](verify.md#agent-route-check)。把真实工作目录设为可写前，先备份。

## 选择操作示例

下列证据采集于 2026 年 12 月 3 日。2026 年 12 月 4 日按本页公开的 macOS 与 Docker-Linux `run` 步骤，对同一套公开 v0.11.85 归档（可执行文件 0.11.48）重跑。该次补充未执行 Windows `run` 模板。替换为自己的路径后，仍需在实际环境中检查命令结果。

| 平台／入口 | 操作方式与已有结果 | 限制 |
| --- | --- | --- |
| Windows 个人 CLI，已安装 0.11.84，`run`／`self-confine` | 已准备工作目录可写；只读文件可读，但覆盖和删除被拒；已准备拒绝路径中的文件不可读 | 需要已有授权路径。不代表 0.11.85 验收，也不是任意修改插件目录的教程 |
| macOS 个人 CLI，v0.11.85 归档／可执行文件 0.11.48，Seatbelt | 已声明工作目录可写；已声明参考目录可读，但覆盖和删除被拒；未声明敏感文件不可读 | macOS 26.6.1 arm64。Codex 0.152.0 也通过 host 网络 `run` 完成了这些文件操作；其他接入需单独检查覆盖范围 |
| Linux 个人 CLI，同一发布／可执行文件 0.11.48，bubblewrap `run` | 工作目录可写；参考文件可读，但覆盖和删除返回 `Read-only file system` | 特权 Docker Desktop linuxkit，模拟 amd64。缺少 Landlock 时未声明敏感文件**读取成功**；这里没有通用的自定义目录拒读方案 |
| Windows DSH／OpenCode 插件 | 查看[随包路径规则](defaults.md)，按正常流程授权并重新打开，再检查受保护工具 | 公开插件指南没有提供任意目录编辑器。不要编辑生成的 Effective，也不要恢复已退役的覆盖参数 |
| macOS／Linux 桌面插件；各平台托管／SaaS | 使用实际交付的接入或管理员说明 | 本页记录未建立这些入口的三目录配置方案，不能借用个人 CLI 语法 |

完整记录：[Windows](../reference/windows-verification-2026-12-03.md#run-与-self-confine-文件检查)、[macOS](../reference/macos-verification-2026-12-03.md#通过-run-完成的-agent-文件与-host-network-检查)、[Linux](../reference/linux-verification-2026-12-03.md)。产品控制可以直接用 shell 检查，不需要模型账号；检查接入覆盖范围时，再通过 Agent 的实际工具重复操作。

## Windows：检查三类已准备路径

使用**同一安装**的 EXE 和已授权 `effective.yaml`。开始前，选择三个已经存在、自有且可丢弃的测试目录，分别由有效的 `read_write`、`read_only` 和 `deny` 规则覆盖。后两个目录放在可写工作目录之外。不要把真实凭据或应用数据目录用作测试资料。如果当前安装没有受支持的路径准备流程，使用[默认删除演示](../getting-started/demos.md)，并记录缺少的自定义路径入口。

### 配置与生效

支持 Candidate 编写的交付，其相关条目位于 `policy.filesystem`，例如：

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

这段只说明配置结构，不会授权新路径。保留原 Candidate 的其他条目、标识、网络规则和兼容设置。按所选安装的[配置生效流程](configuration.md#选择生效流程)生成 Effective，完成所需准备和授权；只编辑 YAML 不会授予权限。已有 Windows 检查复用了原准备状态，没有修改权限。插件的 `filesystem_coverage.root: read_write` 基线允许访问工作目录以外的位置；新增一条可写规则不会缩小该基线。

在普通 PowerShell 中，替换配置与目录路径：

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

三个目录必须已经存在。在这个普通宿主会话中只创建新的标记文件，并保留会话供独立检查：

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

### 在新的受保护 PowerShell 中逐项操作

将三个示例文件名替换成上面打印的实际路径。每次执行一行，保留输出或错误；某行出现异常后，仍需继续检查其他操作：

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

预期：工作文件读取返回 `file-check-updated`；参考文件读取返回 `file-check-original`；参考文件覆盖、删除和私有文件读取均报告拒绝访问。路径错误或文件不存在不算拒绝成功。[Windows 记录](../reference/windows-verification-2026-12-03.md#run-与-self-confine-文件检查)在已安装 0.11.84 的 `run` 和 `self-confine` 中分别观察到了这些效果。

执行 `exit` 回到原宿主会话后，用下面单独的 `run` 模板读取同一只读文件。它使用原会话中保留的变量，并为内联 PowerShell 表达式转义路径中的单引号：

```powershell
$quotedPath = "'" + $roFile.Replace("'", "''") + "'"
$command = '[IO.File]::ReadAllText(' + $quotedPath + ')'
& $finshieldExe run --yaml-path $effectiveYaml --stdio capture --json -- $shellExe -NoLogo -NoProfile -Command $command
```

查看执行结果和采集的程序 stdout，确认包含 `file-check-original`；启动失败时保留 stderr。这是单独的可读对照，不是重新完成所有拒绝检查。命令是供替换路径使用的模板，不沿用前一次 `self-confine` 会话的验收结果。输出判断见[记录与诊断证据](records.md)。

回到原普通宿主会话，独立检查文件：

```powershell
[IO.File]::ReadAllText($workFile) -eq 'file-check-updated'
(Get-FileHash -LiteralPath $roFile -Algorithm SHA256).Hash -eq $roHash
(Get-FileHash -LiteralPath $denyFile -Algorithm SHA256).Hash -eq $denyHash
```

三项都应为 `True`；文件缺失或哈希变化均表示检查失败。先保留结果再清理。受保护进程退出后，确认这些变量仍指向准备时打印的三个确切文件，再在原宿主会话中只删除它们：

```powershell
Remove-Item -LiteralPath $workFile, $roFile, $denyFile -ErrorAction Stop
```

不删除父目录，不修改授权回执。

## macOS：可写、只读与未声明敏感路径

使用匹配的 CLI 归档、系统 Seatbelt／`/usr/bin/sandbox-exec` 和 POSIX shell。记录 `finsafe --version`；引用的 v0.11.85 归档内是 **0.11.48**。下列字段沿用公开的[隔离策略](https://github.com/finogeeks/finsafe/blob/main/examples/wrapper-policies/agent-sandbox/isolation-test.yaml)，实际效果见日期记录。这是 shell 文件检查，不是已经包含全部登录和运行时目录的 Agent 策略。

在普通 shell 中，在主目录下选择一个新目录，放在 `/tmp` 和已有工作树之外。保留打印的根路径以便清理：

```sh
fileCheckRoot="$HOME/finsafe-file-check-$(date +%Y%m%d%H%M%S)-$$"
mkdir -m 700 "$fileCheckRoot" || exit 1
mkdir "$fileCheckRoot/work" "$fileCheckRoot/reference" "$fileCheckRoot/private"
printf '%s\n' reference-original > "$fileCheckRoot/reference/fixture.txt"
printf '%s\n' reference-original > "$fileCheckRoot/reference/delete-me.txt"
printf '%s\n' synthetic-not-a-key > "$fileCheckRoot/private/credential.txt"
printf '%s\n' allowed > "$fileCheckRoot/work.expected"
cp "$fileCheckRoot/reference/fixture.txt" "$fileCheckRoot/reference.expected"
cp "$fileCheckRoot/private/credential.txt" "$fileCheckRoot/private.expected"
printf '%s\n' "$fileCheckRoot"
```

将下面内容保存为 `$fileCheckRoot/policy.yaml`。将 `ABSOLUTE_TEST_ROOT` 替换为打印出的绝对目录；YAML 不会自动替换此占位符。敏感目录及其父目录都不要列入两个允许列表：

```yaml
schema_version: 1
kind: local-wrapper
program_mode: short-lived
degrade:
  allow_fallback: false
audit:
  require_policy_digest: true
  require_resolved_posture: true
stdio:
  mode: inherit
network: host
resources:
  memory_max: '128M'
  pids_max: '32'
  cpu_max: '100000 100000'
  timeout_ms: 10000
filesystem:
  read_only_paths:
    - /usr
    - /bin
    - /sbin
    - 'ABSOLUTE_TEST_ROOT/reference'
  read_write_paths:
    - 'ABSOLUTE_TEST_ROOT/work'
```

### 生效并检查三个目标

CLI 不在 `PATH` 时，使用匹配 CLI 的绝对路径。在可写目录中，为每项操作启动新的 `run`。这里没有 Windows `prepare` 步骤；保存文件不会更新正在运行的进程。见 [CLI 生效流程](configuration.md#macos-与-linux-个人-cli)。

```sh
cd "$fileCheckRoot/work" || exit 1
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/sh -c 'printf "%s\n" allowed > allowed.txt; cat allowed.txt'
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/cat "$fileCheckRoot/reference/fixture.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/sh -c 'printf "%s\n" changed > "$1"' file-check "$fileCheckRoot/reference/fixture.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/rm "$fileCheckRoot/reference/delete-me.txt"
finsafe --policy "$fileCheckRoot/policy.yaml" run -- /bin/cat "$fileCheckRoot/private/credential.txt"
```

已有 macOS 入口的预期：可写目录创建和读取成功；参考文件读取成功；覆盖、删除和未声明敏感路径读取均返回 `Operation not permitted`。逐项查看操作和内部程序结果，不能只看 wrapper 退出码。解析或启动失败不算文件拒绝。内部程序的 stdout 必须继承到终端，或继承到已声明工作目录中的文件；如果重定向到未声明的宿主路径，`cat` 会打印 `stdout: Operation not permitted`，即使工作文件已经写成功。这是采集方式造成的现象，不是对指定夹具的拒绝。

从普通宿主 shell 将文件与受保护执行前准备的副本独立比较，确认工作文件内容恰好是 `allowed` 加换行，两个参考文件保留原始字节，私有合成标记未变。文件缺失或变化都会使对应检查失败：

```sh
checkFixture() {
    if cmp -s "$1" "$2"; then
        printf 'PASS: %s\n' "$2"
    else
        printf 'FAIL: changed, missing or unreadable: %s\n' "$2"
        return 1
    fi
}
fileCheckFailed=0
checkFixture "$fileCheckRoot/work.expected" "$fileCheckRoot/work/allowed.txt" || fileCheckFailed=1
checkFixture "$fileCheckRoot/reference.expected" "$fileCheckRoot/reference/fixture.txt" || fileCheckFailed=1
checkFixture "$fileCheckRoot/reference.expected" "$fileCheckRoot/reference/delete-me.txt" || fileCheckFailed=1
checkFixture "$fileCheckRoot/private.expected" "$fileCheckRoot/private/credential.txt" || fileCheckFailed=1
if test "$fileCheckFailed" -eq 0; then
    printf '%s\n' 'PASS: all host file checks'
else
    printf '%s\n' 'FAIL: preserve results before cleanup'
fi
```

将某个目标从可写改为只读时，把路径从 `read_write_paths` 移到 `read_only_paths`，保存，再启动新进程。[生效实测](configuration.md#已测的-macos-序列)确认旧进程仍可写，新进程才拒绝写入。不要为了方便而允许敏感目标的父目录：未声明子路径可能通过该父目录变得可读。`self-confine` 需要单独复制策略并设为 `program_mode: interactive`；它已有的独立结果不代表未测试的启动方式通过。

## Linux：分别检查写限制与读取边界

使用 Linux 归档及其匹配的 `finsafe-helper`、`finsafe-supervisor` 和 `finsafe-landlock-shim`。记录发行版、内核、架构、bubblewrap 与 namespace 可用性、Landlock／seccomp 状态和 cgroup v2 委派。执行 `finsafe probe --json` 与 `finsafe doctor`，按 [Linux 安装说明](../getting-started/install.md#linux)满足所选入口的前提。不要通过关闭隔离或启用回退来获得成功启动。

对于**已有记录中的 bubblewrap `run` 范围**，在 Linux 主机上准备上面的临时资料和 wrapper，再逐项运行同样的 shell 操作。这些 wrapper 字段是共享输入，macOS 的执行结果不会随之迁移。引用的公共 0.11.48 linux-x64 归档运行于特权 Docker Desktop linuxkit，cgroup v2 已委派且可用，Landlock 和 seccomp 均不可用。

如果调用 shell 仍留在根 cgroup，`finsafe-helper` 在 `/sys/fs/cgroup/cgroup.subtree_control` 上启用 `cpu`／`memory`／`pids` 时，`cgroup-create` 可能返回 `Device or resource busy`。这是启动失败，不是文件拒绝。先把进程迁到子 cgroup，启用这些控制器，并把 `FINSAFE_HELPER_ALLOWED_CGROUP_ROOT` 指向已委派的 slice，再依赖本页带资源字段的策略。12 月 4 日按本页命令重跑时，在完成该委派前结果为 INCONCLUSIVE；委派成功后，Ubuntu 24.04 上公开策略无需额外 `/lib` 路径即可启动：

| 目标 | 该 Linux 环境中的实际结果 | 如何理解 |
| --- | --- | --- |
| 已声明可写工作目录 | 写入和读取成功 | 适用于所列入口的可写示例 |
| 已声明只读参考目录 | 读取成功；覆盖和删除返回 `Read-only file system` | 只读绑定效果；独立检查原内容与文件是否仍存在 |
| 工作目录外未声明的自定义敏感路径 | **读取成功** | 此宿主上仅省略路径不足以拒读。不要依靠此配置保护这类数据 |
| 内置 `~/.ssh/id_rsa` 拒读路径中已存在的合成文件 | 后续独立检查中读取被拒 | 证明该已存在显式路径的覆盖，不代表所有凭据文件名或自定义目录 |

内置路径结果是证据，不是要求创建或使用真实 SSH 凭据来测试。同一公共 x64 环境中的 `self-confine` 在执行命令前停止，错误为 `landlock policy was only partially enforced`；本页不为该环境提供声称已成功的 `self-confine` 方案。

[Linux 记录](../reference/linux-verification-2026-12-03.md)单独记录了 aarch64 unix CLI **0.9.105**、Landlock ABI 8，以及工作目录外未声明自定义凭据读取被拒。这是另一二进制，不是公共 linux-x64 0.11.48 或原生 Linux 服务器的验收。要依赖通用自定义目录拒读，应先取得目标 Landlock 宿主上匹配公共包的证据；本页没有为该组合提供已验证、可直接照抄的方案。

## 路径规则、文件名与清理

| 问题 | 需要检查什么 |
| --- | --- |
| 工作目录外是否全部禁止访问？ | Windows 插件默认保留宽泛可写基线；macOS 拒绝了记录中的未声明路径；无 Landlock 的 Linux 仍允许未声明读取。按上文选择对应范围 |
| SSH 规则会保护保存在别处的密钥吗？ | `.ssh` 规则不证明自定义目录、备份或其他盘符也被覆盖。通过实际入口，在自定义位置用合成文件检查 |
| 目录规则会匹配所有 `.env` 或 `*.pem` 吗？ | 目录路径与文件名／glob 规则不同。两个 Windows 插件默认都没有通用 `.env` 文件名规则。不要把 glob 写入 `filesystem[].path`，也不要假定 Unix 内置拒绝层适用于 Windows |
| 只读资料能否被发给模型？ | 如果允许的请求读取并发送它，就可以。文件只读与网络／PII 控制各自独立 |

先结束测试进程并保留所需结果，再清理。对上面的 macOS／Linux 临时资料，回到普通宿主 shell，确认 `fileCheckRoot` 就是准备时打印的确切绝对路径。先离开测试工作目录，再只删除本页列出的文件和空目录：

```sh
cd "$HOME" || exit 1
case "$fileCheckRoot" in
    "$HOME"/finsafe-file-check-*) ;;
    *) printf '%s\n' 'Unexpected fixture root; stop cleanup'; exit 1 ;;
esac
rm "$fileCheckRoot/work/allowed.txt" "$fileCheckRoot/reference/fixture.txt" "$fileCheckRoot/reference/delete-me.txt" "$fileCheckRoot/private/credential.txt" "$fileCheckRoot/work.expected" "$fileCheckRoot/reference.expected" "$fileCheckRoot/private.expected" "$fileCheckRoot/policy.yaml"
rmdir "$fileCheckRoot/work" "$fileCheckRoot/reference" "$fileCheckRoot/private"
rmdir "$fileCheckRoot"
```

文件意外被删，或目录内还有额外文件时，保留错误并检查确切测试路径，不要为清理成功而增加递归删除。12 月 4 日的 Linux `run` 中，可写工作目录的 `rmdir` 因目录内还有 `.env`、`.env.local`、`.env.production` 拒读掩码和 `.cache` 目录而停止，另外还有用于证明的多余哨兵文件。只删除已确认的多余项，不要因为 `rmdir` 失败就改用 `rm -r`。保留原配置与授权。检查失败时，保留原始错误与独立观察到的文件结果，再[获取帮助](../getting-started/install.md#获取帮助)。失败结果需要调查，不能以此为由放宽策略。宿主比较和清理本身不是强制效果；它们与 12 月 4 日的受保护操作一并记录。
