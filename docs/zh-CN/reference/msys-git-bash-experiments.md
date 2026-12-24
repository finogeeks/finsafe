---
pageType: record
---

# Agent Git Bash：Windows 沙箱对照实验记录

<a id="gitbash与appcontainer实验记录"></a>

[English](../../en/reference/msys-git-bash-experiments.md) · [返回文章](../blog/msys-git-bash-compatibility.md)

Agent Git Bash 实验记录了2026-11-30普通进程、原生 AppContainer（AC）、MXC 与 FinShield 在 Windows 上的对照结果。主矩阵每个环境66次调用，共264次；Python通道诊断按四种通道展开后为69个检查项、276个结果位。当前汇总采用每项最新有效验证，FinShield的Bash版本项采用用户要求的单次复测。原始历史记录保留。

## 当前结果

|验证范围|普通进程|原生AC|MXC1.0.1|FinShield0.11.72|
|---|---:|---:|---:|---:|
|MSYS与Agent Shell|20/20|0/20|0/20|20/20|
|Agent组件|9/9|0/9|0/9|9/9|
|Python与Node机制|30/30|1/30|0/30|30/30|
|初始化诊断|6/6|3/6|0/6|6/6|
|Python通道|4/4|2/4|0/4|4/4|
|合计|69/69|6/69|0/69|69/69|

数字表示完成约定功能及身份条件的检查项。预期错误、非零退出、超时处理和取消案例按各自判据验收。MXC四种Python通道没有返回单独结果，明确标记为未取得结果；入口失败和超时不能据此定位成某个函数本身失败。

## 版本与准备条件

|项目|条件|
|---|---|
|Windows|11 23H2, build 22631|
|FinShield|0.11.72|
|MXC|Official SDK 1.0.1; appcontainer-dacl|
|CodeBuddy|CLI 2.187.0; DeepSeek API; deepseek-flash|
|Hermes|v0.23.5|
|AgentScope / DSH / OpenCode|2.0.12 / 0.2.2-rc.5 / 1.19.6|
|Python / Node.js|CPython 3.14.7; existing Agent environments and initialization diagnostics use Python 3.12.10 / Node.js 24.22.1|
|Git package|2.56.1+1|

普通进程、原生AC与MXC使用原版MSYS DLL；FinShield使用同版本Git包及已发布兼容DLL。原版DLL的SHA-256为2a89b7c31b323c42e2fb37900af087aeb27417694e630a210bc75b0369410bc7；兼容DLL为0ccbad23f894636d1644704396e943b8e3fa95c40680007fb4ef28a514b18b49。兼容运行时来源关联[MSYS上游适配](https://github.com/git-for-windows/msys2-runtime/pull/148)及固定提交903a8450767c9a4b6b66c7bca5443a608f16940a。

原生AC使用既有零能力实验身份及目录授权。MXC已经准备Node目录读执行权限，没有执行额外的盘符根目录和NUL授权。FinShield使用既有有效配置。各组并非等价安全策略，表中比较的是这些固定条件下的功能结果。

## MSYS与Agent Shell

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

## Agent组件 {#agent-components}

|案例|普通进程|原生AC|MXC|FinShield|
|---|---|---|---|---|
|`agent.agentscope-command`|通过|失败|超时|通过|
|`agent.agentscope-mcp`|通过|失败|超时|通过|
|`agent.hermes-terminal`|通过|超时|超时|通过|
|`agent.hermes-long-lived`|通过|超时|超时|通过|
|`agent.dsh-host`|通过|入口失败|超时|通过|
|`agent.dsh-powershell`|通过|入口失败|超时|通过|
|`agent.dsh-bash`|通过|入口失败|超时|通过|
|`agent.opencode-shell`|通过|入口失败|超时|通过|
|`agent.opencode-mcp`|通过|入口失败|超时|通过|

## Python与Node机制

|案例|普通进程|原生AC|MXC|FinShield|
|---|---|---|---|---|
|`python.popen-pipe`|通过|失败|超时（身份未确认）|通过|
|`python.popen-merged`|通过|失败|超时（身份未确认）|通过|
|`python.popen-inherit`|通过|失败|超时（身份未确认）|通过|
|`python.popen-ignore`|通过|失败|超时（身份未确认）|通过|
|`python.asyncio-exec`|通过|失败|超时（身份未确认）|通过|
|`python.asyncio-shell`|通过|失败|超时（身份未确认）|通过|
|`python.duplex`|通过|通过|超时（身份未确认）|通过|
|`python.stream`|通过|失败|超时（身份未确认）|通过|
|`python.bulk`|通过|失败|超时（身份未确认）|通过|
|`python.multiprocessing`|通过|失败|超时（身份未确认）|通过|
|`python.nested-cmd`|通过|失败|超时（身份未确认）|通过|
|`python.nested-pwsh`|通过|失败|超时（身份未确认）|通过|
|`python.nested-bash`|通过|失败|超时（身份未确认）|通过|
|`python.cross-node`|通过|失败|超时（身份未确认）|通过|
|`python.missing-program`|通过|失败|超时（身份未确认）|通过|
|`python.nonzero-exit`|通过|失败|超时（身份未确认）|通过|
|`python.timeout`|通过|失败|超时（身份未确认）|通过|
|`python.cancel`|通过|失败|超时（身份未确认）|通过|
|`node.spawn-pipe`|通过|入口失败|超时（身份未确认）|通过|
|`node.spawn-inherit`|通过|入口失败|超时（身份未确认）|通过|
|`node.spawn-ignore`|通过|入口失败|超时（身份未确认）|通过|
|`node.exec`|通过|入口失败|超时（身份未确认）|通过|
|`node.exec-file`|通过|入口失败|超时（身份未确认）|通过|
|`node.fork-ipc`|通过|入口失败|超时（身份未确认）|通过|
|`node.duplex`|通过|入口失败|超时（身份未确认）|通过|
|`node.stream`|通过|入口失败|超时（身份未确认）|通过|
|`node.bulk`|通过|入口失败|超时（身份未确认）|通过|
|`node.cross-python`|通过|入口失败|超时（身份未确认）|通过|
|`node.missing-program`|通过|入口失败|超时（身份未确认）|通过|
|`node.nonzero-exit`|通过|入口失败|超时（身份未确认）|通过|

## 初始化诊断

|案例|普通进程|原生AC|MXC|FinShield|
|---|---|---|---|---|
|`diagnostic.node-eval-inherit`|通过|通过|超时（身份未确认）|通过|
|`diagnostic.node-eval-pipe`|通过|超时|超时（身份未确认）|通过|
|`diagnostic.node-eval-ipc`|通过|超时|超时（身份未确认）|通过|
|`diagnostic.bootstrap-event-loop`|通过|通过|超时（身份未确认）|通过|
|`diagnostic.bootstrap-socketpair`|通过|通过|超时（身份未确认）|通过|
|`diagnostic.bootstrap-asyncio-pipe`|通过|失败|超时（身份未确认）|通过|

## Python通道

|案例|普通进程|原生AC|MXC|FinShield|
|---|---|---|---|---|
|`channel.nul`|通过|失败|未取得通道结果（身份未确认）|通过|
|`channel.anonymous`|通过|通过|未取得通道结果（身份未确认）|通过|
|`channel.named-global`|通过|失败|未取得通道结果（身份未确认）|通过|
|`channel.named-local`|通过|通过|未取得通道结果（身份未确认）|通过|

## MSYS启动定位 {#msys-startup-diagnostic}

另一组定位使用系统Git2.51.0原版MSYS及相同MXC SDK。Node读执行权限准备后，实际Bash已观察到AC身份，stderr记录：

~~~text
*** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-1888ae32e00d56aa): 0xC0000022
~~~

这是Git2.51.0定位组的错误，不替代Git2.56.1+1矩阵中缺少的启动证据。该组外部15秒超时后终止。

## 复测与证据范围

FinShield首轮并行采集曾有一次Bash版本查询返回0xC0000142。后续五次独立查询均通过；用户要求的最新单次复测约0.344秒、退出0、版本输出正确且AC身份匹配，脚本、关键运行时和有效配置摘要未变。当前版本项已更新为通过，历史异常保留，尚未确认具体原因。

CodeBuddy由模型实际调用一次Bash工具，独立结果文件与工作目录符合预期。Hermes Shell及其余九个组件入口不经过模型。MCP仅验证初始化、发现和关闭，不含工具调用；WorkBuddy桌面版和全部安全资源边界没有在本轮验收。

普通进程、原生AC、FinShield完成记录确认23509项完整冻结输入未变；MXC读取路径收敛组检查58项原始探针、副本、配置与关键运行文件，并锚定旧完整清单摘要。主机准备、SDK启动和目标执行均包含在外围超时内；强制结束不能证明SDK临时权限已正常清理。测试脚本未修改，未为翻译重新执行实验。

[完整逐项CSV](https://github.com/finogeeks/finsafe/blob/main/examples/msys-git-bash/RESULTS-2026-11-30-FOUR-ENVIRONMENTS.csv) · [公开脚本与历史记录](https://github.com/finogeeks/finsafe/tree/main/examples/msys-git-bash)
