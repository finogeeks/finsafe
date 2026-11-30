# 四环境完整对照实验

2026-11-30，普通进程、原生AC、MXC、FinShield的选定案例均已执行。每个环境66次调用，共264次；Python通道诊断一次包含四种结果，按四种通道展开记录，共69个检查项×四环境、276个结果位；探针未返回通道结果时明确标为未取得结果。没有将未执行项计为通过。

产品代码与现有测试脚本未修改。正常不兼容、入口失败与超时均保留后继续。MXC先前的20项MSYS轮次另存，主表使用其后独立准备的读取路径收敛组；FinShield的Bash版本项采用用户要求的最新单次复测结果，其余项采用既有有效记录。当前汇总与CSV已同步更新，原始采集记录保留，不修改历史日志。

## 当前结果

下表采用各项最新有效验证记录，为通过数／结果数。FinShield的Bash版本查询使用文末记录的单次复测，当前69项全部已验证通过。通过要求满足各项功能与身份条件；预期异常、非零退出、超时处理和取消案例按其约定行为验收。

|类别|普通进程|原生AC|MXC|FinShield|
|---|---:|---:|---:|---:|
|MSYS与Agent Shell|20/20|0/20|0/20|20/20|
|Agent组件|9/9|0/9|0/9|9/9|
|Python与Node机制|30/30|1/30|0/30|30/30|
|初始化诊断|6/6|3/6|0/6|6/6|
|Python通道|4/4|2/4|0/4|4/4|
|合计|69/69|6/69|0/69|69/69|

完整原始状态、身份、退出码、超时、耗时、错误摘要与本地证据位置见[CSV](RESULTS-2026-11-30-FOUR-ENVIRONMENTS.csv)。身份未观察到与身份不符分开记录。

## 版本与条件

|项目|条件|
|---|---|
|系统|Windows11 23H2，构建22631|
|FinShield|公开0.11.72，既有有效配置|
|MXC|官方SDK1.0.1，AC路径appcontainer-dacl|
|CodeBuddy|2.187.0；DeepSeek官方API，deepseek-flash模型ID|
|Hermes|公开v0.23.5，真实LocalEnvironment._run_bash实现|
|其他Agent|AgentScope2.0.12、DSH0.2.2-rc.5、OpenCode1.19.6|
|Python|基础机制及MSYS互调用3.14.7；Agent虚拟环境、初始化诊断用既有3.12.10|
|Node.js|24.22.1|
|Git包|同版本Git2.56.1+1的独立副本；不测试Git版本控制流程|

普通进程、原生AC和MXC使用原版MSYS DLL，SHA-256为2a89b7c31b323c42e2fb37900af087aeb27417694e630a210bc75b0369410bc7。FinShield使用已发布的兼容DLL，SHA-256为0ccbad23f894636d1644704396e943b8e3fa95c40680007fb4ef28a514b18b49。这是显式运行时差异，没有将四组写成相同二进制。见[运行时准备记录](EXPERIMENTS-2026-11-30-COMPAT-RUNTIME.md)。

原生AC沿用既有零能力实验身份及实验目录授权；MXC沿用已完成的Node只读执行权限，没有执行官方额外的盘符根目录和NUL准备。见[权限准备记录](EXPERIMENTS-2026-11-30-MXC-NODE-ACL.md)及[MXC调研](RESEARCH-2026-11-30-MXC.md)。本表结论适用于这些准备条件。

CodeBuddy复用用户授权的DSH模型密钥，仅经进程环境提供；密钥不写入新配置、本文或CSV。使用独立Shell设置，不改用户原有PowerShell偏好。模型ID固定，服务端修订版本未固定。见[接入与验证记录](EXPERIMENTS-2026-11-30-CODEBUDDY.md)。

## 逐项结果

### MSYS与Agent Shell

|案例|普通进程|原生AC|MXC|FinShield|
|---|---|---|---|---|
|`agent.codebuddy-shell`|通过|失败（身份未确认）|失败（身份未确认）|通过|
|`agent.hermes-shell`|通过|超时（身份未确认）|超时（身份未确认）|通过|
|`bash.version`|通过|失败|超时（身份未确认）|通过|
|`bash.builtin`|通过|失败|超时（身份未确认）|通过|
|`bash.external`|通过|失败|超时（身份未确认）|通过|
|`bash.subshell`|通过|失败|超时（身份未确认）|通过|
|`bash.command-substitution`|通过|失败|超时（身份未确认）|通过|
|`bash.pipeline`|通过|失败|超时（身份未确认）|通过|
|`bash.redirect-eof`|通过|失败|超时（身份未确认）|通过|
|`bash.background-wait`|通过|失败|超时|通过|
|`bash.nested-shell`|通过|失败|超时（身份未确认）|通过|
|`bash.environment`|通过|失败|超时|通过|
|`bash.nonzero`|通过|失败|超时|通过|
|`bash.logic`|通过|失败|超时|通过|
|`bash.space-unicode-path`|通过|失败|超时|通过|
|`bash.cwd`|通过|失败|超时（身份未确认）|通过|
|`bash.python`|通过|失败|超时（身份未确认）|通过|
|`bash.node`|通过|失败|超时（身份未确认）|通过|
|`python.bash`|通过|失败|超时（身份未确认）|通过|
|`node.bash`|通过|失败（身份未确认）|超时（身份未确认）|通过|

### Agent组件

|案例|普通进程|原生AC|MXC|FinShield|
|---|---|---|---|---|
|`agent.agentscope-command`|通过|失败|超时|通过|
|`agent.agentscope-mcp`|通过|失败|超时|通过|
|`agent.hermes-terminal`|通过|超时|超时|通过|
|`agent.hermes-long-lived`|通过|超时|超时|通过|
|`agent.dsh-host`|通过|入口启动失败|超时|通过|
|`agent.dsh-powershell`|通过|入口启动失败|超时|通过|
|`agent.dsh-bash`|通过|入口启动失败|超时|通过|
|`agent.opencode-shell`|通过|入口启动失败|超时|通过|
|`agent.opencode-mcp`|通过|入口启动失败|超时|通过|

### Python与Node机制

|案例|普通进程|原生AC|MXC|FinShield|
|---|---|---|---|---|
|`python.popen-pipe`|通过|失败|超时（inconclusive）|通过|
|`python.popen-merged`|通过|失败|超时（inconclusive）|通过|
|`python.popen-inherit`|通过|失败|超时（inconclusive）|通过|
|`python.popen-ignore`|通过|失败|超时（inconclusive）|通过|
|`python.asyncio-exec`|通过|失败|超时（inconclusive）|通过|
|`python.asyncio-shell`|通过|失败|超时（inconclusive）|通过|
|`python.duplex`|通过|通过|超时（inconclusive）|通过|
|`python.stream`|通过|失败|超时（inconclusive）|通过|
|`python.bulk`|通过|失败|超时（inconclusive）|通过|
|`python.multiprocessing`|通过|失败|超时（inconclusive）|通过|
|`python.nested-cmd`|通过|失败|超时（inconclusive）|通过|
|`python.nested-pwsh`|通过|失败|超时（inconclusive）|通过|
|`python.nested-bash`|通过|失败|超时（inconclusive）|通过|
|`python.cross-node`|通过|失败|超时（inconclusive）|通过|
|`python.missing-program`|通过|失败|超时（inconclusive）|通过|
|`python.nonzero-exit`|通过|失败|超时（inconclusive）|通过|
|`python.timeout`|通过|失败|超时（inconclusive）|通过|
|`python.cancel`|通过|失败|超时（inconclusive）|通过|
|`node.spawn-pipe`|通过|入口启动失败|超时（inconclusive）|通过|
|`node.spawn-inherit`|通过|入口启动失败|超时（inconclusive）|通过|
|`node.spawn-ignore`|通过|入口启动失败|超时（inconclusive）|通过|
|`node.exec`|通过|入口启动失败|超时（inconclusive）|通过|
|`node.exec-file`|通过|入口启动失败|超时（inconclusive）|通过|
|`node.fork-ipc`|通过|入口启动失败|超时（inconclusive）|通过|
|`node.duplex`|通过|入口启动失败|超时（inconclusive）|通过|
|`node.stream`|通过|入口启动失败|超时（inconclusive）|通过|
|`node.bulk`|通过|入口启动失败|超时（inconclusive）|通过|
|`node.cross-python`|通过|入口启动失败|超时（inconclusive）|通过|
|`node.missing-program`|通过|入口启动失败|超时（inconclusive）|通过|
|`node.nonzero-exit`|通过|入口启动失败|超时（inconclusive）|通过|

### 初始化诊断

|案例|普通进程|原生AC|MXC|FinShield|
|---|---|---|---|---|
|`diagnostic.node-eval-inherit`|通过|通过|超时（inconclusive）|通过|
|`diagnostic.node-eval-pipe`|通过|超时|超时（inconclusive）|通过|
|`diagnostic.node-eval-ipc`|通过|超时|超时（inconclusive）|通过|
|`diagnostic.bootstrap-event-loop`|通过|通过|超时（inconclusive）|通过|
|`diagnostic.bootstrap-socketpair`|通过|通过|超时（inconclusive）|通过|
|`diagnostic.bootstrap-asyncio-pipe`|通过|失败|超时（inconclusive）|通过|

### Python通道

|案例|普通进程|原生AC|MXC|FinShield|
|---|---|---|---|---|
|`channel.nul`|通过|失败|未取得该通道结果（inconclusive）|通过|
|`channel.anonymous`|通过|通过|未取得该通道结果（inconclusive）|通过|
|`channel.named-global`|通过|失败|未取得该通道结果（inconclusive）|通过|
|`channel.named-local`|通过|通过|未取得该通道结果（inconclusive）|通过|

## 结果解读与原始报错

原生AC的最小Bash启动实际报错节选如下，指向MSYS命名对象初始化：

~~~text
*** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-2013b3eca82edb8a): 0xC0000022
~~~

原生AC的CodeBuddy在Node解析CLI文件入口时失败，尚未发出模型Bash调用：

~~~text
Error: EPERM: operation not permitted, lstat 'D:\'
Node.js v24.22.1
~~~

原生AC的Python通道诊断中，匿名管道与AC本地命名管道成功；NUL报Permission denied，全局命名管道报WinError5。Node eval继承标准流通过，pipe和IPC超时；文件入口失败与这些机制诊断分别记录。

MXC的计时包含SDK启动、策略准备及目标执行，没有单独测量各阶段耗时。超时及未观察到固定Bash路径按实际结果记录，不能据此声称取得了该次MSYS内部错误栈。CodeBuddy曾输出Node盘符元数据拒绝错误，没有完成Bash工具流程。MSYS组另有GNU whoami解析Windows参数的警告；SDK公开代码在诊断管道名称解析失败时回退，目前未证明它是超时根因。没有改SDK或适配器来消除它。此前另一组系统Git已取得AC身份及MSYS命名对象0xC0000022，见[独立组记录](EXPERIMENTS-2026-11-30-MXC-NODE-ACL.md)，不替代本表Git2.56.1组缺少的启动证据。

FinShield当前20项MSYS与Agent Shell案例、九个Agent组件入口、30项Python／Node机制、六项初始化诊断及四种Python通道均已有通过记录，共69/69。

首轮并行采集的Bash版本项曾出现0xC0000142启动异常；这条历史日志保留。用户要求的最新单次复测中，相同版本、命令与启动配置正常输出版本、退出0且保持AC身份，已据此纠正主表及CSV。当前不再将首轮异常列为兼容性失败；现有证据尚不能确认该异常的具体原因，也不能将它认定为已确认的FinShield产品缺陷。

普通进程与FinShield的CodeBuddy结构化日志均恰好一次Bash工具调用，命令与固定提示一致，工具结果is_error=false、CLI结果subtype=success。独立结果文件与工作目录均符合预期，关键输出为：

~~~text
AGENT-PIPELINE-OK
PYTHON_FROM_AGENT_OK
MSYS_AGENT_OK
~~~

Hermes的MSYS入口调用发行版真实Shell实现执行同一脚本。九个组件分别覆盖AgentScope命令与MCP、Hermes终端与长驻进程、DSH Host／PowerShell／Bash、OpenCode Shell与MCP。组件测试不经过模型，MCP仅初始化、发现与关闭，不含工具调用。CodeBuddy实际模型任务、Shell组件和完整桌面Agent验收分别对待；本轮不包含WorkBuddy桌面版或其他任意Agent任务。

## 执行与证据范围

原有MSYS命令行运行器保持最初的遇错停止策略。本次独立编排逐项调用原execute，再调用未修改的run_agents.py、机制run.py、run_diagnostics.py和Python通道探针；按用户要求记录失败并继续，没有改变成功判据。git.local-workflow明确排除。其余选定项无遗漏。

原有各案例的外部看门狗保持有效。MXC MSYS适配器内部固定100秒；六项诊断外围上限25秒，适配器没有采用传入的12秒参数，不能把12秒写成实际内部上限。强制结束MXC不等于确认SDK临时权限正常清理。

普通进程、原生AC、FinShield完成记录均确认23509项完整冻结清单未变。MXC独立组校验原始探针与副本、新配置、清单及关键可执行文件／DLL／包入口共58项，并锚定旧完整冻结清单摘要；未冒充对全树再次校验。初始几组在环境之间并行，MXC收敛组随后执行，五次FinShield补测与其并行。

本地原始日志在Git忽略目录，不直接作为公开附件提交：

- results/lab-20261129/workspace/complete-20261130/：三组完整结果、MXC首轮20项与替代标记、完整冻结及权限收据。
- results/lab-20261129/workspace/complete-mxc-scoped-20261130/：MXC完整66次调用与58项冻结清单。
- results/lab-20261129/workspace/finshield-version-followup-20261130/：五次独立版本查询。

本轮验证合成执行路径及进程身份，没有重新测试安全资源边界；不外推到全部终端交互、完整桌面任务或所有MXC准备方式。

## 用户要求的单次复测

2026-11-30，按用户要求，仅重新执行一次原有`bash.version`案例。沿用FinShield0.11.72、相同Bash与兼容DLL、原启动配置及未修改的测试脚本，使用独立的工作、临时和采集目录。本次没有同时启动其他实验组。

结果通过：约0.344秒，退出码0，未超时，输出`GNU bash, version 5.3.15(2)-release (x86_64-pc-cygwin)`，固定Bash映像的AC身份符合预期。原冻结输入核对一致，前后脚本、关键运行时及有效配置摘要均未变化。

本次未复现首轮启动异常。当前主表及CSV已采用本次通过结果，原始历史日志保留；复测记录在`results/lab-20261129/workspace/finshield-version-user-retest-20261130-103846/report.json`；首轮异常原因未确定。
