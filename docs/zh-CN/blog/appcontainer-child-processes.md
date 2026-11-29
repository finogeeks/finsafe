# FinShield 如何让 Agent 的工具链在 AppContainer 中正常工作

[English](../../en/blog/appcontainer-child-processes.md) · [技术博客](README.md)

<p class="blog-meta">实测文章 · 执行隔离 · 2026-11-29</p>

## 1 做一份PPT，为什么会启动这么多程序？

Agent在电脑上完成任务，靠的是执行程序。比如，让它根据销售表格和产品资料制作一份PPT，它通常会编写并运行Python或JavaScript，读取资料、处理数据、生成图表，再调用相关库生成幻灯片。为了检查版式，它还可能启动文档转换和页面渲染工具，发现问题后修改代码，再次运行。

其中一些工作在Python或JavaScript库内完成，例如使用python-pptx或PptxGenJS写出演示文件；另一些工作需要外部工具，例如转换文档、渲染页面和处理图像。Agent调用本地MCP服务时，还要先启动服务，再通过stdin／stdout与它持续交换消息。**能启动程序，只是这条工具链的第一步。** 后面的程序还需要正常启动、收到输入、返回输出，并在任务结束后退出。任何一处卡住，PPT的渲染、检查和交付都可能停下来。

这正是Windows Agent沙箱要面对的兼容问题。我们把普通进程中能够完成的Python／Node.js调用放进AppContainer后，观察到了设备访问失败、命名管道被拒绝，以及子进程调用迟迟不返回。本文从这些具体结果出发，解释原生AC和微软MXC的缺口，以及FinShield怎样让现有执行代码继续工作。

## 2 FinShield为什么选择AppContainer？

读到这里，你可能会疑惑：为什么上文要提到AppContainer，它到底是什么？AppContainer，简称AC，是Windows原生的进程隔离机制。它通过进程的应用身份和能力，配合系统的访问检查，限制程序对文件、注册表、网络等资源的访问。即使当前用户有权访问某份资料，在AC中运行的程序也需要满足相应的授权条件。[Microsoft的AppContainer权限说明](https://learn.microsoft.com/en-us/windows/win32/secauthz/implementing-an-appcontainer)

**FinShield选择AC作为Windows防护的基础，是因为它能够在本机执行、沿用Windows工具的同时，建立由操作系统执行的权限边界。** AC可以用于现有桌面程序，无需为任务启动一套独立的虚拟机系统；我们可以按任务需要授予目录读写权限、配置网络能力，让Agent及其工具在受限身份下工作。对于前面的PPT任务，这意味着可以授权读取资料、写入结果，同时控制程序对其他资源的访问。[Microsoft的传统应用接入说明](https://learn.microsoft.com/en-us/windows/win32/secauthz/appcontainer-for-legacy-applications-) · [资源隔离说明](https://learn.microsoft.com/en-us/windows/win32/secauthz/appcontainer-isolation)

在Safety的实测中，FinShield基于AC等Windows隔离机制的防护已经取得了很好的效果。例如，在WorkBuddy、Claude CLI、Codex CLI和DSH的摄像头对照测试中，原先能够完成拍摄的四组程序，加上FinShield后，采集工具都未能连接测试摄像头，也没有生成有效录像。权限限制落实到了真正访问设备的工具进程。[Safety摄像头对照实测](https://safety.finaios.ai/zh-cn/cases/camera-capture/)

但要让Agent真正完成任务，权限受限之后，原有工具链也必须能正常运行。Python、Node.js在启动子进程、建立通信和初始化事件循环时，都需要使用系统资源，而这些操作同样受到AC的约束。微软提供的[Microsoft eXecution Container（MXC）](https://github.com/microsoft/mxc)将多种隔离后端封装为SDK，帮助应用在受限环境中执行程序。它是否已经处理好了这些运行时兼容问题？接下来，我们先测试原生AC，再用支持AC的MXC版本作对照。

## 3 先从最简单的子进程调用测起

先把Agent、模型和业务任务放到一边，只测试一件基础的事：**一个程序能否启动另一个程序，取得它的输出，再确认它正常退出。** 例如，让Python再启动一个Python，只打印一行文字，不读取业务文件，也不调用外部服务。下面依次检查同步启动、管道通信、Node子进程和Python异步子进程，沿着失败阶段解释各自的原因。

### 3.1 Python启动Python：先在NUL上失败了

第一个案例用`subprocess.Popen()`启动另一个Python，让它分别向stdout和stderr输出标记。`stdin=DEVNULL`表示不给子进程提供输入，两个`PIPE`分别用于采集正常输出和错误输出，`communicate(timeout=8)`等待执行完成并读取结果，最后检查退出码与输出内容。下面保留核心调用，完整探针还会记录进程身份等信息：

```python
import subprocess
import sys

p = subprocess.Popen(
    [sys.executable, "-c", "import sys; print('AC_PROBE_OK'); print('AC_PROBE_STDERR', file=sys.stderr)"],
    stdin=subprocess.DEVNULL,
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE,
    text=True,
)
stdout, stderr = p.communicate(timeout=8)
assert p.returncode == 0
assert "AC_PROBE_OK" in stdout and "AC_PROBE_STDERR" in stderr
```

普通进程中的采集结果如下，省略进程身份事件，按输出流整理：

```text
stdout: AC_PROBE_OK
stderr: AC_PROBE_STDERR
returncode: 0
```

但在原生AC控制组中，这个案例没有完成。留存实验记录将失败定位在打开NUL，而不是输出管道；对应的结果摘要如下：

```text
打开NUL：拒绝访问
Popen案例：失败
```

原因在于，Windows上的`DEVNULL`对应NUL设备，Python需要先打开它。这个操作被拒绝，后面的子进程调用就无法按预期完成。**一行普通的Popen，已经依赖了脚本目录之外的系统对象。**

### 3.2 管道通信：相同参数，不同名称空间

接着，我们把NUL和几种管道拆开测试，避免第一个错误挡住后面的诊断。这个案例分别打开NUL、创建匿名管道、创建全局命名管道和LOCAL命名管道；其中，命名管道部分只改变名称前缀，其余参数保持一致。下面两次调用分别运行，完整探针则逐项捕获异常：

```python
import _winapi
import uuid

def create_pipe(prefix):
    name = prefix + "ac-probe-" + uuid.uuid4().hex
    handle = _winapi.CreateNamedPipe(
        name, 3 | 0x40000000, 0, 1, 65536, 65536, 0, 0
    )
    _winapi.CloseHandle(handle)

create_pipe("\\\\.\\pipe\\")
create_pipe("\\\\.\\pipe\\LOCAL\\")
```

`3`表示双向访问，`0x40000000`表示使用重叠I/O，供异步读写使用。实际结果如下：

| 操作 | 普通进程 | 原生AC控制组 |
| --- | --- | --- |
| 打开NUL | 成功 | 拒绝访问 |
| 创建匿名管道 | 成功 | 成功 |
| 创建全局命名管道 | 成功 | WinError 5 |
| 创建LOCAL命名管道 | 成功 | 成功 |

全局命名管道的错误为`WinError 5`，即拒绝访问；换成`\\.\pipe\LOCAL\`前缀后创建成功。**这里的差别在Windows对象名称空间。** 应用写了`PIPE`，底层并不一定使用匿名管道：[CPython 3.12.10的Windows asyncio实现](https://github.com/python/cpython/blob/v3.12.10/Lib/asyncio/windows_utils.py)会生成全局`python-pipe`名称。[Microsoft的命名管道文档](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-createnamedpipea#remarks)说明了Windows 10 1709及以后版本中UWP AppContainer进程的LOCAL命名要求，本次Win32探针也观察到了名称空间差异。给脚本补上读取权限，不能改变运行时创建管道的方式，这就是文件能打开、后续通信却仍可能失败的原因。

### 3.3 Node启动Node：spawn还没返回，程序就卡住了

Node案例同样只启动另一个解释器，打印一行文字，并把子进程输出接回父进程。我们在`spawn()`前后各放一个标记，区分“没有进入调用”和“调用没有返回”：

```javascript
import { spawn } from 'node:child_process';

console.log('before_spawn');
const child = spawn(process.execPath, ['-e', "console.log('CHILD_OK')"], {
  stdio: ['inherit', 'pipe', 'pipe'],
});
console.log('spawn_returned');
child.stdout.pipe(process.stdout);
child.stderr.pipe(process.stderr);
child.once('error', error => { console.error(error); process.exitCode = 1; });
child.once('close', code => { process.exitCode = code ?? 1; });
```

第一次通过文件入口运行时，Node先在盘符元数据检查阶段失败，留存记录中的错误是：

```text
EPERM: operation not permitted, lstat 'D:\'
```

这时探针还没执行，不能把它归为pipe或IPC错误。为了继续检查子进程调用，我们改用`node -e`求值入口，避开入口文件加载；这组诊断保留相同运行时，通过切换标准流配置得到以下阶段记录摘要：

| 配置 | 进入spawn前 | spawn返回后 | 结果 |
| --- | --- | --- | --- |
| 继承标准流 | `before_spawn` | `spawn_returned` | 通过 |
| pipe标准流 | `before_spawn` | 未出现`spawn_returned` | 外部看门狗超时终止 |
| IPC通道 | `before_spawn` | 未出现`spawn_returned` | 外部看门狗超时终止 |

继承标准流能够完成，说明本次AC环境可以创建子进程；加上pipe或IPC才阻塞，问题进一步缩小到通信通道的建立。[libuv 1.52.1的Windows管道实现](https://github.com/libuv/libuv/blob/v1.52.1/src/win/pipe.c)使用全局管道名称，并将`ERROR_ACCESS_DENIED`作为可能的名称冲突继续重试。这与前面的管道拒绝访问、`spawn()`不返回相吻合，是源码支持的解释。

### 3.4 asyncio启动Python：还没进入协程，就停在了初始化

最后检查异步子进程。下面用`asyncio.create_subprocess_exec()`启动Python，采集输出，再通过`wait_for()`限制等待时间。相比同步Popen，它还依赖事件循环和异步通信设施：

```python
import asyncio
import subprocess
import sys

async def main():
    p = await asyncio.create_subprocess_exec(
        sys.executable, "-c", "print('CHILD_OK')",
        stdin=subprocess.DEVNULL,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    stdout, stderr = await asyncio.wait_for(p.communicate(), timeout=8)
    assert p.returncode == 0 and b"CHILD_OK" in stdout

asyncio.run(main())
```

普通进程中的案例通过，原生AC中的直接执行和Shell执行案例均超时。为了判断究竟停在哪里，我们又单独测试空事件循环、`socket.socketpair()`和异步管道；留存诊断记录的结果如下：

| 诊断 | 普通进程 | 原生AC控制组 |
| --- | --- | --- |
| 空事件循环 | 通过 | 超时，尚未进入协程 |
| `socket.socketpair()` | 通过 | 超时 |
| `asyncio.windows_utils.pipe()` | 通过 | WinError 5 |

faulthandler诊断将事件循环的阻塞定位到`_fallback_socketpair()`中的`accept()`。下面按调用顺序整理定位结果，属于调用链摘要，不是完整原始堆栈：

```text
Proactor事件循环初始化
  → _make_self_pipe()
  → socket.socketpair()
  → _fallback_socketpair()
  → accept()：阻塞
```

Windows默认Proactor循环需要用`socket.socketpair()`建立唤醒通道，本次Python实现通过本机TCP配对完成它；这一步在原生AC控制组中没有完成，协程里的子进程代码还没机会执行。**所以，写在`communicate()`外的八秒超时，管不到更早的事件循环初始化。** 同时，直接异步管道诊断还单独遇到了`WinError 5`。这两类结果分别指向本机通信和命名管道，不能把所有asyncio超时都解释为子进程API本身失败。[事件循环实现](https://github.com/python/cpython/blob/v3.12.10/Lib/asyncio/proactor_events.py) · [socketpair实现](https://github.com/python/cpython/blob/v3.12.10/Lib/socket.py)

### 3.5 这些测试项，来自开源Agent的日常执行路径

**这些测试项提炼自AgentScope、Hermes、DSH和OpenCode等知名开源Agent的实际执行代码。** 执行命令、启动本地MCP服务、维持后台进程，都是它们日常运作中的功能，而子进程创建、标准流和IPC正是这些功能依赖的基础机制：

| 开源项目 | 实际用途 | 依赖的机制 | 源码参考 |
| --- | --- | --- | --- |
| AgentScope | 执行本地命令、连接本地MCP服务 | asyncio子进程、标准输入输出、事件循环 | [命令后端](https://github.com/agentscope-ai/agentscope/blob/b76f2726751e774541ece42256def65c247d4131/src/agentscope/tool/_builtin/_backend.py#L991-L1040)、[MCP客户端](https://github.com/agentscope-ai/agentscope/blob/b76f2726751e774541ece42256def65c247d4131/src/agentscope/mcp/_mcp_client.py#L221-L231) |
| Hermes | 启动长驻进程，并持续收发数据 | Popen、双向标准流、EOF与退出处理 | [长驻进程实现](https://github.com/NousResearch/hermes-agent/blob/a428f5344f777ccafe389c79d5b09384abef1437/tools/environments/local.py#L1344-L1359) |
| DSH | 启动执行Host，通过PowerShell运行工具 | 子进程启动、标准流、IPC | [Host生命周期](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/apps/desktop/src/host-process.ts#L223-L245)、[PowerShell执行器](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/packages/shell/pwsh-local/src/index.ts#L198-L214) |
| OpenCode | 启动本地MCP服务并交换协议消息 | 子进程启动、标准输入输出 | [MCP传输实现](https://github.com/anomalyco/opencode/blob/59af60fbf44b6144e1c2e1051e7f8fd576c8d8d9/packages/core/src/mcp/stdio.ts#L100-L113) |

我们沿着这些执行路径，提炼出前面的最小测试，再把运行时内部涉及的NUL访问、命名管道和本机通信拆开诊断。**这些基础调用能否工作，直接关系到Agent能否执行命令、取得工具结果和连接本地服务。** 所以，让Python或Node.js在AC中启动，只完成了执行链的开头；后续通信与退出也必须正常，日常任务才能继续。下一章，我们再用微软MXC作对照，看看它是否已经解决了这些兼容问题。

## 4 换成微软MXC，这些基础调用能运行吗？

原生AC暴露了问题，微软自己的隔离执行方案是否已经处理好了？我们将第三章的基础调用交给[Microsoft eXecution Container（MXC）](https://github.com/microsoft/mxc)执行，保持各案例使用的运行时和探针代码不变，检查它能否完成子进程启动、通信和退出。

### 4.1 结果概览：12项通过，17项未通过

29项基础案例中，MXC有12项通过、17项未通过。同步Popen的四种标准流配置、双向标准流、多段及大块输出、PowerShell嵌套调用，以及预期错误、超时和取消处理能够完成；multiprocessing、cmd嵌套执行和Python调用Node未通过，Node的12项文件入口案例均在盘符检查阶段失败，两项asyncio案例则超时。

进一步诊断发现，绕过Node文件入口后，pipe和IPC仍然阻塞；全局命名管道返回拒绝访问，默认异步事件循环也未能完成初始化。下面重点看这些未通过的路径，分别解释做了什么、报了什么错，以及执行停在了哪里。

### 4.2 Python：多进程与嵌套调用仍失败

multiprocessing案例使用`spawn`方式启动工作进程，通过`Pipe()`发送`ping`，要求工作进程返回同样的消息，再确认进程正常退出。它验证的是Python常见的工作进程通信流程。选取这一项的采集命令如下，启动配置文件指向已经准备好的MXC SDK及实验目录：

```powershell
python examples/appcontainer-child-processes/run.py `
  --backend mxc `
  --launcher C:/lab/mxc-launcher.json `
  --case python.multiprocessing
```

这个案例未通过，留存记录中的错误为：

```text
WinError 5
```

该错误表示拒绝访问，工作进程创建与通信流程没有完成。Python通过cmd嵌套启动工具、Python调用Node的案例也失败了。同步Popen通过，只验证了那条具体调用路径；multiprocessing还要建立工作进程通信，嵌套执行还要经过另一层Shell或运行时，这些路径的兼容问题仍然存在。

### 4.3 命名管道：NUL能打开，全局管道仍被拒绝

接着重复第三章的直接管道诊断：分别打开NUL、创建匿名管道，再用相同参数创建全局命名管道和LOCAL命名管道。这样可以区分启动环境中的对象访问问题，以及管道名称空间本身的限制：

| 操作 | 原生AC控制组 | MXC 1.0.1 |
| --- | --- | --- |
| 打开NUL | 拒绝访问 | 成功 |
| 创建匿名管道 | 成功 | 成功 |
| 创建全局命名管道 | WinError 5 | WinError 5 |
| 创建LOCAL命名管道 | 成功 | 成功 |

MXC下的全局命名管道仍返回`WinError 5`，LOCAL管道则成功，说明它在本次配置下没有消除这两种名称空间的访问差别。因此，依赖全局命名管道的运行时通信仍然会遇到障碍。这个结果也解释了为什么同步Popen可以通过，却不能直接推导出Node的pipe、IPC和Python异步管道也能够工作。

### 4.4 Node启动Node：入口检查失败，绕过后通信仍阻塞

Node测试继续使用第三章的`spawn()`调用，先从脚本文件入口运行，再通过`node -e`求值入口单独检查通信。文件入口仍在加载阶段失败，留存记录中的错误与原生AC一致：

```text
EPERM: operation not permitted, lstat 'D:\'
```

为了把入口加载与通道建立分开，我们再比较继承标准流、pipe和IPC三种配置。求值入口的阶段记录摘要如下：

| 配置 | 进入spawn前 | spawn返回后 | MXC 1.0.1结果 |
| --- | --- | --- | --- |
| 继承标准流 | `before_spawn` | `spawn_returned` | 通过 |
| pipe标准流 | `before_spawn` | 未出现`spawn_returned` | 超时 |
| IPC通道 | `before_spawn` | 未出现`spawn_returned` | 超时 |

**避开入口文件加载后，仍然不能完成pipe和IPC调用。** 继承标准流通过，说明解释器和子进程启动路径可以工作；新增通信通道后，`spawn()`没有返回。结合全局命名管道的拒绝访问，以及第三章分析的libuv创建与重试方式，这组结果表明，对本次Node运行时而言，MXC的封装仍未补齐这些通信路径。

### 4.5 asyncio启动Python：事件循环仍未完成初始化

Python异步案例也保留原来的`asyncio.create_subprocess_exec()`和`communicate()`调用。直接执行与Shell执行均超时，我们继续用空事件循环、socketpair和异步管道区分失败阶段，结果如下：

| 诊断 | MXC 1.0.1结果 | 记录到的阶段或错误 |
| --- | --- | --- |
| 空事件循环 | 超时 | 尚未进入协程 |
| `socket.socketpair()` | 超时 | `_fallback_socketpair()`中的`accept()`阻塞 |
| `asyncio.windows_utils.pipe()` | 失败 | WinError 5 |

这与原生AC中的关键现象一致：事件循环需要的本机通信尚未完成，协程中的子进程代码就没有机会执行；直接异步管道诊断则单独遇到拒绝访问。主实验的网络策略允许出站、拒绝入站。为进一步检查回环通信，我们又通过MXC显式申请允许入站和host loopback，SDK在启动程序之前返回了下面的错误：

```text
network.ingress.hostLoopback='allow' is not supported by this version of Windows; host-loopback ingress requires native ProcessContainer support
```

这条错误说明，申请的回环配置在本机系统与后端组合中不可用。对于依赖asyncio的AgentScope命令与本地MCP入口，本次实验同样在进入工具方法前超时；Hermes的长驻Python标准流案例则通过了。二者依赖的初始化与通信路径不同，结果也不同。

**本次AC对照中，MXC有17/29项基础案例未通过。** 失败涉及Python多进程与嵌套调用、Node入口加载及pipe／IPC通信，以及Python默认异步事件循环。这些机制支撑着Agent的命令执行与本地工具连接，任何一条必要路径阻塞，都可能让任务无法继续。接下来，我们看FinShield怎样处理这些兼容问题，并用相同案例验证结果。

## 5 FinShield怎样让这些执行路径跑通？

接下来，把相同的测试放进FinShield。最终复测使用公开版本0.11.72，Python、Node.js及Agent继续使用原来的执行代码。结果是：**29项基础案例全部通过，六个实际Agent执行入口全部通过。** 前面失败的多进程、嵌套调用、Node文件入口、pipe／IPC和asyncio案例，都完成了各自约定的执行流程。下面沿着前两章的问题，逐项看复测结果。

### 5.1 Python：从Popen到多进程、嵌套调用

先重复最简单的Popen调用。程序仍通过`DEVNULL`处理输入，使用两个`PIPE`采集stdout和stderr，再等待子进程退出：

```python
import subprocess
import sys

p = subprocess.Popen(
    [sys.executable, "-c", "import sys; print('AC_PROBE_OK'); print('AC_PROBE_STDERR', file=sys.stderr)"],
    stdin=subprocess.DEVNULL,
    stdout=subprocess.PIPE,
    stderr=subprocess.PIPE,
    text=True,
)
stdout, stderr = p.communicate(timeout=8)
assert p.returncode == 0
assert "AC_PROBE_OK" in stdout and "AC_PROBE_STDERR" in stderr
```

FinShield下的Popen探针取得了预期输出，退出码为0。省略身份事件后，按输出流整理的结果如下：

```text
stdout: AC_PROBE_OK
stderr: AC_PROBE_STDERR
returncode: 0
```

复测继续覆盖前面未通过的工作进程与嵌套执行。multiprocessing完成了`ping`请求响应并正常退出；Python通过cmd、PowerShell启动工具，以及Python调用Node，也取得了预期结果：

| 案例 | 原生AC控制组 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- |
| Popen独立采集输出 | 失败 | 通过 | 通过 |
| multiprocessing工作进程通信 | 失败 | WinError 5 | 通过 |
| Python → cmd → 工具 | 失败 | 失败 | 通过 |
| Python → PowerShell → 工具 | 失败 | 通过 | 通过 |
| Python → Node | 失败 | 失败 | 通过 |

### 5.2 管道：原来的全局名称也能创建成功

接着运行第三章的直接管道诊断，仍由程序调用`CreateNamedPipe()`，分别使用全局名称和LOCAL名称。NUL与匿名管道也一起检查，结果如下：

| 操作 | 原生AC控制组 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- |
| 打开NUL | 拒绝访问 | 成功 | 成功 |
| 创建匿名管道 | 成功 | 成功 | 成功 |
| 创建全局命名管道 | WinError 5 | WinError 5 | 成功 |
| 创建LOCAL命名管道 | 成功 | 成功 | 成功 |

这次，全局命名管道没有再返回拒绝访问。**应用继续使用原来的调用和名称，通信对象能够创建成功。** 独立诊断还确认`asyncio.windows_utils.pipe()`能够完成，为后续异步子进程提供了可工作的管道路径。这些直接诊断单独记录，不额外计入29项基础案例。

### 5.3 Node：文件入口、pipe和IPC都完成了

Node复测首先从正常文件入口运行，没有用求值入口替代基础案例。前面在盘符元数据检查阶段失败的12项案例全部通过，覆盖`spawn`、`exec`、`execFile`、`fork`、双向通信、多段与大块输出、调用Python和预期错误处理。下面是探针中的核心调用；`collect()`负责采集输出、处理退出并检查超时：

```javascript
const result = await collect(
  spawn(process.execPath, leafArgs(), {
    stdio: ['ignore', 'pipe', 'pipe'],
  }),
);
check(result.stdout.includes('AC_PROBE_OK'), 'Missing output');

const ipcResult = await collect(
  fork(file, ['--child', 'ipc'], { silent: true }),
  { ipc: true },
);
check(ipcResult.message?.reply === 'ping', 'Missing IPC reply');
```

pipe案例要求读到输出，IPC案例要求收到`ping`的回复，随后还要确认子进程正常退出。最终报告中的结果事件摘录如下，省略固定的探针标识字段：

```json
{"event":"result","case":"spawn-pipe","status":"pass","details":{"stdio":"pipe","output_asserted":true}}
{"event":"result","case":"fork-ipc","status":"pass","details":{}}
```

单独采集的求值入口诊断中，pipe和IPC也都通过。与前面`spawn()`不返回的情况相比，这次通信、结果校验和退出流程均已完成：

| 调用路径 | 原生AC控制组 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- |
| Node文件入口基础案例 | 盘符检查失败 | 盘符检查失败 | 12项通过 |
| 求值入口，pipe通信 | 超时 | 超时 | 通过 |
| 求值入口，IPC往返 | 超时 | 超时 | 通过 |

### 5.4 asyncio：进入协程，取得输出，正常退出

异步复测继续使用默认事件循环和原来的子进程API。核心调用如下：

```python
import asyncio
import subprocess

async def main():
    p = await asyncio.create_subprocess_exec(
        python_exe, probe_file, "--child", "echo",
        stdin=subprocess.DEVNULL,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    stdout, stderr = await asyncio.wait_for(p.communicate(), timeout=8)
    assert p.returncode == 0
    assert b"AC_PROBE_OK" in stdout
    assert b"AC_PROBE_STDERR" in stderr

asyncio.run(main())
```

这一次，程序进入协程，启动子进程，取得stdout和stderr，并以0退出。最终报告中的结果按输出流整理如下：

```text
stdout: AC_PROBE_OK
stderr: AC_PROBE_STDERR
returncode: 0
case: asyncio-exec
status: pass
```

Shell方式的异步调用也通过。前面停在事件循环初始化的两项基础案例，现在都完成了子进程执行与输出校验；复测使用默认执行代码，没有用IPv6替换来取得通过结果。

| 案例 | 原生AC控制组 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- |
| asyncio直接执行 | 超时 | 超时 | 通过 |
| asyncio Shell执行 | 超时 | 超时 | 通过 |

### 5.5 实际Agent入口：沿用发布代码，完成执行流程

基础调用通过后，再看Agent真正使用的执行入口。以AgentScope为例，测试继续调用发布包中的`LocalBackend.exec_shell`，由它完成asyncio子进程创建和输出采集：

```python
backend = LocalBackend(workdir=workspace)
result = await backend.exec_shell(
    [python_exe, probe_file, "--child", "echo"],
    cwd=workspace,
    timeout=8,
)
assert result.exit_code == 0
assert b"AC_PROBE_OK" in result.stdout
```

这条调用取得了预期输出，退出码为0。六个实际执行入口的结果如下：

| 实际执行入口 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- |
| AgentScope命令执行 | 方法前超时 | 通过 |
| AgentScope本地MCP | 方法前超时 | 通过 |
| Hermes长驻进程 | 通过 | 通过 |
| DSH Desktop Host | 盘符元数据失败 | 通过 |
| DSH PowerShell | 盘符元数据失败 | 通过 |
| OpenCode本地MCP | 盘符元数据失败 | 通过 |

这六个入口覆盖了命令执行、本地MCP连接、长驻进程通信，以及Host启动与关闭。复测中，它们分别完成了预期的输出采集、协议初始化、请求响应和关闭流程，前面遇到的初始化超时与入口加载失败没有再次出现。与此同时，29项基础案例和六个执行入口的身份观察均符合AC预期。**原有执行代码完成了约定流程，被测进程也保持了AC身份。**

## 6 对照结果：从启动解释器，到完成执行链

把前面的基础调用和实际Agent入口放在一起，三组方案的结果如下。普通进程作为基线，用于确认这些测试在没有AC限制时能够完成：

| 完成约定流程的案例 | 普通进程 | 原生AC控制组 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- | --- |
| Python／Node.js基础案例 | 29/29 | 0/29 | 12/29 | 29/29 |
| 实际Agent执行入口 | 6/6 | 0/6 | 1/6 | 6/6 |

原生AC控制组在设备访问、入口加载和初始化等阶段遇到阻塞；MXC能够完成部分同步调用，但多进程、嵌套执行、Node通信和默认异步事件循环仍有未通过的路径。FinShield则完成了全部29项基础案例和六个实际执行入口，35项身份观察均符合AC预期。**这次打通的是从启动程序，到通信、取得结果和退出的执行流程。**

完整的逐项结果、实验环境、源码索引和采集范围，见[AppContainer子进程实验记录](../reference/appcontainer-child-process-experiments.md)。测试脚本位于[公开实验目录](https://github.com/finogeeks/finsafe/tree/main/examples/appcontainer-child-processes)。

FinShield在这次对照中，让原有执行代码完成了约定流程，同时保持了被测进程的AC身份。保留这个身份，意味着工具执行任务时，对文件、设备和其他程序的访问仍受权限约束。Safety的实测覆盖了摄像头与麦克风采集、截屏录屏、桌面干扰、进程操作、系统设置修改，以及受保护数据的读取、修改和删除，展示了FinShield在这些场景中的实际防护效果。[Safety评测结果](https://safety.finaios.ai/)
