# 高级 CLI 与配置参考

[English](../../en/reference/cli-configuration.md) · [参考资料](README.md) · [配置项作用与生效](../protection/configuration.md)

本页整理 Windows 有效配置启动、Job/UI 参数与 PII 配置的常用入口。需要从头运行一个命令时，先阅读[Windows 配置与 CLI 步骤](../development/integration-guide.md#最小-windows-cli-接入)；需要安装 Agent 插件时，使用[接入指南](../agents/README.md)。

**适用范围：** Windows 个人版有效配置入口、已公开的 Windows Job/UI 参数及 PII 集成配置。Linux／macOS 的策略和运行要求见[平台条件](../overview/linux-macos.md)及对应[安装入口](../getting-started/install.md)；Agent 专属接入见[兼容矩阵](../agents/compatibility.md)。参数是否存在，以所安装版本的帮助为准；帮助不能替代对应入口的支持说明和实际验证。

## 先确认参数属于哪一类

启动参数、配置字段和应用自己的参数放在不同位置。例如，`--yaml-path` 选择本次使用的有效配置；文件规则写在配置中；`--` 后的参数交给被启动程序。下表按这个顺序说明。

使用文档标为测试版的入口时，固定所列版本。旧文档或源码中的字段不一定是当前可用接口；配置来源及现有操作入口见[配置说明](../protection/configuration.md#当前哪些入口已经公开)。

## 确认命令、版本与配置目标

先记录 `finsafe --version`，再阅读该可执行文件的命令清单：

```powershell
$finshieldExe = Join-Path $env:ProgramFiles 'FinSAFE\finsafe.exe'
& $finshieldExe --version
& $finshieldExe help
```

0.11.84 的 `config --help`、`prepare --help` 和 `self-confine --help` 返回参数错误；`run --help` 返回 `unknown flag: --help`，这不是沙箱操作失败。使用上面的 `help`，按 `CONFIG OPTIONS`、`PREPARE`、`RUN OPTIONS` 等区块查找参数。新版本以其实际帮助为准。

在多套安装、插件和配置并存时，使用真实 EXE 的完整路径，避免 PATH 选中另一版本。`--yaml-path` 需要该安装已经准备好的 `effective.yaml`，不能只按文件名选择。如何准备示例所需路径见[运行示例的前提表](../development/integration-guide.md#最小-windows-cli-接入)。 不把 DSH、OpenCode、独立个人版的同名文件视为同一实例。

| 入口或参数 | 作用与参数位置 | 默认与生效边界 |
| --- | --- | --- |
| `config materialize --candidate <path> --output <path> --on-conflict replace` | 将选定 Candidate 生成为明确的 Effective | 会替换输出文件；不会完成 Windows 权限授权。先按[配置步骤](../protection/configuration.md#edit-windows-candidate)备份并检查修改 |
| `prepare plan --yaml-path <path> --json` | 查看这份配置的权限计划 | 授权前检查目标和变更 |
| `prepare apply --yaml-path <path> --json` | 应用这份配置的准备计划 | 会修改权限；同账号及所需管理员权限、通用 AppContainer ACL 影响见[准备步骤](../protection/configuration.md#prepare-windows-configuration) |
| `self-confine --yaml-path <path>` | 选择 Windows 本次执行的已准备有效配置 | 示例显式选择，避免依赖安装默认目标；文件存在不证明已授权 |
| `prepare check --yaml-path <path> --json` | 查询所选配置的准备结果 | 读取 JSON 的 `result` 与 `differences`，匹配状态为 `same`；退出码 0 不等于匹配。不生成新授权，也不单独证明运行时限制已生效 |
| `--stdio inherit` | 放在 `run`／`self-confine` 后，选择继承输入输出 | 交互式 Agent 示例显式指定；不决定文件或网络权限 |
| `--stdio capture` | 放在 `run`／`self-confine` 后，捕获程序标准输入输出，而不是继承终端 | 已安装 Windows 0.11.84 的非交互 `run --json` 示例用它采集执行 envelope；不决定文件或网络权限。不要给交互式 Agent 会话加上 capture |
| `--integration-id <id>` | 放在执行子命令后，标记运行记录来源 | 不选择权限、桌面默认值或 Agent 适配；更改标签不会增加保护 |
| `--` | 将后续程序与参数交给被启动命令 | 后续标志属于目标程序；不要把目标程序参数误放到 FinSAFE 参数区 |
| `--windows-ui-*`、`--windows-desktop` | Windows 受支持执行入口的启动选项 | 各组选项和默认值见下节；不作为 Candidate 的同名字段 |

实际启动模板和可恢复的文件测试见[最小 CLI 接入](../development/integration-guide.md#最小-windows-cli-接入)。Codex 与 Claude 仍按各自[接入指南](../agents/README.md)处理应用参数。

## 桌面与 Job UI 参数

[Windows 系统与桌面防护](../protection/windows-security.md#cli-如何表达-ui-权限)是这些分组选项的取值与默认表，统一维护剪贴板、UI 对象隔离、桌面控制、系统设置、IME、注入和初始桌面行为。

例如 `--windows-ui-clipboard read` 表示移除剪贴板读取限制，写入仍受限；它不表示“仅用户点击时可读”。`--windows-ui-isolation desktop` 与 `--windows-desktop inherit` 属于不同维度。允许一组操作只改变相应限制，AppContainer 和其他对象权限继续生效。

调整前记录默认值，调整后分别检查需要允许的操作与仍需拒绝的操作。上述选项是 CLI 启动参数，插件设置页面的操作范围见对应插件指南。

## YAML 字段与 CLI 参数怎样配合

| 配置面 | 应查阅的主要说明 | 与 CLI 的关系 |
| --- | --- | --- |
| 文件覆盖范围和路径权限 | [文件权限字段](../protection/configuration.md#文件权限字段) | 本次执行消费选定有效配置；启动命令本身不新建文件授权 |
| 网络模式与目标 | [网络与 PII 字段](../protection/configuration.md#网络与-pii-字段) | 实际模式决定流量路径；命令启动成功不证明代理或内容检查开启 |
| PII、改写和留存 | [网络访问、外泄与 PII](../protection/network-pii.md) | 使用支持的产品路径和示例；单独的插件测试不证明 Agent 请求已检查 |
| 资源 | [资源字段](../protection/configuration.md#资源字段) | 核对平台实施与有效值；`max` 不是一个有限资源配额 |
| UI 与初始桌面 | [公开 CLI 选项](../protection/windows-security.md#cli-如何表达-ui-权限) | 属于执行入口的启动输入，不应任意改写成 YAML 字段 |

没有一条“CLI 总是覆盖 YAML”的通用规则。先确认选项是否作用于同一属性、同一入口和同一配置目标，再按该属性的公开契约处理。旧版 wrapper YAML、Windows Candidate、Effective 和旧 JSON 不能仅按文件名互换。

## 保存配置到运行生效

按[平台与入口的生效流程](../protection/configuration.md#选择生效流程)操作，分别核对保存的输入、生成／选择的配置、已准备权限与运行进程。[PII 专属步骤](../protection/configuration.md#保存之后怎样生效)说明物化、授权与 Inspector 刷新，不适用于所有 CLI 或插件。

不要手工修改生成的 `effective.yaml` 代替正常配置流程。也不要把示例的宽泛端点范围覆盖到现有更窄配置上。

## 为每次高级调整保留验证记录

记录产品与平台版本、真实 EXE、所选配置、修改项及前后值、授权/激活结果、测试输入、原始结果和最终状态。对输入输出、文件、桌面与网络分别验证，不由一个“已受保护”状态推导全部能力。

遇到未记载的参数、配置路径不明或版本冲突，附上命令帮助、实际版本和脱敏错误并[获取帮助](../getting-started/troubleshoot.md#获取帮助)。已有版本的测试记录见[验证证据](verification.md)。
