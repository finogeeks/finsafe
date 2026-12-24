---
pageType: article
---

<a id="git-bash-与-appcontainermsys-兼容性实测"></a>

<a id="git-bash与appcontainer"></a>

# Agent 调用 Git Bash 失败：问题出在沙箱哪里？

[English](../../en/blog/msys-git-bash-compatibility.md)

<p class="blog-meta">实测文章 · Windows 11 23H2 · 2026-11-30</p>

Agent 调用 Git Bash 失败，可能发生在命令执行之前。这组 Windows 沙箱实验中，原生 AppContainer 的 MSYS 初始化返回 `0xC0000022`；Node.js 入口还可能更早停在盘符根目录检查。MXC 主实验记录到了超时，但没有定位 Bash 内部的失败位置。

FinShield 0.11.72 使用同版本 Git 软件包、兼容 DLL 和既有配置，完成了 18 项 Bash 基础与互调案例。CodeBuddy 由模型调用 Bash 工具，Hermes 测试直接调用发布的 Shell 组件，两个入口都在 FinShield 下运行了同一份脚本。

<a id="finshield如何让gitbash在windows沙箱中正常工作"></a>
<a id="1-windows有cmd和powershellagent为什么还要用gitbash"></a>
<a id="2-为什么一个bash也会遇到appcontainer兼容问题"></a>

<a id="1-agent-的-shell-调用为什么依赖-msys"></a>

## 为什么Bash还没执行命令就会停止

Windows上的Agent也用Bash管道和重定向。Hermes通过Git Bash执行终端命令，WorkBuddy的执行内核CodeBuddy也推荐安装Git Bash，并支持指定Bash路径。[Hermes说明](https://hermes-agent.nousresearch.com/docs/user-guide/windows-native#how-hermes-runs-shell-commands-on-windows) · [CodeBuddy说明](https://www.workbuddy.cn/docs/cli/troubleshooting) · [Git for Windows](https://gitforwindows.org/)

Git Bash使用MSYS在Windows上处理Unix风格的路径、进程和进程间通信。启动时，MSYS要创建多个进程共享的Windows命名对象。AppContainer（AC）会检查它对这些对象的权限。即使磁盘上的脚本能读写，运行时也可能在这里停下。[MXC中的启动记录](https://github.com/microsoft/mxc/issues/1061) · [MSYS上游适配](https://github.com/git-for-windows/msys2-runtime/pull/148) · [Python和Node.js子进程实测](appcontainer-child-processes.md)

<a id="2-版本运行时与对照条件"></a>

实验先用普通进程确认脚本能运行，再比较三组受限进程：

| 环境 | 测试时使用的运行时和配置 |
| --- | --- |
| 普通进程、原生AC | 两组都用Git 2.56.1+1的原版MSYS DLL。原生AC沿用实验身份和目录授权，没有额外能力 |
| MXC 1.0.1 | [微软SDK](https://github.com/microsoft/mxc)使用AppContainer后端和原版DLL。Node目录已取得读、执行权限，盘符根目录与NUL没有额外授权 |
| FinShield | 使用同版本Git软件包，换上已发布的兼容DLL，并沿用既有生效配置。[实验记录](../reference/msys-git-bash-experiments.md)列出了DLL来源、哈希和各组件版本 |

<a id="3-先从最简单的bash调用测起"></a>
<a id="31-bash启动查询版本就遇到了拒绝访问"></a>
<a id="32-管道与重定向常用命令也被挡在了初始化阶段"></a>
<a id="33-python启动bash子进程仍停在msys初始化"></a>
<a id="34-nodejs启动bash还没进入调用先在文件入口失败"></a>

<a id="3-bash-停在哪里"></a>
<a id="原生-ac命令执行前的初始化错误"></a>

## 原生AC的错误出在哪里

最小案例只查询版本，或运行Bash内建的`printf`。后者跳过个人启动脚本，也不用外部工具：

```bash
bash.exe --version
bash.exe --noprofile --norc -c "printf 'BUILTIN_OK\n'"
```

普通进程返回了预期输出。原生AC的两次调用在标准错误流留下了相同的记录：

```text
*** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-2013b3eca82edb8a): 0xC0000022
```

`0xC0000022`表示拒绝访问。MSYS创建Windows命名对象目录时就失败了，此时Bash还没有执行`printf`。下面的管道在普通进程中输出`PIPELINE_OK`，原生AC没有执行到`tr`：

```bash
printf 'pipeline_ok\n' | /usr/bin/tr a-z A-Z
```

<a id="父运行时也可能先失败"></a>

16项直接调用涵盖内建和外部命令、重定向、子Shell、后台等待、路径和退出处理等。普通进程全部完成，原生AC全部未完成。再用Python和Node.js分别启动同一Bash，Python进入了Bash，但打印`INTEROP_OK`前就遇到同一错误。Node.js更早停在加载文件入口时，连`child_process.spawn()`都还没有执行：

```text
Error: EPERM: operation not permitted, lstat 'D:\'
```

这里失败的是盘符根目录的元数据检查。加上这两项互调，普通进程完成18/18项，原生AC完成0/18项

<a id="4-换成微软mxcgitbash能正常运行吗"></a>
<a id="41-最小启动查询版本也没有正常返回"></a>
<a id="42-msys初始化命名对象访问仍被拒绝"></a>

<a id="mxc主矩阵超时与另一组定位证据"></a>

## MXC的超时和启动错误来自两组实验

在Git 2.56.1+1主实验里，MXC的18项基础与互调调用全部超时。版本查询记录如下：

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

这次查询没有观察到指定的Bash进程，无法确定它是否进入MSYS。外部计时还包含主机准备和SDK启动，只看总耗时无法知道Bash自己运行了多久

另一组用的是系统Git 2.51.0的原版运行时。准备好Node目录权限后，MXC启动了Bash，实验记录到了Bash的AC身份和以下错误：

```text
*** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-1888ae32e00d56aa): 0xC0000022
```

外部看门狗在15秒后结束了调用。这个版本的错误能定位到MSYS命名对象初始化，Git 2.56.1+1那次版本查询仍只有超时记录。[两组实验对照](../reference/msys-git-bash-experiments.md#msys-startup-diagnostic)

<a id="5-finshield让现有gitbash脚本和agent入口完成执行"></a>
<a id="51-同样查询版本这次正常返回"></a>

<a id="4-兼容-dll-组的结果与复测"></a>

## FinShield组的版本查询为什么要复测

下面的命令来自使用兼容DLL的实验。变量分别指向被测FinShield程序、有效配置和准备好的Bash：

```powershell
& $finshield run --yaml-path $policy --stdio pipe-inherit -- `
  $bash --version
```

首轮并行采集中，一次版本查询返回`0xC0000142`。脚本、关键运行时和有效配置的摘要都没有改变，原因仍不清楚。后续五次独立查询均通过，最后一次单独复测也通过了。这次退出码为0，耗时约0.344秒，记录到指定Bash进程的AC身份，输出首行为：

```text
GNU bash, version 5.3.15(2)-release (x86_64-pc-cygwin)
```

实验按每项最近一次有效结果汇总。按这个口径，FinShield完成18/18项Bash基础和互调，包括管道、重定向和跨运行时调用。此前的失败仍在记录中。结果适用于这一整组运行时和授权，无法从中分辨兼容DLL的每个改动分别解决了哪个问题

<a id="52-把几种机制连起来再交给agent"></a>
<a id="53-workbuddy内核codebuddy由模型发起bash工具调用"></a>
<a id="54-hermes沿用发行版的真实shell实现"></a>

<a id="5-codebuddy-与-hermes-执行了什么"></a>

## 同一份脚本怎样经过两个Agent入口

脚本用管道转换文字，把结果写入文件再读回，并从Bash调用固定的Python。它还把工作目录写入另一个文件：

```bash
set -euo pipefail

printf 'agent-pipeline-ok\n' | /usr/bin/tr a-z A-Z > agent-result.txt
test "$(/usr/bin/cat agent-result.txt)" = AGENT-PIPELINE-OK
"$MSYS_LAB_PYTHON" -c "print('PYTHON_FROM_AGENT_OK')" >> agent-result.txt
pwd -W > agent-cwd.txt
printf 'MSYS_AGENT_OK\n' >> agent-result.txt
/usr/bin/cat agent-result.txt
```

在FinShield下，两条路径都返回以下三行，独立检查结果文件时也读到了相同内容：

```text
AGENT-PIPELINE-OK
PYTHON_FROM_AGENT_OK
MSYS_AGENT_OK
```

<a id="codebuddy模型调用一次-bash-工具"></a>

**CodeBuddy CLI 2.187.0**的提示要求DeepSeek模型只调用一次Bash，不改命令、不安装软件、不自行修复。日志中有一次符合要求的`Bash`调用，标准错误流为空，退出码为0，`is_error`为`false`，CLI返回`subtype=success`。结果文件、工作目录和实际Bash的AC身份均符合预期

MXC在Node加载CLI入口时就遇到了盘符错误。CodeBuddy任务覆盖一次模型到工具再到脚本的往返，完整WorkBuddy桌面操作还要单独检查

<a id="hermes直接调用发布的-shell-组件"></a>

在**Hermes v0.23.5**中，实验直接调用发行版的`LocalEnvironment._run_bash`，`command`指向同一份脚本。这条路径没有调用模型：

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

FinShield组取得了预期的三行输出，退出码为0，文件、工作目录和Bash的AC身份检查均通过。MXC约35.4秒后超时，缺少预期标记与结果文件

<a id="6-对照结果shell能工作工具仍受权限控制"></a>

<a id="6-汇总结果能说明什么"></a>

> **限制**
>
> - 18项Bash案例加上这两条路径，共20项。另有9个发布组件入口直接运行了代码，其中MCP只完成初始化、发现和关闭。详见[各组件的结果](../reference/msys-git-bash-experiments.md#agent-components)
> - 每组66次调用中的Python通道诊断拆成四项，共69项检查。普通进程和FinShield各完成69项，原生AC完成6项，MXC完成0项。错误、非零退出、超时和取消按各自的预期结果判定。MXC四个Python通道都没有返回单项结果
> - 观察到AC身份只说明进程在相应身份下运行。各项资源限制、强制结束后SDK临时权限的清理，都要单独检查。详见[完整实验记录](../reference/msys-git-bash-experiments.md)和各自环境下的[隐私](https://safety.finaios.ai/privacy/)、[桌面](https://safety.finaios.ai/interaction/)、[系统](https://safety.finaios.ai/agents/dsh/)及[数据](https://safety.finaios.ai/data/)测评
