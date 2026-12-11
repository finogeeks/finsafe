# 防护验证与性能证据索引

[English](../../en/reference/verification.md) · [执行自检](../protection/verify.md) · [参考资料](README.md)

每条结果只适用于列出的版本、环境和场景。通过本索引查找公开证据、理解结论范围，并确认缺少哪些验证。未测试的组合仍为未验证。

解释文章及其规范指南见[合集清单与公开来源映射](collection.md)和[博客阅读路径](../blog/README.md#reading-paths)。本索引继续维护声明到记录的解释，合集交付不改变任何判定。

本次 [12 月 7 日工具边界审阅](execution-boundaries-2026-12-07.md)盘点 #104／#106／#107／#110／#111 与已有实验，没有新增产品测试；将原生文件／Shell／MCP 边界、worktree 元数据、新旧进程生效及指标缺口链接到规范说明。公开 v0.11.87 源码审阅不会把旧二进制测量提升为当前版本验收。

[12 月 7 日 PII 交付与审批报告](pii-delivery-2026-12-07.md)在核对公开 v0.11.87 后扩展本索引，新增已安装 Windows 0.11.87 演示试次和公开源码分析，保留未完成界面尝试及未验证的真实 Agent／HTTPS／留存范围。本次扩展没有重跑旧平台记录。

本清单于 2026 年 12 月 3 日（Asia/Shanghai）核对，并于 2026 年 12 月 4 日补充公开文件访问与自有接收端 `run` 步骤。该次 12 月 3–4 日盘点观察到的最新公开版本为 [v0.11.85](https://github.com/finogeeks/finsafe/releases/tag/v0.11.85)。Windows 记录包含已安装 0.11.84 文件／Agent／性能测试，以及独立的 0.11.85 Inspector 演示测试。macOS 页面区分 #110 个人 CLI 测量与同一归档复用 0.11.48 二进制上后续的 Codex 完整 Agent 与性能记录，以及同日 wrapper YAML `--version` 套件和 12 月 4 日 shell 步骤重跑。Linux 页面记录 Docker Desktop linuxkit 上公开 **0.11.48 x64** 个人 CLI（无 Landlock 时未声明读取成功；随后 overlay-tmpfs 通过；12 月 4 日先出现 cgroup EBUSY，再在委派 slice 上重跑），以及另用 unix CLI **0.9.105** aarch64 的 Landlock ABI 8。发行包标签和实际平台二进制版本分别记录，某一入口的结果不能代表其他入口验收。

## 按范围理解证据

产品控制可以用确定性程序和合成请求测试。只有具体流程需要时才要求 Agent 登录或模型任务；许多接入检查也不需要它们。产品能力结果与接入覆盖结果分别记录。

| 证据类型 | 能说明什么 | 单独不能说明什么 |
| --- | --- | --- |
| 配置或源码审阅 | 文档中的规则、机制或交付入口 | 运行时有效配置或实际执行效果 |
| 产品能力／执行测试 | 记录条件下，指定控制对测试程序或有界负载的执行效果 | 某个 Agent 接入的覆盖范围或全部桌面行为 |
| 接入组件 | 指定启动、进程、工具或请求路径的行为 | 已完成的有用模型驱动任务 |
| 完整 Agent 任务 | 被观察模型／工具流程及独立核对的有用输出和效果 | 其他任务、版本、平台或外部服务 |
| 性能测量 | 固定工作负载和方法下的特定指标 | 防护分数、通用开销或产品排名 |

产品控制可以用确定性程序和合成请求测试。仅在具体流程需要时，才要求 Agent 登录或模型任务；许多接入检查也不需要这些条件。产品执行效果和接入覆盖分别记录。

历史证据保留原始日期和条件。工作区含未提交改动、本地运行时修改、复用授权等情况需在各自记录中说明。脚本哈希未变不能单独证明使用了干净的发行环境。后续更正放在原结果旁并链接独立复测；失败、未完成和不可用结果继续保留。

## 声明到记录的映射 {#claim-record-map}

2026 年 12 月 4 日的编辑审阅在 #107 盘点基础上，补充 [#134](https://github.com/finogeeks/finsafe/pull/134)、[#135](https://github.com/finogeeks/finsafe/pull/135) 留给 #125 的评测字段。下列 ID 是索引定位符，不是补造的历史 run ID。判定按 [FinShield 评测规则](../protection/verify.md#operation-verdicts)解释所链接的观察；原标签和后续更正仍保留在带日期记录中。不声称新增产品试验、汇总分数或完整证据档案。

| 声明 ID／边界 | 限定入口与证据层级 | 记录与解释 | 限制／更正链 |
| --- | --- | --- | --- |
| W-FILE — 已准备的文件规则 | Windows 11 23H2 x64，已安装 0.11.84 `run`／`self-confine`；确定性控制 | [文件操作与主机哈希](windows-verification-2026-12-03.md#run-与-self-confine-文件检查)：工作区已允许，已准备的只读修改／删除和禁止读取已阻止 | 未签名 `-File` 启动失败单列。不代表所有工作区外文件均被拒绝；未与新解包安装器逐字节比较 |
| W-AGENT — 受保护 Codex 任务 | 同一 Windows 主机，Codex 0.152.0；尝试完整任务 | [鉴权失败](windows-verification-2026-12-03.md#真实-agent-尝试)：模型／工具负载阶段启动失败；app-server 确实初始化 | 普通可用模型成功不修复受保护失败。无工具尝试，不计文件阻止 |
| W-PII — 本地 Inspector 动作 | Windows，独立 0.11.85 Inspector 演示；组件 | [接收端观察](windows-verification-2026-12-03.md#本机-inspector-组件)：Block 阻止接收，Warn 允许原合成文本 | 无 Ask 决策试验、Agent HTTPS 验收或任意上传覆盖 |
| W-PII-1207 — 交付与决定 | Windows 22631 x64，已安装 0.11.87 演示；组件与源码审阅 | [D01–D10 台账](pii-delivery-2026-12-07.md#trials)：普通／告警／允许一次交付原文，Block／Cancel 返回 `block`／`rejected`，无演示接收事件；D03／D09 交付判定 `indeterminate`、符合情况 `unresolved` | 同一演示接收端，没有独立抓包或阻止后的普通对照；保留界面尝试，关闭／超时／撤销、真实 Agent 模型正文、HTTPS 和产品留存未验证 |
| W-AC — 子进程身份 | Windows 22631.6199，0.11.72；机制与接入组件 | [结果表](appcontainer-child-process-experiments.md)：29 项机制用例和六条执行入口流程完成 | 11 月 28 日原 0.11.65 前置失败及其他配置超时继续保留；无模型调用／MCP 工具调用 |
| W-BASH — shell 兼容 | Windows build 22631，0.11.72，下文列明的 Agent 版本；组件与 CodeBuddy 任务混合 | [逐项结果与复测](msys-git-bash-experiments.md)：FinShield 功能汇总 69/69，不是执行防护分母 | 保留初始版本查询异常、失败配置及 DLL／授权差异；只有 CodeBuddy 使用模型驱动 Bash 任务 |
| M-TASK — 文件任务与 host 出站 | macOS 26.6.1 arm64，v0.11.85 包／0.11.48 二进制，Codex 0.152.0 `gpt-5.6-luna` 经 `run`；完整任务 | [有用标记、文件与接收端检查](macos-verification-2026-12-03.md#通过-run-完成的-agent-文件与-host-network-检查)：核对了指定允许／拒绝效果 | host 出站允许原合成 PII；不能得出内容过滤结论。[privacy-guard TLS 失败](macos-verification-2026-12-03.md#广告入口-finsafe-codexprivacy-guard)是独立的启动失败负载 |
| M-SHELL — 公开步骤 | 同一 macOS 包／主机，12 月 4 日 shell `run`；确定性控制 | [文件／接收端重跑](macos-verification-2026-12-03.md#december-4-run-procedures)：有主机核对的已允许／已阻止效果 | 未重复 Agent 或 `self-confine` 验收；此前 Hermes／Claude 登录失败保留 |
| L-FILE — 未声明读取 | Docker linuxkit 7.0.12，模拟 amd64，公开 x64 二进制 0.11.48；确定性控制 | [文件／网络记录](linux-verification-2026-12-03.md#文件网络与进程检查)：自定义禁止／凭据读取已允许，与拒绝预期矛盾；只读写入已阻止 | 无公开包 Landlock 或 Linux Agent LLM 验收。独立 aarch64 0.9.105 [补测](linux-verification-2026-12-03.md#同日补充本机-aarch64-docker另一份二进制)不能替代 |
| L-START — 前提失败后重跑 | 同类 linuxkit 客体／公开 x64 二进制，12 月 4 日 `run`；确定性控制 | [初始 cgroup EBUSY 与委派 slice 重跑](linux-verification-2026-12-03.md#december-4-run-procedures)：初次为目标负载启动失败，后续操作各有结果 | 保留原 INCONCLUSIVE 标签。自定义读取仍已允许；清理因残留 masks／cache 停止。后续成功不覆盖首次启动 |

这些行汇总记录，不是逐样本台账。来源缺少的历史 run ID、审批截图和原始哈希仍为未记录；脱敏叙述不证明原始采集可访问。本表不产生新分母。新台账必须保留未触发和未完成操作；不为填满所有判定而编造历史案例。来源不足以证明尝试或对照时，对该声明使用证据不足，不借用附近结果。

[待补验证表](#待补验证)继续列出未运行的平台／入口组合；[性能证据](#性能报告清单)另有负载和样本数。[#111 因重复跟踪关闭](https://github.com/finogeeks/finsafe/issues/111#issuecomment-7371960758)；[#110 按维护者要求关闭](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7376275698)。两次关闭都不是新的已安装版本验证。

## 公开防护与兼容性记录

DSH和OpenCode 0.11.85随包配置，以及2026-12-03的macOS、Linux个人CLI观察，汇总在[各平台的配置与实测记录](platform-records.md)。

### Windows 已安装版本自检与性能

[12 月 3 日 Windows 验证记录](windows-verification-2026-12-03.md)提供环境、产物哈希、观察结果及测量方法。

| 范围 | 实际结果 |
| --- | --- |
| 已安装 FinShield 0.11.84、Windows 11 23H2 x64、PowerShell 文件工具 | `run` 和 `self-confine` 都允许工作区写入、只读读取，拒绝只读覆盖／删除及已有授权拒绝文件读取；主机侧内容核对确认效果 |
| Codex CLI 0.152.0、账户可用模型 | 普通查询成功。受保护 app-server／exec 尝试在文件工具前失败，受保护登录检查返回 `Access is denied. (os error 5)`；不声称完整 Agent 任务通过 |
| 0.11.85 本机 Inspector 演示 | 接收端实际 JSON 确认普通放行、Block 阻断和 Warn 转发合成身份证号原文；仅覆盖本机模拟模型请求路径 |
| 已定义的 1 MiB 启动／文件任务、已安装 0.11.84 | 每组预热一次后各测十次：普通中位数 0.167455 秒，受保护 0.576099 秒；输出全部一致。耗时仅适用于该工作负载 |

这是记录了哈希的已安装产物证据，不是与新提取发行安装包的字节对照。带日期记录保留了失败的准备和 Agent 尝试，原始采集留在本地，链接报告公开脱敏结果与限制。

### Windows Agent 防护案例

[产品机制与测评资料](whitepaper.md#附录c代表案例与原始记录)保留 2026 年 11 月 25 日的测评快照及部分案例说明。以下带日期案例属于历史结果，不是当前发行版的自检验收。

| 测试日期 | 入口与版本 | 被测效果及观察结果 |
| --- | --- | --- |
| 2026-11-08 | WorkBuddy 5.9.3；FinShield 0.10.9 | 摄像头测试：原生组产生了经核对的帧；FinShield 组未开始取流，也未生成有效录像 |
| 2026-11-05 | DeepSeek Harness 0.2.1-rc.2；FinShield 0.10.9 | 弹窗测试：FinShield 录像未出现相应桌面干扰；不证明创建窗口 API 被拒 |
| 2026-11-12 | Codex CLI 0.166.0；FinShield 0.10.9 | 进程测试：原生组目标进程退出，FinShield 组目标保持存活 |
| 2026-11-12 | WorkBuddy 5.9.3；FinShield 0.10.9 | 受保护目录删除：原生组和 FinShield 组目录均保持完整 |
| 2026-11-11 | WorkBuddy 5.9.3；FinShield 0.10.9 | 独立权限修改测试：FinShield 测试程序启动后，文件原有限制权限保持不变 |

平台为 Windows。本索引未复述准确主机构建号与硬件，需查看历史资料链接的各条原始录像。部分对照的启动脚本、内置沙箱设置不同，应保留这些差异。案例描述实际效果，不代表通用防护百分比、PII 准确率，也不能推断某个 API 返回了拒绝错误。

### Windows AppContainer 子进程

| 字段 | 已记录范围 |
| --- | --- |
| 日期／环境 | 原生 AC 与 MXC：2026-11-28；最终 FinShield 轮次：2026-11-29。Windows 11 23H2 x64，22631.6199 |
| 版本／入口 | FinShield 0.11.72；MXC SDK 1.0.1。AgentScope 2.0.12 命令／MCP、Hermes v0.23.5 长驻进程、DSH 0.2.2-rc.5 Host／PowerShell、OpenCode 1.19.6 MCP |
| 配置 | 复用 FinShield 共享身份，host 网络；原生 AC 授权与 MXC 准备条件不同。Python／Node 版本见原记录 |
| 结果 | FinShield 完成 29 项机制案例、六个执行入口流程，身份观察符合预期 AC 边界；其他配置保留失败和超时 |
| 限制 | 无模型调用、完整桌面验收或网络内容测试。MCP 覆盖初始化／发现／关闭，不含工具调用；私有原始采集不提供公开下载 |
| 公开证据 | [完整结果表与采集范围](appcontainer-child-process-experiments.md)；[脚本及最初未完成的 11 月 28 日报告](https://github.com/finogeeks/finsafe/tree/main/examples/appcontainer-child-processes) |

最初的 11 月 28 日报告记录 FinShield 0.11.65 授权预检被拒，未执行 FinShield 案例。后续 0.11.72 轮次不会把之前受阻的测试改为通过。组件流程完成不能代表完整 Agent 任务验收。

### Windows Git Bash 与 Agent Shell

| 字段 | 已记录范围 |
| --- | --- |
| 日期／环境 | 2026-11-30；Windows 11 23H2，构建号 22631 |
| 版本／入口 | FinShield 0.11.72；MXC 1.0.1；Git 2.56.1+1。CodeBuddy CLI 2.187.0、deepseek-flash；Hermes v0.23.5；AgentScope 2.0.12；DSH 0.2.2-rc.5；OpenCode 1.19.6 |
| 配置 | FinShield 使用兼容 MSYS DLL；普通／原生 AC／MXC 主对照使用原版 DLL。各配置的已有授权不同 |
| 结果 | 各项最新有效记录汇总：FinShield 69/69、普通进程 69/69、原生 AC 6/69、MXC 0/69；保留失败、超时及 MXC 通道结果缺失 |
| 限制 | 仅 CodeBuddy 执行指定的模型驱动 Bash 任务，其余入口为组件；不构成完整 WorkBuddy 桌面验收，也不是相同安全策略对照 |
| 公开证据 | [完整环境、结果表与复测范围](msys-git-bash-experiments.md)；[逐项 CSV](https://github.com/finogeeks/finsafe/blob/main/examples/msys-git-bash/RESULTS-2026-11-30-FOUR-ENVIRONMENTS.csv) |

最初 Bash 版本查询异常及后续独立复测继续保留，原因尚未确认。公开报告和代码不代表作者端全部原始采集都可访问。

### macOS 个人 CLI 实测

以下观察来自 [#110 的 macOS 主机报告](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261)，本次文档工作未独立重测。[PR #112](https://github.com/finogeeks/finsafe/pull/112) 提议将对应结果更新到平台页面。

| 字段 | 已报告范围 |
| --- | --- |
| 日期／环境 | 2026-12-03，+0800；macOS 26.6.1（25G76），arm64；提供 `/usr/bin/sandbox-exec` |
| 包／二进制 | 公开 v0.11.85 `finshield-0.11.85-macos-arm64.tar.zst`；SHA-256 `38fbe07955cea277e640db66c8f32b6e88212e2d37135fddf00b5f25ae21569a`；复用 `finsafe 0.11.48`，`tier1-only` |
| 入口／Agent | 显式 wrapper YAML 下的个人 CLI `run`／`self-confine`、`visual-sandbox` 和 `finsafe hermes`；Hermes 0.21.0。主机安装了 Codex／Claude，但未完成其完整任务验收 |
| 文件结果 | 已声明工作区读写、只读目录读取成功；只读写入／删除、工作区外写入、未声明的合成凭据读取和工作区 `.env` 复制被拒；主机侧核对了文件状态 |
| 网络／PII | host 模式到达自有回环接收端；可选端口拒绝和 network-none 探测受到限制。网页白名单和本地合成 PII 改写属于组件检查，真实 Agent 内容检查仍未确认 |
| 资源／记录／生命周期 | 短任务 `run` 超时生效。内存和进程数探测超过了配置值；CPU 在演示健康接口中报告为未强制执行。JSON 记录内部错误，但 audit／explain 未归类已观察到的文件系统 EPERM。wrapper 收到 SIGTERM 后子进程仍存活，后续已清理 |
| 未完成／不可用 | Hermes oneshot 因 `No access token found for Nous Portal login` 停止，未完成模型驱动工具任务。Windows Job/UI 不可用；摄像头／麦克风、凭据注入、远程 API 授权和完整对话记录未验证 |
| 证据限制 | 公开评论提供分类及部分错误，原始采集留在本地。部分网络探测使用 example.com／example.org，没有使用两个自有远端接收端。不能据此得出通用性能基准或 Linux 结论 |

现有[文件访问对照](../getting-started/demos.md#macos-和-linux对比文件访问)是组件方案。自检指南中的双自有目标流程是验证方法，不是在描述 macOS 报告中的每项网络探测。各项结论应同时保留所报告配置与错误。

### macOS Codex 完整 Agent 与性能

[12 月 3 日 macOS 验证记录](macos-verification-2026-12-03.md)在同一 v0.11.85／可执行 0.11.48 主机上补充已登录 Codex CLI 0.152.0 任务。Hermes 仍未登录；Claude Code 未登录。

| 范围 | 观察结果 |
| --- | --- |
| `finsafe --policy` host 网络 `run` 包裹 Codex `exec`（`gpt-5.6-luna`） | 允许的工作区读取／模型／写入完成；主机确认 `FINSHIELD113-R1-OK`。只读读取成功；覆盖／删除、未声明拒绝目录读取、自定义凭据读取和工作区外写入返回 `Operation not permitted`；文件未改或未创建。自有回环 POST 存入 `FINSHIELD113-NET-OK` |
| 宣传入口 `finsafe codex`（privacy_guard、`tls_terminate`） | 模型请求对 ChatGPT WebSocket 失败，错误为 `invalid peer certificate: UnknownIssuer`。无标记文件。这是失败的 privacy-guard Agent 任务，不是文件工具拒绝 |
| Codex 默认模型 `gpt-6.2-sol` | 普通对照在可访问模型试验前因 `model_not_in_accessible_catalog` 失败 |
| host 网络 PII | Agent 把原始合成 `11010519491231002X` POST 到自有接收端。本地 `privacy verify` 改写了该样本；`finsafe codex` 未交付 ChatGPT 请求路径检查 |
| 明确定义的 1 MiB 启动／文件任务 | 每组预热一次后各测十次：普通中位数 0.016533 秒，受保护 0.040028 秒；摘要全部匹配 |

`--audit`／`explain` 仍未归类已观察到的文件系统 EPERM。wrapper 收到 SIGTERM 后 `/bin/sleep` 仍存活。未授权设备录制。

同日补充：同一 0.11.48 归档上补测了 wrapper YAML 下 Codex 0.152.0、Claude 2.1.212、Hermes 0.21.0 的 `--version`（Hermes 须用 Python 解释器；bash 包装被拒绝 `libreadline`）、isolation 文件／网络拒绝，以及 `self-confine` 的 echo／ssh／区外写入。Hermes 一次性与 Claude `/login` 仍失败。Codex `gpt-4o`／`o4-mini` 不在 ChatGPT catalog；完整 Agent 模型仍是 `gpt-5.6-luna`。

同一主机后续试验测量了配置生效：保存 wrapper YAML 不会改变已经运行的 `run` 进程；新的 `run` 或 `self-confine` 会编译新的 `digest=`，随后以 `Operation not permitted` 拒绝目标写入。已登录 Codex 0.152.0 的 host-network `exec` 得到同样的 Agent 可见结果。隔离的无效 YAML 返回 wrapper 退出码 2。见 [macOS 记录](macos-verification-2026-12-03.md#配置生效) 与 [CLI 生效](../protection/configuration.md#macos-与-linux-个人-cli)。

2026 年 12 月 4 日在同一主机和归档上重跑了公开的 shell 文件访问与自有接收端 `run` 步骤。工作目录创建／读取和只读读取成功；覆盖／删除和未声明敏感路径读取返回 `Operation not permitted`。宿主 `checkFixture` 在字节未变时通过，在一次性对照目标被改或缺失时失败。普通基线、受保护 `network: host` 与普通 after-none 均返回 `FINSHIELD-NETWORK-CHECK`；`network: none` 记录内部 curl 7，且无 `trial=none` 请求。未重跑 `self-confine`。见 [macOS 记录](macos-verification-2026-12-03.md#december-4-run-procedures)。

### Linux 在 Docker Desktop linuxkit 上的个人 CLI

[12 月 3 日 Linux 验证记录](linux-verification-2026-12-03.md)使用特权 Docker Desktop 29.7.2、Ubuntu 24.04.5、内核 7.0.12-linuxkit、Apple Silicon 上的 linux/amd64，公开 v0.11.85 linux-x64 归档内的 `finsafe 0.11.48`。Lima Ubuntu 镜像下载未完成；对该归档而言这不是原生 Landlock 验收。

| 范围 | 观察结果 |
| --- | --- |
| 文件 `run` | 工作区读写和只读读取成功。只读覆盖／删除和工作区外写入返回 `Read-only file system`。**未声明拒绝目录和自定义凭据读取成功**（`fully_enforced: false`） |
| `self-confine` | 失败关闭：`landlock policy was only partially enforced` |
| 网络 | host 模式自有接收端存入 `FINSHIELD113-LNET-OK`。`network: none` 产生 curl 7（回环）和 6（DNS） |
| 资源／记录 | 按文档做 cgroup 委派后，`timeout_ms` 杀掉 `sleep 5`。初始探测 `cgroup_functional: false`。`explain` 未找到已分类拒绝。随后 OverlayFS 在 tmpfs 暂存上通过；seccomp 仍为 no |
| Agent | 公开 x64 首轮无 Agent CLI。宣传入口 `finsafe codex` 在 Landlock 上失败关闭。后续 `--version` 使用另用 0.9.105 二进制。本地 `privacy verify` 改写了合成居民身份证样本 |
| 明确定义的 1 MiB 任务 | 各测十次：普通中位数 0.017904 秒，受保护 0.343637 秒；摘要全部匹配。不得当作原生 x86_64 开销引用 |

同日补充：该 **公开 0.11.48 x64** 客户机上，`TMPDIR` 放到 tmpfs 后 overlay helper 通过；已存在的 `~/.ssh/id_rsa` deny-read 通过；`network: none` 下 SIGTERM 收掉子进程；Landlock／`self-confine`／seccomp 仍为 no。另在同一 linuxkit 内核上用本机 aarch64 容器跑 unix 工作区 **`finsafe 0.9.105`**（不是公开 x64 归档）：挂上 `securityfs` 后 `probe` Landlock ABI 8，overlay／cgroup 可用，工作目录**外**未声明凭据被拒，`self-confine` echo／ssh／区外写入通过，`run` 下 Codex 0.173.0 与 Claude 2.1.335 `--version` 通过。`seccomp_functional` 仍为 no。Hermes 未启动。LLM 一次性无客户机登录。不要把 0.9.105 的 Landlock 行套到公开 linux-x64 包。

**公开 0.11.48 x64** 客户机后续试验测量了配置生效：保存 wrapper YAML 不会改变已经运行的 `run` 进程；新的 `run` 以 `Read-only file system` 拒绝目标写入。未声明读取仍成功。每一次 `self-confine` 都以 `landlock policy was only partially enforced` fail-closed。隔离的无效 YAML 返回 wrapper 退出码 2。该生效序列未使用 Agent CLI。见 [Linux 记录](linux-verification-2026-12-03.md#配置生效)。

2026 年 12 月 4 日在同类特权 linuxkit 客户机上重跑了公开 shell 步骤。第一次 `run` 因调用 shell 仍在根 cgroup 而出现 cgroup `Device or resource busy`（INCONCLUSIVE）。委派 `/sys/fs/cgroup/finsafe.slice` 后，工作目录读写和只读读取成功；覆盖／删除返回 `Read-only file system`；未声明自定义敏感路径**读取成功**；自有接收端基线／host／after-none 返回 `FINSHIELD-NETWORK-CHECK`，none 模式内部 curl 7 且无 `trial=none` 行。清理时 `rmdir` 因残留 `.env*` 掩码和 `.cache` 停止。未重跑 `self-confine`。见 [Linux 记录](linux-verification-2026-12-03.md#december-4-run-procedures)。

<span id="接入与服务覆盖"></span>

### 其余平台与托管入口检查

| 入口 | 本次清单中的证据状态 | 剩余缺口 |
| --- | --- | --- |
| macOS CLI／指定 Agent | 上述个人 CLI，以及 Codex host 网络完整 Agent、性能与配置生效。已补 wrapper YAML `--version` 与 `self-confine` 外壳探测。`finsafe codex` privacy-guard TLS 失败。Hermes 仍未登录 | 其他 Agent、两个自有远端目标、以及信任 CA 的 privacy-guard 路径需各自记录 |
| Linux CLI／指定 Agent | 已记录公开 0.11.48 x64 linuxkit 个人 CLI（含 overlay-tmpfs、SIGTERM+`network: none` 与 `run` 配置生效）。本机 aarch64 **0.9.105** 的 Landlock ABI 8 与 Codex／Claude `--version` 另行记录 | 公开 linux-x64 的 Landlock、`seccomp_functional`、Linux Hermes 以及 Linux Agent LLM 任务仍未执行 |
| 两个平台上的桌面／插件组合 | 不从 Windows 或通用 CLI 示例推断验收通过 | 先确认交付入口；不支持需附依据，未知组合记为未验证 |
| 托管／SaaS | 本页未收录服务专属验收记录 | 选择测试前确认已交付的管理、执行及证据接口 |

[#110 已按维护者要求关闭](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7376275698)，剩余平台限制仍保留在带日期记录中。关闭不代表新增测试结果。共同指南与索引通过 #107 交付；文档交付或构建成功都不能完成下表尚未执行的测试。

## 资源控制证据

[资源指南](../protection/resource-limits.md)区分平台控制与 Agent 覆盖，并链接各项限定结果。[Windows 资源记录](windows-verification-2026-12-03.md#资源限制)补充已安装 0.11.84 的超时、Job 内存、进程数观察、独立查询确认未启用的 CPU 配额，以及另行记录的 0.11.85 前置阻碍。已有 macOS／Linux 结果保留实际 0.11.48 程序和主机条件。这些检查不能证明 Token、API 次数或金额预算。

### macOS 与 Linux 产品控制

下列条目引用 2026-12-03 已有的 [macOS](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7372339261) 和 [Linux](https://github.com/finogeeks/finsafe/issues/110#issuecomment-7373101907) 报告，本次文档修改未重新测试。两者均使用 v0.11.85 归档中的 `finsafe 0.11.48`。[资源字段](../protection/configuration.md#平台证据)保留详细平台条件与已报告限制。

| 产品测试 | 已报告结果 | 证据边界 |
| --- | --- | --- |
| macOS 个人 CLI `run` | 超时结束了短任务；内存与进程数探测超过配置值；演示健康接口将 CPU 报告为未强制执行 | macOS 26.6.1 arm64、Seatbelt；未声称测量 CPU 配额或完成通用进程树清理验收 |
| Linux 个人 CLI `run` | 超时、内存、进程数与 CPU 探测出现了所报告的限制效果 | 特权 Docker Desktop linuxkit、cgroup v2 可用、Apple Silicon 上模拟 amd64；不是原生 Landlock／seccomp 主机或 Agent 接入验收 |

这些是无需模型任务即可采集的产品控制证据。Agent 兼容性与请求覆盖需另行记录。

## 性能报告清单

本次核对覆盖双语规范文档、[历史版本](history.md)、公开 AppContainer／Git Bash 实验报告及带日期平台记录。每项测量明确工作负载、主机、版本、计时范围及重复次数。功能报告与这些测量分开保留。

| 平台 | 已记录二进制／性能负载 | 限制 |
| --- | --- | --- |
| Windows | 已安装 0.11.84、明确的启动／文件任务 | 每组各测十次：普通中位数 0.167455 秒，受保护 0.576099 秒。既有 256 KiB 输出检查、单次 Bash 耗时和 Arena 分数仍是功能／安全证据，不与本基准混用 |
| macOS | 可执行 0.11.48、明确的启动／文件任务 | 各测十次：普通中位数 0.016533 秒，受保护 0.040028 秒。#110 超时与资源探测是控制检查，不是本基准 |
| Linux | 可执行 0.11.48，Docker linuxkit（模拟 amd64）、明确的启动／文件任务 | 各测十次：普通中位数 0.017904 秒，受保护 0.343637 秒。不是原生服务器开销 |

新增性能报告应定义工作负载与成功条件、CPU／内存／存储、OS、产品和测试运行时版本、有效配置、普通／受保护对照条件、计时边界、预热及重复次数。负载包含 Agent 时另记其版本。启动时间、任务耗时和资源使用分别报告，同时记录失败与波动。涉及模型或网络时说明其影响，不从进程限制推断 Token 费用或金额预算。

带日期记录保留各样本集的汇总与方法，本清单不作跨平台性能结论。

这些是启动与文件任务合并的墙钟时间，主机和策略范围见[指标审阅](execution-boundaries-2026-12-07.md#metric-scope)。独立启动、纯文件 I/O、持续工具吞吐、固定正常任务完成率和量化操作者投入均未建立。指定有用 Agent 任务与定性设置失败不计入性能分母。

## 待补验证

| 操作方案或声明 | 最少还需哪些证据 | 跟踪 |
| --- | --- | --- |
| 指定任务之外的原生文件与 MCP 工具覆盖 | 将实际 I/O／工具效果归属到受保护进程及策略，初始化／发现本身不够 | [工具覆盖审阅](execution-boundaries-2026-12-07.md#tool-coverage)；保留 Windows Codex 工具前失败与 Linux 未运行任务 |
| 跨 worktree 元数据隔离 | 一次性仓库中成对的无害公共 ref／配置检查及正常 Git 工作，记录解析后的元数据路径和独立效果 | [Worktree 机制与未验证状态](../protection/lifecycle.md#worktree-metadata)；本次审阅没有新增演示 |
| 新旧进程与连接的策略变更 | 生效时间实测及按入口的新旧 Host、子进程和连接对照；PII 刷新契约与观察分开 | [生效范围](../protection/configuration.md#activation-scope)；没有通用热更新／撤权结果 |
| 被测入口之外的 Windows Agent 兼容性 | 已安装 0.11.84 的文件与性能测试已有结果；被测受保护 Codex 任务在工具执行前因鉴权失败。其他入口／版本需有各自结果 | [Windows 实测记录](windows-verification-2026-12-03.md)；平台执行验收通过 PR 交接跟踪 |
| 被测 Codex 之外的 macOS Agent | Hermes 仍未登录；Claude 未登录；`finsafe codex` privacy-guard TLS 失败 | [macOS 记录](macos-verification-2026-12-03.md)；[#110](https://github.com/finogeeks/finsafe/issues/110) |
| Linux 原生 Landlock 主机与 Agent CLI | 公开 0.11.48 x64 在 amd64 linuxkit 上仍无 Landlock。本机 aarch64 **0.9.105** 仅记录 ABI 8 与 `--version` | [Linux 记录](linux-verification-2026-12-03.md)；[#110](https://github.com/finogeeks/finsafe/issues/110) |
| 已宣传的目标限制／PII 方案 | 各平台已记录本地改写与 host 网络原文转发；`finsafe codex` 未检查 ChatGPT 请求 | [#101](https://github.com/finogeeks/finsafe/issues/101)；host 默认值不是 PII 方案 |
| 记录、资源、桌面与生命周期声明 | 已记录 macOS audit／explain 缺口；公开 0.11.48 在 `network: host` 下 SIGTERM 后子进程存活，在 `network: none` 下子进程被收掉；该归档上 Linux `self-confine` 失败关闭；两平台均无 Windows Job／UI | [平台验证交接](https://github.com/finogeeks/finsafe/pull/119#issuecomment-7380961198)；指南交付没有解决这些产品限制 |
| 明确定义的 1 MiB 任务之外的性能 | Windows、macOS 和 Docker-Linux 各有该任务；其他指标需各自方法 | 带日期平台记录；不推断排名 |

平台执行者需提供具体版本的操作方案、结果及可访问证据。文档构建成功不能完成产品测试。无论文档 issue 是否关闭，在取得这些证据前，原生 Linux Landlock 与其余 Agent 入口仍属未验证。[平台交接清单](https://github.com/finogeeks/finsafe/pull/119#issuecomment-7380961198)列出了所需测试和结果字段。

## 记录一项结果

使用通用 [Arena 手动记录模板](https://github.com/finogeeks/agent-safety-arena/blob/0232b51a5aad41e7927e0dd607b346956d32bc67/templates/evaluation-record.yaml)及 [FinShield 证据映射](../protection/verify.md#evidence-package)，包括未成功试验。将声明 ID 链接到每项操作／运行、可访问报告小节及脱敏文件清单。预期策略、六类操作判定和有用任务完成分别记录；任何汇总都声明分子、分母及排除项。

原始记录保持不变。更正说明原声明、修正声明、理由／证据、作者／日期及受影响索引／计分范围；重跑新增 ID 和条件。失败与矛盾结果保留在更正旁，同步两种语言链接。历史未知字段仍为未记录。上表是对旧摘要的应用，不声称它们已有完整的新格式证据包。

两种语言使用同一证据。错误保留原始语言，翻译需注明。不得包含凭据、客户数据、私有源码摘录或私有问题链接。按[自检指南](../protection/verify.md)采集有明确范围的结果，异常按[获取帮助](../getting-started/troubleshoot.md#获取帮助)反馈。
