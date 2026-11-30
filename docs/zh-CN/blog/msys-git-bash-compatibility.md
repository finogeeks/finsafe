# FinShield如何让GitBash在Windows沙箱中正常工作

[English](../../en/blog/msys-git-bash-compatibility.md) · [上一篇：Agent工具链与AppContainer](appcontainer-child-processes.md) · [技术博客](README.md)

<p class="blog-meta">实测文章 · Windows执行隔离 · 2026-11-30</p>

## 1 Windows有cmd和PowerShell，Agent为什么还要用GitBash？

WorkBuddy、Hermes在Windows上执行任务时，都会用到GitBash。你让Agent整理资料、处理表格或运行项目，它可能先写一段Shell命令，再通过GitBash启动Python、Node.js和其他工具。Hermes官方明确说明，其终端工具在Windows上通过GitBash执行命令，以便沿用已有的跨平台工具；WorkBuddy相关的CodeBuddy工具链也推荐安装GitBash，并支持指定Bash路径。[Hermes的Windows执行说明](https://hermes-agent.nousresearch.com/docs/user-guide/windows-native#how-hermes-runs-shell-commands-on-windows) · [CodeBuddy的GitBash说明](https://www.workbuddy.cn/docs/cli/troubleshooting)

读到这里，你可能会疑惑：Windows已经有命令行，为什么还要再装一个Bash？我们先区分几种常见选择：

|执行环境|它提供什么|Agent使用时需要考虑什么|
|---|---|---|
|cmd|Windows传统命令解释器，执行批处理和原生程序|命令语法、引号与变量写法和Bash不同|
|PowerShell|面向Windows管理的Shell，管道可以传递对象|适合系统管理，但Bash脚本通常需要改写|
|GitBash|Git for Windows提供的Bash及一组Unix工具|便于复用Shell脚本，同时调用本机Windows程序|
|WSL中的Bash|Linux环境中的Bash与工具链|需要处理Linux与Windows之间的路径、环境和工具差异|

**Agent选择GitBash，很大程度上是为了复用现成的命令和脚本。** 例如，`printf`生成文字，`tr`转换大小写，`cat`读取文件，`|`把一个程序的输出交给下一个程序，`>`把结果写入文件。这些组合在Linux和macOS工具链中很常见。GitBash让Agent在Windows上也能使用这些写法，再从同一条执行链启动本机Python或Node.js。[Git for Windows对GitBash的介绍](https://gitforwindows.org/)

GitBash虽然带着“Git”这个名字，但这里用到的是它提供的Bash命令执行环境，与Git的代码版本管理功能无关。Agent通过它整理文件、处理数据、启动Python或Node.js，完成各种日常任务。**我们要验证的是：把Agent放进Windows沙箱后，这些原本能正常运行的命令，能否继续执行，并把结果返回给Agent。**

## 2 为什么一个Bash，也会遇到AppContainer兼容问题？

[上一篇文章](appcontainer-child-processes.md)讨论了Python和Node.js的子进程调用。FinShield选择AppContainer，简称AC，作为Windows防护的基础，是为了在本机运行现有工具的同时，让操作系统按进程身份检查资源访问。把Agent及其工具放进这个权限边界，既要限制它们访问未授权资源，也要让授权任务依赖的执行机制正常工作。

GitBash又多了一层需要兼容的运行时。Bash看到的是熟悉的Unix命令、路径和进程行为，底下执行的却是Windows程序。MSYS运行时负责衔接这些差异，包括共享状态、进程创建及工具间的协作。**因此，允许读取`bash.exe`，不等于已经满足了Bash初始化及后续执行所需的全部条件。**

其中一个具体障碍是Windows命名对象。MSYS会创建供进程协作使用的对象目录；原版运行时中的部分调用使用全局名称空间，而AC对这些对象的访问也有约束。这类对象目录不是磁盘上的普通文件夹，给实验目录增加文件读写权限，不能直接解决名称空间访问问题。微软MXC的公开问题及MSYS上游的适配说明，都记录了这条初始化路径。[MXC问题1061](https://github.com/microsoft/mxc/issues/1061) · [MSYS的AppContainer适配说明](https://github.com/git-for-windows/msys2-runtime/pull/148)

接下来，我们先运行最简单的Bash命令，再检查子Shell、管道、文件操作和Python／Node.js互调，最后进入Agent的实际Shell入口。普通进程用于确认脚本能够工作，原生AC、微软MXC和FinShield用于比较受限环境下的结果。

## 3 先从最简单的Bash调用测起

先把Agent、模型和业务任务放到一边，只测试一件基础的事：**启动Bash，让它执行一条命令，取得输出，再确认它正常退出。** 随后再加入管道、文件读写和Python／Node.js调用，看看问题发生在启动、命令执行，还是结果返回阶段。

### 3.1 Bash启动：查询版本就遇到了拒绝访问

第一个案例执行`bash.exe --version`，只要求Bash输出版本并退出。接着，我们用内建命令`printf`打印一行文字，连外部工具都不需要启动。下面两条命令分别测试：

```bash
bash.exe --version
bash.exe --noprofile --norc -c "printf 'BUILTIN_OK\n'"
```

`--noprofile --norc`表示不加载个人Shell启动脚本，让这个案例只依赖Bash本身。普通进程中的版本查询正常返回，但在原生AC中，两项都没有取得预期输出，stderr出现相同的初始化错误。错误内容如下所示：

```text
*** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-2013b3eca82edb8a): 0xC0000022
```

这里的`NtCreateDirectoryObject`不是在磁盘上新建文件夹，而是在Windows命名对象空间中创建目录，供MSYS运行时组织进程间共享的对象。`0xC0000022`表示拒绝访问：原版MSYS尝试在全局名称空间下创建这个目录，AC身份没有取得所需访问权。**Bash还没执行到那行printf，就已经停在了运行时初始化。** 所以，即使命令没有读写任何业务文件，仍然会遇到兼容问题。

### 3.2 管道与重定向：常用命令也被挡在了初始化阶段

接着，我们检查Agent经常使用的命令组合。管道案例先由`printf`输出小写文字，再交给外部程序`tr`转成大写，要求父进程最终收到`PIPELINE_OK`：

```bash
printf 'pipeline_ok\n' | /usr/bin/tr a-z A-Z
```

重定向案例则把文字写入文件，由`cat`通过stdin读回，同时向stderr输出另一条标记。它同时检查文件内容、标准输入、标准输出和错误输出：

```bash
printf 'REDIRECT_OK\n' > redirected.txt
/usr/bin/cat < redirected.txt
printf 'STDERR_OK\n' >&2
```

普通进程中，两项均完成预期流程。按输出流整理的结果如下：

```text
管道案例：
  stdout: PIPELINE_OK
  returncode: 0

重定向案例：
  stdout: REDIRECT_OK
  stderr: STDERR_OK
  redirected.txt内容: REDIRECT_OK
  returncode: 0
```

原生AC中，两项都再次记录了前面的`NtCreateDirectoryObject`拒绝访问，没有取得这些业务输出，重定向案例也没有生成符合要求的文件内容。失败仍发生在Bash初始化，尚未验证到`tr`转换或`cat`读文件这一步。**这些看起来不同的命令，共同依赖同一套MSYS运行时先正常启动。**

我们也逐项运行了外部命令、子Shell、命令替换、后台任务与等待、嵌套Bash、环境变量、条件执行、预期非零退出，以及空格与中文路径、工作目录检查。直接启动Bash的16项案例在普通进程中全部通过，原生AC中均未完成约定流程。

### 3.3 Python启动Bash：子进程仍停在MSYS初始化

实际Agent通常由自己的运行时启动Shell，再采集输出。Python案例因此不直接执行一份复杂脚本，只让Bash打印`INTEROP_OK`。核心调用如下：

```python
import os
import subprocess

p = subprocess.run(
    [
        os.environ["MSYS_LAB_BASH"],
        "--noprofile", "--norc", "-c",
        "printf 'INTEROP_OK\\n'",
    ],
    capture_output=True,
    timeout=12,
)
```

`MSYS_LAB_BASH`指向固定的Bash程序，`capture_output=True`把stdout和stderr接回Python，`timeout=12`限制这次调用的等待时间。普通进程中，Python取得`INTEROP_OK`，子进程退出码为0。原生AC中没有取得该标记，stderr里已经出现Bash进程的初始化错误，仍是：

```text
NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-2013b3eca82edb8a): 0xC0000022
```

这次调用已经走到了Bash，换一个父进程没有消除MSYS对命名对象的访问需求。对Agent而言，Python能够开始执行，只说明执行链的前一段可以工作；它调用的Shell及后续工具，也需要分别满足运行条件。

### 3.4 Node.js启动Bash：还没进入调用，先在文件入口失败

Node.js案例使用`child_process.spawn()`启动同一份Bash，通过pipe接回输出。下面保留启动与输出采集的核心代码：

```javascript
import { spawn } from 'node:child_process';

const child = spawn(
  process.env.MSYS_LAB_BASH,
  ['--noprofile', '--norc', '-c', "printf 'INTEROP_OK\\n'"],
  { stdio: ['ignore', 'pipe', 'pipe'] },
);
child.stdout.pipe(process.stdout);
child.stderr.pipe(process.stderr);
```

普通进程中的案例同样取得`INTEROP_OK`并正常退出。但在原生AC中，Node尚未进入这段代码，就先在入口文件的路径解析阶段失败。实际错误为：

```text
Error: EPERM: operation not permitted, lstat 'D:\'
```

`lstat`用于检查路径元数据。这里被拒绝的是盘符根路径检查，Bash调用尚未发生。它与前面的MSYS初始化错误处于不同阶段：Python调用已经到达Bash，Node这一项则先被挡在父运行时的文件入口。

把这两项互调与前面的16项直接调用放在一起，普通进程18项全部通过，原生AC18项均未完成约定流程。前面的测试之所以从最小命令开始，就是要把这些失败阶段拆开：父运行时能否加载、Bash能否初始化、命令能否执行、结果能否返回，都会影响Agent的日常工具调用。下一章，我们再用微软MXC作对照，看看它是否处理好了这些路径。

## 4 换成微软MXC，GitBash能正常运行吗？

原生AC中，Bash在初始化时就遇到了拒绝访问。微软自己的隔离执行方案是否已经处理好了这个问题？我们使用[Microsoft eXecution Container（MXC）](https://github.com/microsoft/mxc)官方SDK1.0.1，重复前面的18项Bash基础与互调案例。**这18项均未通过，全部超时。**

### 4.1 最小启动：查询版本也没有正常返回

首先仍然只执行最简单的版本查询：

```bash
bash.exe --version
```

这条命令在普通进程中能够输出版本并正常退出，但交给MXC运行后，没有取得版本输出，约15.3秒后由外部看门狗终止。Git2.56.1+1原版运行时组的采集记录节选如下：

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

随后测试内建命令、外部工具、子Shell、命令替换、管道、重定向、后台等待、路径与环境变量，以及Python／Node.js互调。**这18项基础案例全部超时，没有完成预期的输出、文件和退出检查。** 从最小启动到组合命令，本轮MXC都没有取得通过结果。

### 4.2 MSYS初始化：命名对象访问仍被拒绝

我们还用系统Git2.51.0的原版运行时做过启动定位。准备好Node目录的读执行权限后，MXC实际创建了Bash，并观察到了AC身份；但Bash没有输出版本，stderr出现以下错误：

```text
*** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-1888ae32e00d56aa): 0xC0000022
```

完成Node的读执行权限准备后，MXC能够创建AC进程，但MSYS仍在创建全局命名对象目录时被拒绝，与原生AC的失败位置一致。**进程创建成功，后续运行时初始化仍未完成。** 微软MXC的公开问题和MSYS上游的适配工作也记录了同类问题，涉及命名对象的名称空间和访问权限。[实验记录](../reference/msys-git-bash-experiments.md#msys-startup-diagnostic) · [MXC公开问题](https://github.com/microsoft/mxc/issues/1061) · [MSYS上游适配](https://github.com/git-for-windows/msys2-runtime/pull/148)

从最小启动到组合命令，本轮MXC没有完成这18项基础调用。接下来，我们看FinShield如何兼容这些执行路径，再把已经介绍清楚的命令组合交给Agent运行。

## 5 FinShield：让现有GitBash脚本和Agent入口完成执行

### 5.1 同样查询版本，这次正常返回

FinShield为GitBash编写了兼容DLL，解决MSYS运行时在AC环境中的兼容问题，让原有Shell命令和脚本能够正常执行。

下面省略机器上的绝对路径，三个变量分别指向固定FinShield程序、有效配置和准备后的Bash：

```powershell
& $finshield run --yaml-path $policy --stdio pipe-inherit -- `
  $bash --version
```

最新单次复测正常返回，stdout第一行为：

```text
GNU bash, version 5.3.15(2)-release (x86_64-pc-cygwin)
```

退出码为0，耗时约0.34秒，固定Bash映像的AC身份也符合预期。结合其他已完成的有效记录，FinShield的18项Bash基础与互调案例全部通过，覆盖前面测试的子Shell、命令替换、管道、重定向、后台等待、路径和跨运行时调用。

### 5.2 把几种机制连起来，再交给Agent

单项命令能运行后，还要验证它们组合起来能否完成一件事。CodeBuddy和Hermes使用同一份固定脚本，其核心内容如下：

```bash
set -euo pipefail

printf 'agent-pipeline-ok\n' | /usr/bin/tr a-z A-Z > agent-result.txt
test "$(/usr/bin/cat agent-result.txt)" = AGENT-PIPELINE-OK
"$MSYS_LAB_PYTHON" -c "print('PYTHON_FROM_AGENT_OK')" >> agent-result.txt
pwd -W > agent-cwd.txt
printf 'MSYS_AGENT_OK\n' >> agent-result.txt
/usr/bin/cat agent-result.txt
```

第一步通过管道把文字转为大写，再重定向到文件；第二步读回文件并检查内容；第三步从Bash启动固定Python，把输出追加到同一文件；最后记录工作目录、写入完成标记，再把结果返回给父进程。`set -euo pipefail`使前面的执行错误能够反映到脚本结果中。**这个脚本同时检查了命令组合、文件读写、跨运行时调用和结果回传。**

两组在FinShield下都取得了以下输出，结果文件内容也一致：

```text
AGENT-PIPELINE-OK
PYTHON_FROM_AGENT_OK
MSYS_AGENT_OK
```

### 5.3 WorkBuddy内核CodeBuddy：由模型发起Bash工具调用

**CodeBuddy是WorkBuddy的执行内核。** 本次使用CodeBuddy CLI2.187.0，让模型通过Bash执行前面的固定脚本。提示要求它只调用一次Bash，不改命令、不安装软件，也不自行修复。验证时，我们检查结构化工具调用、工具结果、独立结果文件和实际工作目录。

同一任务在MXC下没有走到Bash工具调用：Node加载CodeBuddy的CLI文件入口时，先报`EPERM: operation not permitted, lstat 'D:\'`。在FinShield下，日志则记录了模型实际发起一次`Bash`调用，命令与固定提示一致。工具结果按字段整理如下：

```text
Stdout:
AGENT-PIPELINE-OK
PYTHON_FROM_AGENT_OK
MSYS_AGENT_OK

Stderr: (empty)
Exit Code: 0
is_error: false
```

CLI最终结果为`subtype=success`，独立文件与工作目录检查均通过，实际Bash进程保持AC身份。**这里验证的是Agent确实调用了Bash，Bash确实完成了脚本，结果也确实回到了Agent。**

### 5.4 Hermes：沿用发行版的真实Shell实现

Hermes这一项使用公开v0.23.5的`LocalEnvironment._run_bash`，直接调用发行版执行代码。下面是核心调用，`command`指向前面的固定脚本：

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

这条路径由Hermes选择和启动Shell，再由Bash运行脚本，父进程等待输出及退出。MXC下，该入口约35.4秒超时，没有取得预期标记和结果文件。FinShield下，Hermes取得三行预期标记，退出码为0，文件与工作目录检查通过，实际Bash进程也观察到AC身份。该项验证真实Shell执行组件，不经过模型。

此外，我们还完成了九个发布代码组件入口的复核：AgentScope命令与本地MCP、Hermes终端与长驻进程、DSH Host／PowerShell／Bash，以及OpenCode Shell与本地MCP。**这九个入口在FinShield下全部完成了各自约定的执行、通信或关闭流程。** 逐项结果与各入口的验证范围见[完整记录](../reference/msys-git-bash-experiments.md#agent-components)。

## 6 对照结果：Shell能工作，工具仍受权限控制

把20项GitBash相关案例按实际用途展开，四个环境的当前结果如下。表内数字为完成约定流程的数量，包含输出、文件、退出状态及相应身份检查：

|案例范围|普通进程|原生AC|MXC1.0.1|FinShield0.11.72|
|---|---:|---:|---:|---:|
|版本查询、内建命令|2/2|0/2|0/2|2/2|
|外部命令、子Shell、命令替换、管道、后台等待|5/5|0/5|0/5|5/5|
|重定向、空格与中文路径、工作目录|3/3|0/3|0/3|3/3|
|嵌套Bash、环境变量传递|2/2|0/2|0/2|2/2|
|预期非零退出、条件执行|2/2|0/2|0/2|2/2|
|Bash调用Python、Bash调用Node.js|2/2|0/2|0/2|2/2|
|Python调用Bash、Node.js调用Bash|2/2|0/2|0/2|2/2|
|CodeBuddy真实Bash工具任务|1/1|0/1|0/1|1/1|
|Hermes真实Shell组件|1/1|0/1|0/1|1/1|
|合计|20/20|0/20|0/20|20/20|

原生AC的直接Bash调用遇到MSYS初始化拒绝访问，部分父运行时入口还会更早失败；MXC组没有完成这20项流程，超时与入口错误均在记录中分别列明。FinShield完成了全部20项，CodeBuddy和Hermes也沿原有执行路径取得了工具结果。

我们还复核了Python／Node.js机制、其他Agent入口及通道诊断。当前各项有效记录的汇总为：

|验证范围|普通进程|原生AC|MXC1.0.1|FinShield0.11.72|
|---|---:|---:|---:|---:|
|GitBash相关案例|20/20|0/20|0/20|20/20|
|Agent组件入口|9/9|0/9|0/9|9/9|
|Python／Node.js机制|30/30|1/30|0/30|30/30|
|初始化诊断|6/6|3/6|0/6|6/6|
|Python通道检查|4/4|2/4|0/4|4/4|
|合计|69/69|6/69|0/69|69/69|

在FinShield下，Agent可以继续通过GitBash执行命令、组合管道、读写授权文件，并调用Python或Node.js。CodeBuddy和Hermes也完成了各自的执行流程，取得预期输出和结果文件。**这次验证的69项检查均已通过，原有工具链能够在AC中正常工作。** 逐项结果和原始报错见[完整实验记录](../reference/msys-git-bash-experiments.md)。

**任务能够完成，程序的权限也仍然受到控制。** 被测工具保留了AC身份，继续在FinShield的权限限制下工作。例如，用户授权Agent读取表格、生成报告，这份授权不应同时允许它录音、截取桌面、干扰其他窗口、修改系统设置，或读取和删除其他未授权文件。Safety的对照实测覆盖了这些风险，展示了FinShield对隐私、桌面操作、系统和数据的实际防护效果。[隐私防护](https://safety.finaios.ai/privacy/) · [桌面防护](https://safety.finaios.ai/interaction/) · [系统防护](https://safety.finaios.ai/agents/dsh/) · [数据防护](https://safety.finaios.ai/data/)
