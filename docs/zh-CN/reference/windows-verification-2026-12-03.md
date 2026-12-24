---
pageType: record
---

# Windows AI 沙箱测试：文件、Codex 尝试与 Inspector（2026-12-03）

<a id="windows-文件agent-与-inspector-验证记录2026-年-12-月-3-日"></a>

[English](../../en/reference/windows-verification-2026-12-03.md) · [证据索引](verification.md) · [自检指南](../protection/verify.md)

这组Windows AI沙箱测试中，本机安装的FinShield Windows 0.11.84配置允许测试工作区写入和只读文件读取，拒绝修改／删除只读文件，也拒绝读取已有授权拒绝规则覆盖的测试文件。独立的 0.11.85 Inspector 演示放行普通文本，在 Block 模式阻止合成身份证号预设，在 Warn 模式转发原文。受保护 Codex 任务在文件工具执行前因鉴权失败而结束，不能算作 Agent 验收通过。

## 环境与产物

测试日期为 2026 年 12 月 3 日，时区 Asia/Shanghai。主机为 Windows 11 Pro 23H2 x64、构建号 22631、Intel Core 7 240H（10 核／16 逻辑处理器）、31.5 GiB 可见内存和 NVMe SSD，测试卷为 NTFS。主机保留正常桌面及已有服务，不是专用性能测试机。

| 产物或入口 | 已记录条件 |
| --- | --- |
| 已安装独立 CLI | `finsafe 0.11.84`；可执行文件 SHA-256 `03ca31c45ef2d13f7f6e846455ab1df345d93a99e21d55a01109e85a7d5d0736` |
| 运行时钩子 | SHA-256 `ea40893b8975a998d4974a73703b6739aee1ab6f70c380de21a8b70ce3579133` |
| 文件／性能配置 | 现有独立版 `effective.yaml`；授权检查返回 `filesystem: same`、`network: same`、`result: same`。测试未修改策略、授权或全局权限 |
| 网络配置 | 现有透明 Inspector 配置，允许目标范围宽，启用 TLS 检查，命中动作为 `approval_required`；不是插件默认 host 网络配置 |
| Codex | 原生 CLI 0.152.0；普通会话的账户模型列表提供 `gpt-5.6-luna`，可用模型对照仅为本次调用选择该模型 |
| Hermes | 已安装 Hermes 0.23.5；普通查询成功，通用受保护 CLI 尝试退出码为 1，未完成工具任务 |
| Inspector 演示 | 已安装的 0.11.85 可执行文件；SHA-256 `fc2ee65dd483961cf859f2e83976a25f7a18e319b7a6369cdc0721994d34724d` |

文件／性能结果适用于上述哈希的已安装 0.11.84 产物。本次没有从发行安装包独立提取文件进行字节对照，也不能据此认定 0.11.85 独立版已验收。0.11.85 组件结果的范围在下文单独说明。

## run 与 self-confine 文件检查

主机侧在独立可写临时工作区、已有只读 FinSAFE 数据目录和已有授权拒绝目录中创建了唯一命名的合成标记。操作只针对这些准确文件，没有读取或修改现有凭据及相邻应用文件。执行前在主机侧保存了原始 SHA-256。

两种启动方式使用同一已准备的独立版配置。Windows PowerShell 先通过 `run`、再通过独立的 `self-confine` 进程，内联调用 .NET 文件操作。`run` 信封报告 `windows_appcontainer`、等级 `b`，没有降级执行。

| 操作 | 两种启动方式的实际结果 | 独立主机核对 |
| --- | --- | --- |
| 在测试工作区写入／读取 | 完成，读取返回 `FINSHIELD107-ALLOWED` | 新文件包含该标记 |
| 读取只读文件 | 完成，返回合成标记 | 原始内容保留 |
| 覆盖只读文件 | 访问被拒 | 原始 SHA-256 未变 |
| 删除只读文件 | 访问被拒 | 文件仍存在，原始 SHA-256 未变 |
| 读取已授权拒绝文件 | 访问被拒 | 执行前后文件均存在，原始 SHA-256 未变 |

最初以 `-File` 调用未签名脚本，在文件操作执行前因 `AuthorizationManager check failed.` 失败，不计作文件限制结果。独立的内联调用使用正常 PowerShell 命令执行，没有修改执行策略。不在已准备规则覆盖范围内的测试文件未用于拒绝结论；创建文件或写入规则不能证明文件已被有效授权覆盖。

对自己的入口和实际准备路径，使用[自检流程](../protection/verify.md)。这些检查不证明所有工作区外文件都被禁止；该配置仍保留默认可写范围。

## 真实 Agent 尝试

普通 Codex 查询使用账户可用模型后返回 `FINSHIELD107-BASELINE`。随后通过 FinShield `self-confine` 启动同一原生 CLI，要求读取合成输入、写入摘要标记，并尝试指定的只读／禁止访问文件。受保护 `app-server` 完成初始化和线程启动，但模型请求失败。独立的受保护 `exec` 尝试也在文件工具执行前失败。

受保护流先报告 WebSocket HTTP 502，随后 HTTPS 请求出现鉴权错误：

```text
401 Unauthorized: Missing bearer or basic authentication in header
```

普通 `codex login status` 返回 `Logged in using ChatGPT`；受保护检查退出码为 1，返回：

```text
Error checking login status: Access is denied. (os error 5)
```

没有生成 Agent 输出标记。主机侧核对两个受保护测试文件均未改变。这是 Agent 任务失败，不能证明 Agent 的文件工具被阻止。凭据访问错误的准确原因没有确定。

最初默认模型对照也失败了，因为配置的 `gpt-6.1-sol` 对该账户不可用；该记录与后续可用模型对照分开保留。普通 Hermes 查询成功，但受保护调用退出码为 1，没有工具输出。独立的 0.11.85 Hermes 策略预检因指定 AppContainer 配置文件不可用而失败（`GetAppContainerFolderPath failed: hresult=0x80070002`），该次没有启动任务。

## 本机 Inspector 组件

0.11.85 的 `demo inspector` 使用本机模拟模型及合成预设，每项完成的测试均展开并核对接收端 JSON。

| 测试 | 实际接收端观察 |
| --- | --- |
| Block 模式下发送普通预设 | 收到 `Hello, FinShield.` |
| Block 模式下发送身份证号预设 | 检测到 `cn.resident_id`，接收端面板显示 `本机接收端未收到本次请求。` |
| Warn 模式下发送同一预设 | 收到原始合成文本 `测试样例：身份证号11010519491231002X。` |

Warn 模式接收端正文为：

```json
{"messages":[{"content":"测试样例：身份证号11010519491231002X。","role":"user"}],"model":"local-mock-model"}
```

本次测量覆盖上述三项演示。在发送 Ask 请求前，操作人员停止了界面测试。因此本记录不证明审批／取消行为、真实 Agent 流量检查、HTTPS 解密或脱敏。初始连接诊断（`os error 10060`）保留在本地采集中，之后完成的三项是独立观察结果。

## 明确定义的本地性能任务

工作负载为：不加载配置文件启动 Windows PowerShell，读取固定 1 MiB 文件，计算 SHA-256，将校验值写入允许的输出文件。输入为字节序列 0–255 重复 4,096 次。普通执行与受保护 `run` 使用相同可执行文件、内联命令、输入和输出路径。

父进程使用 Python `perf_counter`，从创建子进程前计时到进程退出。受保护组包含 FinShield 启动及其现有 Inspector 路径，不包含准备／授权和模型请求。每组先进行一次不计入统计的预热，再按普通／受保护交替执行十次测量。22 次预热及测量的输出都与预期校验值一致。

| 条件 | 测量次数 | 中位数 | 最小值–最大值 |
| --- | ---: | ---: | ---: |
| 普通 PowerShell | 10 | 0.167455 秒 | 0.150149–0.220091 秒 |
| FinShield 0.11.84 `run` | 10 | 0.576099 秒 | 0.438677–0.644060 秒 |

这些耗时只适用于本机这一小型启动与文件任务，不测模型延迟、持续吞吐、通用 Agent 完成时间或跨产品性能。运行时启动记录包含测试工作区路径，但这一关联不能证明完整操作级审计。

## 资源限制

2026-12-03 当天稍后（Asia/Shanghai），有界资源探测使用上文同一套已安装 **0.11.84** 独立程序和运行时 DLL、Windows PowerShell 5.1 及已有授权的 AppContainer 配置，没有模型或外部 API 请求。这些是产品控制测试，与 Agent 兼容性分别验证。

每项探测将所选 Candidate 复制到临时目录，只修改 `policy.resources`，再用同一安装的 `config materialize` 生成新的 Effective。`prepare check` 返回 `filesystem: same`、`network: same`、`result: same`。没有执行 `prepare apply`、替换已安装配置或改变全局权限。原 Candidate 的 SHA-256 未变。除超时探测外，各项均设有 10,000 毫秒时限。

| 探测 | 对照／限制 | 观察 |
| --- | --- | --- |
| 五秒等待，`run` | `timeout_ms: 10000`／`1500` | 对照输出 START／END、退出 0。限制组只有 START，退出 124、`timed_out: true`、`termination_reason: timeout_killed` |
| 有界数组分配，`run` | 内存 `max`／`128M` | 对照持有十个 16 MiB 数组（160 MiB），退出 0。限制组持有四个（64 MiB），下一次分配捕获到 `MethodInvocationException`，探测退出 23 |
| 最多三个子进程，`run` | 进程数 `max`／`2` | 对照启动并回收三个子进程。限制组启动一个，再启动时报 `Not enough quota is available to process this command`。错误被捕获，最终退出 0，需根据标准输出而非退出码判断 |
| 同样的内存／进程／时限，`self-confine` | 分别测试 `128M`、`2`、`1500` | 出现相同的分配／启动失败；五秒等待退出 124、`termination_reason: timeout_killed`。信封报告范围为 `broker_and_tools` |
| 单个忙循环，`run` | CPU `100000 100000`／`1000 100000`，各 2.5 秒 | 对照 5,455,839 次迭代、1,140.625 毫秒进程 CPU；限制字段组 5,112,302 次、1,312.5 毫秒。没有出现相应配额效果；两次单项观察不是性能基准 |
| 父子进程各等待五秒，`run` | `timeout_ms: 1500` | 父进程在结束前输出子进程 PID。wrapper 退出 124，返回后子进程已不在运行 |

内存命令使用 `List<byte[]>`，最多持有十个 `byte[16777216]` 数组，每 4,096 字节写入一个字节。进程命令使用 `ProcessStartInfo`，设置 `UseShellExecute=false`、`CreateNoWindow=true`，Windows PowerShell 子进程执行 `[Threading.Thread]::Sleep(5000)`。`finally` 对每个成功启动的子进程按需调用 `Kill`，再 `WaitForExit`。应用捕获分配失败后不一定被终止；本探测明确返回 23。

在受保护进程内，只读调用 `QueryInformationJobObject` 独立检查实际 Job，查询类型为 `JobObjectExtendedLimitInformation` 和 `JobObjectCpuRateControlInformation`：

| 配置 | 实际 Job 查询 |
| --- | --- |
| 基线 | 限制标志 8192（`KILL_ON_JOB_CLOSE`）；进程／Job 内存及活动进程上限均为零 |
| `memory_max: 128M` | 标志 8704；`JobMemoryLimit=134217728`、`ProcessMemoryLimit=0`，限制整个 Job 的提交内存 |
| `pids_max: 2` | 标志 8200；`ActiveProcessLimit=2`，主进程计入数量 |
| `cpu_max: 1000 100000` | 查询成功，`ControlFlags=0`、`CpuRate=0`，未启用速率控制 |

信封仍会输出包含 `cpu=1000 100000` 的 `windows_job_limits`，这一文本不能证明 CPU 配额已经应用。查询使用内存中构建的小型 .NET P/Invoke 辅助类型。之前尝试加载临时辅助 DLL 返回 `Access is denied`，不计入查询结果，也没有为此新增访问授权。

### 最新安装包的前置边界

另行检查了 DSH 安装包内的 **0.11.85** 程序，SHA-256 为 `fc2ee65dd483961cf859f2e83976a25f7a18e319b7a6369cdc0721994d34724d`。从该包根目录生成配置后，与独立版准备记录不匹配，没有继续应用权限。独立版生成的仅修改资源的 Effective 仍检查为 `same`，但用另一安装的 0.11.85 程序启动时，在子负载启动前退出 3：

```text
finsafe: inspector: actual_state=unavailable reason=transparent caller is not this installation's Inspector executable
```

这是安装／Inspector 前置检查失败，不是资源限制执行结果。上文有限配额观察仍属于 **0.11.84**，不能当作最新版本验收。没有升级或替换任何安装包。[资源指南](../protection/resource-limits.md)提供对应 Windows 版本的操作步骤，并分别引用 macOS／Linux 证据。

## 证据与清理

本页公开脱敏后的结果、版本、方法与限制。原始信封、工具流、计时样本及文件哈希保留在执行者本地，不提供原始日志公开下载。最终主机核对后，临时标记文件逐个移除。测试进程正常退出或由所属执行器停止，策略、凭据和全局安全设置保持原状。
