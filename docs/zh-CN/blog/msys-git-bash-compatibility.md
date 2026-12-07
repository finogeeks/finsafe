# Git Bash 与 AppContainer：MSYS 兼容性实测

[English](../../en/blog/msys-git-bash-compatibility.md) · [上一篇：Agent 工具链与 AppContainer](appcontainer-child-processes.md) · [技术博客](README.md)

<p class="blog-meta">实测文章 · Windows 执行隔离 · 2026-11-30</p>

在本次 Windows 对照实验中，原版 Git Bash 在原生 AppContainer 下连版本查询都未能完成：MSYS 初始化时创建命名对象目录被拒绝。FinShield 0.11.72 配合已发布的兼容 DLL，完成了 18 项 Bash 基础与互调案例，以及 CodeBuddy 和 Hermes 的两条 Shell 路径。结果对应下文的固定版本和配置，包含一次失败后的复测记录。

<span id="finshield如何让gitbash在windows沙箱中正常工作"></span>

<span id="1-windows有cmd和powershellagent为什么还要用gitbash"></span>

<span id="2-为什么一个bash也会遇到appcontainer兼容问题"></span>

## 1 Agent 的 Shell 调用为什么依赖 MSYS

Git Bash 提供 Bash 和一组 Unix 工具，让 Windows 上的脚本也能使用管道、重定向、命令替换等组合。Hermes 的终端工具在 Windows 上通过 Git Bash 执行命令；WorkBuddy 相关的 CodeBuddy 工具链也推荐安装 Git Bash，并支持指定 Bash 路径。[Hermes Windows 执行说明](https://hermes-agent.nousresearch.com/docs/user-guide/windows-native#how-hermes-runs-shell-commands-on-windows) · [CodeBuddy Git Bash 说明](https://www.workbuddy.cn/docs/cli/troubleshooting) · [Git for Windows 介绍](https://gitforwindows.org/)

这些程序实际运行在 Windows 上。MSYS 负责衔接 Unix 风格的路径、进程行为和进程间协作。它需要创建供多个进程共享的 Windows 命名对象；原版运行时中的部分调用使用全局名称空间。AppContainer（AC）会检查这些对象的访问权限，因此即使 `bash.exe` 可读、工作目录可写，运行时仍可能无法初始化。

这类对象目录不是磁盘文件夹。给脚本目录增加文件权限，不能直接解决对象名称空间的访问问题。[MXC 问题 1061](https://github.com/microsoft/mxc/issues/1061)和 [MSYS 上游适配](https://github.com/git-for-windows/msys2-runtime/pull/148)记录了这条路径。[上一篇文章](appcontainer-child-processes.md)讨论的 Python、Node.js 子进程问题，也说明执行程序还依赖文件权限之外的通信和初始化条件。

## 2 版本、运行时与对照条件

本次记录采集于 2026 年 11 月 30 日。普通进程先验证脚本本身能工作，再比较三个受限环境。

| 项目 | 本次条件 |
| --- | --- |
| Windows | 11 23H2，build 22631 |
| Git 包 | 2.56.1+1 |
| FinShield | 0.11.72，既有有效配置与已发布兼容 DLL |
| MXC | [官方 SDK](https://github.com/microsoft/mxc) 1.0.1，appcontainer-dacl 后端 |
| CodeBuddy | CLI 2.187.0，DeepSeek API，deepseek-flash |
| Hermes | v0.23.5 |
| 其他组件 | AgentScope 2.0.12、DSH 0.2.2-rc.5、OpenCode 1.19.6 |
| Python／Node.js | CPython 3.14.7；已有 Agent 环境及初始化诊断使用 Python 3.12.10；Node.js 24.22.1 |

普通进程、原生 AC 和 MXC 组使用原版 MSYS DLL；FinShield 组使用**同版本 Git 包和兼容 DLL**。兼容运行时的来源关联上述 MSYS 上游适配及固定提交 `903a8450767c9a4b6b66c7bca5443a608f16940a`，两种 DLL 的完整 SHA-256 保存在[实验记录](../reference/msys-git-bash-experiments.md)。因此，这不是只改变启动器、保持所有运行文件相同的实验。

各组授权也不同：原生 AC 使用既有零能力实验身份和目录授权；MXC 已准备 Node 目录的读执行权限，没有额外授权盘符根目录与 NUL；FinShield 使用既有有效配置。下面比较这些条件下的功能结果，不用通过数量判断安全策略强弱。

<span id="3-先从最简单的bash调用测起"></span>

<span id="31-bash启动查询版本就遇到了拒绝访问"></span>

<span id="32-管道与重定向常用命令也被挡在了初始化阶段"></span>

<span id="33-python启动bash子进程仍停在msys初始化"></span>

<span id="34-nodejs启动bash还没进入调用先在文件入口失败"></span>

<span id="4-换成微软mxcgitbash能正常运行吗"></span>

<span id="41-最小启动查询版本也没有正常返回"></span>

<span id="42-msys初始化命名对象访问仍被拒绝"></span>

## 3 Bash 停在哪里

### 原生 AC：命令执行前的初始化错误

最小案例分别执行版本查询和内建 `printf`。后者禁用个人启动脚本，不需要启动外部工具：

```bash
bash.exe --version
bash.exe --noprofile --norc -c "printf 'BUILTIN_OK\n'"
```

普通进程中，两项都得到预期输出。原生 AC 中，两项的 stderr 都记录了 MSYS 初始化错误：

```text
*** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-2013b3eca82edb8a): 0xC0000022
```

`NtCreateDirectoryObject` 在 Windows 对象名称空间中创建目录，`0xC0000022` 表示拒绝访问。Bash 还没有执行 `printf`，就已经停在这一步。

管道和重定向案例也被同一个初始化错误挡住。例如下面的管道在普通进程中输出 `PIPELINE_OK`，原生 AC 中没有执行到 `tr`：

```bash
printf 'pipeline_ok\n' | /usr/bin/tr a-z A-Z
```

16 项直接 Bash 案例覆盖版本、内建与外部命令、子 Shell、命令替换、管道、重定向、后台等待、嵌套调用、环境变量、条件执行、预期非零退出和路径处理。它们在普通进程中全部通过，在原生 AC 中均未完成约定流程。详细输出和逐项判据见实验记录。

### 父运行时也可能先失败

Python 启动固定 Bash、要求其打印 `INTEROP_OK` 时，原生 AC 组进入了 Bash，但仍遇到上述 MSYS 错误。Node.js 调用同一个 Bash 的案例则更早失败，尚未执行 `child_process.spawn()`，文件入口加载就返回：

```text
Error: EPERM: operation not permitted, lstat 'D:\'
```

这个错误来自盘符根目录的元数据检查，不能归因于 Bash 初始化。加入这两项互调后，普通进程完成 18/18 项，原生 AC 完成 0/18 项；未通过原因需要按执行阶段区分。

### MXC：主矩阵超时与另一组定位证据

在 Git 2.56.1+1 的主矩阵中，MXC 的 18 项 Bash 基础与互调案例全部超时。版本查询的记录节选如下：

```json
{
  "id": "bash.version",
  "timed_out": true,
  "elapsed_seconds": 15.328,
  "problems": [
    "timeout",
    "unexpected exit: 1",
    "missing stdout marker: GNU bash",
    "fixed Git Bash executable not observed"
  ]
}
```

这次查询没有观测到固定 Bash 映像，不能据此断定它已经进入 MSYS。外围超时包含主机准备、SDK 启动和目标执行，也不是 Bash 自身耗时的测量。

另一组启动定位使用系统 **Git 2.51.0** 的原版运行时。准备 Node 目录读执行权限后，MXC 创建了 Bash，并观察到 AC 身份；stderr 随后记录：

```text
*** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-1888ae32e00d56aa): 0xC0000022
```

这组证据把失败定位到 MSYS 命名对象初始化，但不能补作 Git 2.56.1+1 主矩阵缺失的启动证据。该定位组也在外部 15 秒超时后终止，详见[MSYS 启动定位](../reference/msys-git-bash-experiments.md#msys-startup-diagnostic)。

<span id="5-finshield让现有gitbash脚本和agent入口完成执行"></span>

<span id="51-同样查询版本这次正常返回"></span>

## 4 兼容 DLL 组的结果与复测

FinShield 组使用已发布的 MSYS 兼容 DLL，让现有 Shell 脚本在 AC 环境中执行。本次记录能确认所用运行时、输出和进程身份，展示的是整套配置的执行效果，不能逐项确定每个适配修改分别解决了哪些失败。

下面是实验中版本查询的调用形式，省略本机绝对路径。变量分别指向固定的 FinShield 程序、有效配置和准备后的 Bash：

```powershell
& $finshield run --yaml-path $policy --stdio pipe-inherit -- `
  $bash --version
```

最新单次复测退出码为 0，耗时约 0.344 秒，并观察到固定 Bash 映像的 AC 身份。stdout 第一行为：

```text
GNU bash, version 5.3.15(2)-release (x86_64-pc-cygwin)
```

**这项查询曾出现过异常。** 首轮并行采集有一次返回 `0xC0000142`；后续五次独立查询均通过，之后的单次复测也通过。脚本、关键运行时和有效配置摘要未变，具体异常原因尚未确认。当前汇总采用每项最新有效记录，保留历史失败，不把它描述为一次全通过的连续运行。

在这一统计口径下，FinShield 完成了 18/18 项 Bash 基础与互调案例，包括原生 AC 组未完成的管道、重定向和跨运行时调用。

<span id="52-把几种机制连起来再交给agent"></span>

<span id="53-workbuddy内核codebuddy由模型发起bash工具调用"></span>

<span id="54-hermes沿用发行版的真实shell实现"></span>

## 5 CodeBuddy 与 Hermes 执行了什么

两条 Shell 路径使用同一份固定脚本：通过管道转换文字，写入并读回文件，再从 Bash 调用固定 Python，最后记录工作目录并返回标记。

```bash
set -euo pipefail

printf 'agent-pipeline-ok\n' | /usr/bin/tr a-z A-Z > agent-result.txt
test "$(/usr/bin/cat agent-result.txt)" = AGENT-PIPELINE-OK
"$MSYS_LAB_PYTHON" -c "print('PYTHON_FROM_AGENT_OK')" >> agent-result.txt
pwd -W > agent-cwd.txt
printf 'MSYS_AGENT_OK\n' >> agent-result.txt
/usr/bin/cat agent-result.txt
```

FinShield 下两条路径都返回以下内容，独立结果文件也与之相符：

```text
AGENT-PIPELINE-OK
PYTHON_FROM_AGENT_OK
MSYS_AGENT_OK
```

### CodeBuddy：模型调用一次 Bash 工具

CodeBuddy 是 WorkBuddy 的执行内核，本次测试对象是 **CodeBuddy CLI 2.187.0**。提示要求模型只调用一次 Bash 执行固定脚本，不改命令、不安装软件、不自行修复。

FinShield 日志记录了一次与提示一致的 `Bash` 调用。工具 stderr 为空、退出码为 0、`is_error: false`；CLI 最终结果为 `subtype=success`。独立文件、工作目录和实际 Bash 的 AC 身份检查均符合预期。MXC 组则在 Node 加载 CLI 文件入口时返回前述 `lstat 'D:\'` 错误，没有走到 Bash 工具调用。

这验证了该固定任务的模型—工具—脚本往返，不是完整 WorkBuddy 桌面版验收。

### Hermes：直接调用发布的 Shell 组件

Hermes 使用 v0.23.5 的 `LocalEnvironment._run_bash`，直接调用发行版执行代码，不经过模型。`command` 指向同一固定脚本：

```python
environment = LocalEnvironment(
    cwd=workspace,
    timeout=15,
    env={},
    persistent=False,
)
child = environment._run_bash(command, timeout=15)
stdout, stderr = child.communicate(timeout=20)
```

FinShield 组取得三行预期标记，退出码为 0，文件、工作目录与 Bash 的 AC 身份检查通过。MXC 组约 35.4 秒后超时，没有取得所需标记和结果文件。

另外九个发布代码组件入口也在 FinShield 下完成约定流程，包括 AgentScope 命令与本地 MCP、Hermes 终端与长驻进程、DSH Host／PowerShell／Bash、OpenCode Shell 与本地 MCP。这九项同样不经过模型；MCP 只覆盖初始化、发现和关闭，不包含工具调用。逐项结果见[组件记录](../reference/msys-git-bash-experiments.md#agent-components)。

<span id="6-对照结果shell能工作工具仍受权限控制"></span>

## 6 汇总结果能说明什么

18 项 Bash 基础与互调加上 CodeBuddy、Hermes 两条 Shell 路径，共 20 项。把其他组件和诊断一并列入后，当前有效记录汇总如下：

| 检查范围 | 普通进程 | 原生 AC | MXC 1.0.1 | FinShield 0.11.72 |
| --- | ---: | ---: | ---: | ---: |
| Git Bash 与 Agent Shell | 20/20 | 0/20 | 0/20 | 20/20 |
| Agent 组件入口 | 9/9 | 0/9 | 0/9 | 9/9 |
| Python／Node.js 机制 | 30/30 | 1/30 | 0/30 | 30/30 |
| 初始化诊断 | 6/6 | 3/6 | 0/6 | 6/6 |
| Python 通道 | 4/4 | 2/4 | 0/4 | 4/4 |
| 合计 | 69/69 | 6/69 | 0/69 | 69/69 |

主矩阵每个环境有 66 次调用；Python 通道诊断拆成四种通道后，按 69 个检查项统计。预期错误、非零退出、超时处理和取消案例按各自判据验收。MXC 的四种 Python 通道未返回独立结果，记为“未取得结果”，不能将表中的 0/4 理解为已经执行并定位了四种通道错误。

这些结果支持一个有限结论：在记录的配置下，FinShield 配合兼容 DLL 完成了被测 Shell 与组件流程，并观察到相应 AC 身份。AC 身份本身不能证明所有资源限制都有效；本轮没有验收全部安全边界，也没有证明强制结束后 SDK 临时权限正常清理。

完整逐项结果、历史异常和输入冻结记录见[实验记录](../reference/msys-git-bash-experiments.md)。资源防护的独立测评见 [隐私](https://safety.finaios.ai/privacy/)、[桌面](https://safety.finaios.ai/interaction/)、[系统](https://safety.finaios.ai/agents/dsh/)和[数据](https://safety.finaios.ai/data/)；这些测评使用各自记录的环境与配置。
