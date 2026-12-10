# 查找记录并收集诊断证据

[English](../../en/protection/records.md) · [防护说明](README.md) · [验证证据](../reference/verification.md)

先保留程序的原始结果，再查找该执行入口实际提供的记录。记录包含已启用来源报告的事件，不是每项 Agent 操作的完整历史。空列表不证明操作没有发生。

把原始错误、版本与对应操作放在一起。模型拒绝执行、操作系统访问错误、已分类的策略拒绝，以及日志读取失败，是不同的观测。

## 按入口选择证据路径

本清单依据 2026 年 12 月 3 日的 [Windows](../reference/windows-verification-2026-12-03.md)、[macOS](../reference/macos-verification-2026-12-03.md) 和 [Linux](../reference/linux-verification-2026-12-03.md) 记录。Windows CLI 选项还对照了已安装 **0.11.84** 的帮助。公共 **v0.11.85** macOS／Linux 归档内的可执行文件是 **0.11.48**。本次文档核对没有新增已安装历史页面或跨平台产品测试。

| 平台与入口 | 从哪里开始 | 范围与限制 |
| --- | --- | --- |
| Windows 个人 CLI | 保存所选 `run --json` 输出和 stderr，保留该安装打印的诊断日志位置，再核对实际文件或进程结果 | 已安装 0.11.84 产生了 `windows_appcontainer` 执行 envelope。帮助将默认文件拒绝日志描述为尽力采集，不覆盖每个 API、子进程或操作 |
| Windows 桌面／DSH／OpenCode | 打开该接入的正常状态页，保留其反馈或诊断详情。DSH [反馈链接](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/README-zh.md#文档与支持)可预填插件、版本、状态字段 | 受保护状态不是操作记录。本次核对未建立有版本依据的 **Protection history（防护历史）** 菜单、时间／应用筛选或事件详情流程，因此不提供猜测的 UI 路径 |
| Windows 已配置 Inspector 路径 | 使用所选安装支持的请求／记录界面，并在自有接收端独立核对合成请求 | 需要满足 [Inspector 与留存条件](../architecture/inspector.md)。host 网络插件默认值不证明会话内容采集 |
| macOS 个人 CLI | 保存 wrapper `run --json` 的 stdout 和 stderr，对采集的 envelope 使用 `explain` | 0.11.48 Seatbelt 记录包含 backend／digest、超时和内部错误。audit／explain 漏掉了一次实际文件拒绝。现有记录未建立与 Windows 等价的历史 UI |
| Linux 个人 CLI | 保存 wrapper `run --json` 的 stdout 和 stderr，以及相关 `probe --json`／`doctor` 结果 | 公共 0.11.48 linux-x64 在 Docker linuxkit 上实测，记录了 bubblewrap backend／digest，但 `explain` 未分类出拒绝。不代表原生 Linux 或完整 Agent 验收 |
| macOS／Linux 桌面或插件 | 只使用实际交付接入说明的证据界面 | 通用 CLI 采集不证明有等价桌面日志页、会话历史，或覆盖独立浏览器／MCP 服务 |
| 各平台托管／SaaS | 向部署管理员确认已交付的执行、审计／导出、留存界面及所需权限 | 个人版路径和本地 CLI 文件不证明有租户级审计权限或服务导出接口。按[企业交付范围](../enterprise/README.md)确认 |

不要照搬另一安装的日志目录，也不要假定插件、独立 CLI 和共享 Inspector 使用同一配置或身份。所选进程打印的日志路径，比名称相似但属于其他实例的目录更有用。

## 采集一项合成操作

使用[文件访问检查](file-access.md)中的自有临时资料。先在宿主确认测试文件存在，且包含预期合成标记。除了拒绝操作，还要运行一项允许操作作为对照。记录实际时间与时区、目标路径、所选策略和入口。不要通过读取真实凭据或修改全局权限制造拒绝。

在测试边界以外新建采集目录，其中的文件可能含本机路径和程序输出，分享前需检查。下面模板采集原有 `run --json` 接口，整理自日期记录中的操作，不是对替换路径或版本的新验收。

### Windows 个人 CLI

选择同一安装的 EXE 与已准备 Effective，使用已有拒绝规则覆盖的合成测试文件。没有受支持测试路径时，保留启动诊断，按[文件访问指南](file-access.md)确定缺少的前提。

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

阅读两个文件。`type` 执行前的启动或授权错误，不算成功拒绝了文件读取。[Windows 记录](../reference/windows-verification-2026-12-03.md)在已安装 0.11.84 上观察到拒读且合成文件不变；它没有建立完整操作审计或最新 Windows 0.11.85 验收。

这里采集的是 `run`。不要假定 `self-confine --json` 产生相同 envelope：另一次已安装 0.11.84 检查回放了 broker 文本，而不是预期 JSON。按原样保留输出和 stderr，不能把 JSON 解析失败当作策略拒绝。

已安装帮助将文件拒绝日志描述为尽力采集，并提供 `--no-audit` 将其关闭。不要为排查缺失事件而关闭采集。[Windows 防护限制](windows-security.md)解释了为什么 Job/UI、注册表及所有底层 API 拒绝不保证出现。诊断日志访问权限和来源可用性也影响实际采集。

### macOS 与 Linux 个人 CLI

将 `policy` 和 `fixture` 设为所选发布已经检查过的 wrapper 与合成目标。每次使用新采集目录。macOS 记录中的 Seatbelt 策略拒绝了未声明敏感文件；公共 Linux x64 Docker 宿主缺少 Landlock，未声明自定义路径仍可读。检查后者的强制边界时，使用已知生效的测试，例如尝试写入只读目标，不能把读取成功写成拒绝。

```sh
cd '/absolute/path/to/permitted-workspace' || exit 1
policy='/absolute/path/to/checked-wrapper.yaml'
fixture='/absolute/path/to/owned/fixture.txt'
captureDir="$HOME/finsafe-records-$(date +%Y%m%d%H%M%S)-$$"
mkdir -m 700 "$captureDir" || exit 1
finsafe --version
finsafe --policy "$policy" run --json -- /bin/cat "$fixture" > "$captureDir/run.json" 2> "$captureDir/run.stderr.txt"
runExit=$?
printf 'wrapper_exit=%s\n' "$runExit"
cat "$captureDir/run.stderr.txt"
finsafe explain "$captureDir/run.json" > "$captureDir/explain.txt" 2> "$captureDir/explain.stderr.txt"
cat "$captureDir/explain.txt" "$captureDir/explain.stderr.txt"
```

从策略允许的工作目录启动。采集文件由普通宿主 shell 通过重定向写入，不需要给受保护程序授予采集目录权限。保留完整 stdout 和 stderr。stdout 不是有效 JSON 时，保留原始采集文件并排查启动或输出格式；不要仅为让解析器接受文件而丢弃前面的行。

采集 Linux 合成拒绝时，先按[文件访问流程](file-access.md)选择已验证的、自有只读测试文件，再单独采集覆盖尝试。在宿主预先记录其原始内容或哈希：

```sh
finsafe --policy "$policy" run --json -- /bin/sh -c 'printf "%s\n" record-check > "$1"' record-check "$fixture" > "$captureDir/write.json" 2> "$captureDir/write.stderr.txt"
finsafe explain "$captureDir/write.json"
cat "$captureDir/write.stderr.txt"
```

引用的公共 Linux 0.11.48 Docker 记录观察到只读覆盖返回 `Read-only file system`，原始字节不变。同时查看 `write.json` 中内部程序的 stdout／stderr，wrapper 可能将程序错误保存在那里。从普通宿主确认测试文件仍存在，内容或哈希未变。该宿主上未声明自定义文件读取成功属于另一项结果，不是这项拒绝测试。

macOS 0.11.48 记录中，实际操作返回 `Operation not permitted`，audit 却报告 `No Seatbelt deny events detected in the kernel log`。macOS 与 Linux 记录都出现过：

```text
No classified sandbox denials found in the attestation
```

这段文字说明分类器没有找到已分类拒绝，不会推翻操作系统错误，也不证明操作被允许。同样，`explain` 无法读取文件属于诊断失败，不是对受保护操作的判定。将工具错误和独立文件结果一起保留。

只按匹配平台与版本的说明使用 `--audit`。它的语义不同：已安装 Windows 帮助描述尝试采集文件拒绝，macOS 使用诊断采集，Linux 帮助则描述宽松 seccomp 审计。它不是通用的“增加日志且强制行为不变”开关，不要随意加入强制效果验收。

## 理解记录及其缺口

JSON 的具体嵌套随入口和发布变化。保留完整 envelope，不要假定所有入口都使用同一字段路径。

| 字段或观测 | 可以帮助回答什么 | 限制 |
| --- | --- | --- |
| 时间、接入标记、目标 | 是否能关联到这次合成操作？ | 标记相同或时间相近，本身不证明进程归属 |
| Backend、策略 digest、fallback／degraded 状态 | 本次启动报告了什么执行边界？ | 文件存在或已保存 YAML 的哈希，不说明旧进程正在使用的策略 |
| Wrapper 与内部退出状态、stdout／stderr | 程序是否启动、返回什么、原始错误是什么？ | 捕获错误后仍可能退出 0；wrapper 退出状态不一定是内部程序结果 |
| `timed_out`／`termination_reason` | 是否报告超时或其他终止原因？ | 单独检查测试子进程；一个父进程的结果不是所有进程的状态 |
| 已分类拒绝 | 哪个来源分类了哪个尝试操作？ | 并非所有被拒绝操作都会到达该来源 |
| 允许操作 | 对应操作是否实际成功？ | 可能没有逐操作事件，需要核对文件或自有接收端 |
| 未知进程／应用归属 | 是否缺少已知标记或匹配进程？ | 保留“未知”，不要仅因 Agent 开着就把事件归给它 |
| 空列表／来源读取失败 | 来源是否启用、可访问，查询是否针对正确实例和时间？ | 区分无匹配事件与来源不可用／读取失败；两者都不证明没有风险操作 |

文件工具执行前的 Agent 认证失败，不证明其工具被拒绝；转发前的 TLS 错误，不是已验证的 PII 阻断。先关联操作尝试、原始错误和独立核对的效果，再给出结论。

## 留存、删除与分享

执行元数据、安全事件和会话内容是不同记录，启用其中一种不证明其他记录也存在。公开 Windows PII 模板中的 `llm_content.retention: true` 可能保留原文，即使外发文本已改写；见 [Inspector 留存说明](../architecture/inspector.md#数据留存与转发是两回事)。请求脱敏不代表本地原文已被删除。

本次核对的入口没有建立通用留存天数、清空历史操作或诊断导出器。只使用已安装产品或服务说明的留存／删除操作。移除插件可能保留原生组件、配置和日志；删除自己的采集目录也不会清空这些存储或远端接收记录。不要通过手动删除授权回执或运行中服务数据来清理日志。

手动整理支持资料时，另存一份脱敏副本，包含：

- 产品包与实际可执行文件版本；OS／构建／架构；适用时附测试程序／运行时和 Agent／插件版本。
- 所选入口与配置、前提／准备状态、相关脱敏规则、采集日期和时区。
- 精确合成步骤、允许对照、预期／实际结果、原始错误和独立文件／接收端检查。
- 相关执行 envelope、stderr 和可用匹配事件片段，包括来源读取错误和缺失／未知归属。
- 证据限制、已做清理，以及此前更正或复测的链接。

移除密钥、token、cookie、认证头、客户数据、私人对话和不必要的机器／用户标识。路径脱敏时使用一致替代标签，让读者仍能关联目标。检查 stdout、stderr、URL 和记录正文，不能只看文件名。需要时在本地保留原始资料；只按[获取帮助](../getting-started/troubleshoot.md#获取帮助)分享最小脱敏片段。敏感安全报告使用已有 Finogeeks 支持渠道。

保留所需证据并结束测试后，只删除记录了绝对路径的采集文件和临时资料。这只清除自己的诊断副本，不会撤销凭据或恢复 Agent 修改过的文件。
