# AppContainer 中的 Agent 工具链：兼容性实测

[English](../../en/blog/appcontainer-child-processes.md) · [技术博客](README.md)

<p class="blog-meta">实测文章 · 执行隔离 · 2026-11-29</p>

Python 能启动，不代表它创建的子进程能通信；Node.js 能运行，也不代表 `spawn()` 会返回。我们在 Windows 11 上对照原生 AppContainer、MXC 1.0.1 和 FinShield 0.11.72，测试了 29 项基础调用与六个实际 Agent 执行入口。FinShield 完成了这些案例约定的流程，MXC 和原生 AC 控制组则在部分初始化与通信路径上失败。

本文解释失败发生在哪里，并展示同一案例的对照结果。完整环境、逐项数据和采集范围见[实验记录](../reference/appcontainer-child-process-experiments.md)。

<span id="finshield-如何让-agent-的工具链在-appcontainer-中正常工作"></span>

<span id="1-做一份ppt为什么会启动这么多程序"></span>

<span id="2-finshield为什么选择appcontainer"></span>

## 1 为什么要测试子进程和通信

以制作 PPT 为例，Agent 可能先用 Python 或 JavaScript 处理表格、生成图表，再启动文档转换和页面渲染工具检查版式。调用本地 MCP 服务时，它还要启动服务，并通过 stdin／stdout 持续交换消息。这些任务不仅需要程序能启动，还需要输入送达、输出返回，以及程序正常退出。本文测试这些基础环节，没有执行完整的 PPT 制作任务。

AppContainer（AC）是 Windows 原生的进程隔离机制。系统根据进程的应用身份、能力和资源权限检查访问；当前用户能访问的对象，AC 进程未必也能访问。FinShield 在 Windows 上使用这个机制约束执行进程，同时保留本机工具链。[AppContainer 权限](https://learn.microsoft.com/en-us/windows/win32/secauthz/implementing-an-appcontainer) · [传统应用接入](https://learn.microsoft.com/en-us/windows/win32/secauthz/appcontainer-for-legacy-applications-) · [资源隔离](https://learn.microsoft.com/en-us/windows/win32/secauthz/appcontainer-isolation)

运行时自身也要打开设备、创建管道和建立本机连接，这些操作同样受 AC 限制。微软的 [Microsoft eXecution Container（MXC）](https://github.com/microsoft/mxc)把多种隔离后端封装为 SDK。本次选择其 AC 后端，与原生 AC 控制组和 FinShield 比较这些调用的兼容情况。

<span id="6-对照结果从启动解释器到完成执行链"></span>

## 2 实验条件与结果概览

原生 AC 和 MXC 结果采集于 2026 年 11 月 28 日，FinShield 最终复测于 11 月 29 日完成。

| 项目 | 版本或配置 |
| --- | --- |
| 系统 | Windows 11 23H2 x64，22631.6199 |
| Python 基础案例／AgentScope | CPython 3.12.10；AgentScope 2.0.12 |
| Hermes | v0.23.5；按发行锁文件安装，CPython 3.14.7 |
| Node 基础案例／DSH Shell | Node.js 24.22.1，libuv 1.52.1；DSH 0.2.2-rc.5 |
| DSH Desktop | 0.2.2-rc.5；Electron 44.7.0／Node 24.21.0 |
| OpenCode | Windows 发行文件 1.19.6，使用该发行运行时 |
| MXC | SDK 1.0.1，appcontainer-dacl 后端 |
| FinShield | 公开 0.11.72 CLI／运行时，既有 shared 身份，host 网络 |

| 完成约定流程的案例 | 普通进程 | 原生 AC 控制组 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- | --- |
| Python／Node.js 基础案例 | 29/29 | 0/29 | 12/29 | 29/29 |
| 实际 Agent 执行入口 | 6/6 | 0/6 | 1/6 | 6/6 |

**各组并非等价安全策略。** 原生组的零能力与目录授权、MXC 的策略准备、FinShield 的既有 shared 授权，以及目录组织和部分依赖安装存在差别。表格比较的是这些具体配置下的功能完成情况，不能据此单独比较安全强弱。入口初始化失败也计为未完成；它不表示对应子进程 API 已被执行。

<span id="3-先从最简单的子进程调用测起"></span>

## 3 原生 AC 中的四类失败

基础案例从打印一行文字开始：父程序启动子程序，取得输出，再确认退出。普通进程先作为基线，排除脚本和依赖问题；之后把同一调用放入受限环境，检查失败发生在启动、通信还是退出阶段。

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

这些测试项提炼自 AgentScope、Hermes、DSH 和 OpenCode 的实际执行代码。 执行命令、启动本地MCP服务、维持后台进程，都是它们日常运作中的功能，而子进程创建、标准流和IPC正是这些功能依赖的基础机制：

| 开源项目 | 实际用途 | 依赖的机制 | 源码参考 |
| --- | --- | --- | --- |
| AgentScope | 执行本地命令、连接本地MCP服务 | asyncio子进程、标准输入输出、事件循环 | [命令后端](https://github.com/agentscope-ai/agentscope/blob/b76f2726751e774541ece42256def65c247d4131/src/agentscope/tool/_builtin/_backend.py#L991-L1040)、[MCP客户端](https://github.com/agentscope-ai/agentscope/blob/b76f2726751e774541ece42256def65c247d4131/src/agentscope/mcp/_mcp_client.py#L221-L231) |
| Hermes | 启动长驻进程，并持续收发数据 | Popen、双向标准流、EOF与退出处理 | [长驻进程实现](https://github.com/NousResearch/hermes-agent/blob/a428f5344f777ccafe389c79d5b09384abef1437/tools/environments/local.py#L1344-L1359) |
| DSH | 启动执行Host，通过PowerShell运行工具 | 子进程启动、标准流、IPC | [Host生命周期](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/apps/desktop/src/host-process.ts#L223-L245)、[PowerShell执行器](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/packages/shell/pwsh-local/src/index.ts#L198-L214) |
| OpenCode | 启动本地MCP服务并交换协议消息 | 子进程启动、标准输入输出 | [MCP传输实现](https://github.com/anomalyco/opencode/blob/59af60fbf44b6144e1c2e1051e7f8fd576c8d8d9/packages/core/src/mcp/stdio.ts#L100-L113) |


<span id="4-换成微软mxc这些基础调用能运行吗"></span>

<span id="41-结果概览12项通过17项未通过"></span>

<span id="5-finshield怎样让这些执行路径跑通"></span>

## 4 同样的调用在 MXC 与 FinShield 中怎样表现

MXC 完成了 12 项基础案例：同步 Popen 的四种标准流配置、双向标准流、多段与大块输出、PowerShell 嵌套调用，以及预期错误、超时和取消处理。未完成的 17 项涉及多进程、cmd 嵌套、Python 调用 Node、Node 文件入口和 asyncio。FinShield 最终复测使用相同的执行代码，29 项基础案例均完成约定流程。

<span id="42-python多进程与嵌套调用仍失败"></span>

<span id="51-python从popen到多进程嵌套调用"></span>

### Python 多进程与嵌套调用

`multiprocessing` 案例通过 `spawn` 创建工作进程，再用 `Pipe()` 发送 `ping`，要求工作进程返回相同消息并退出。MXC 中该案例返回 `WinError 5`；FinShield 中请求响应与退出完成。相关案例的结果如下：

| 案例 | 原生 AC 控制组 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- |
| Popen 独立采集输出 | 失败 | 通过 | 通过 |
| multiprocessing 工作进程通信 | 失败 | WinError 5 | 通过 |
| Python → cmd → 工具 | 失败 | 失败 | 通过 |
| Python → PowerShell → 工具 | 失败 | 通过 | 通过 |
| Python → Node | 失败 | 失败 | 通过 |

Popen 通过并不能解决其他调用的兼容性：多进程需要额外的通信流程，嵌套调用还要经过另一层 Shell 或运行时。逐项采集可使用公开实验目录的采集器；例如选择 MXC 多进程案例时，`--launcher` 应指向已准备的实验启动配置：

```powershell
python examples/appcontainer-child-processes/run.py `
  --backend mxc `
  --launcher C:/lab/mxc-launcher.json `
  --case python.multiprocessing
```

<span id="43-命名管道nul能打开全局管道仍被拒绝"></span>

<span id="44-node启动node入口检查失败绕过后通信仍阻塞"></span>

<span id="45-asyncio启动python事件循环仍未完成初始化"></span>

<span id="52-管道原来的全局名称也能创建成功"></span>

<span id="53-node文件入口pipe和ipc都完成了"></span>

<span id="54-asyncio进入协程取得输出正常退出"></span>

### 管道、Node 与异步初始化

独立诊断重复第三章中的调用，不额外计入 29 项基础案例：

| 诊断操作 | 原生 AC 控制组 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- |
| 打开 NUL | 拒绝访问 | 成功 | 成功 |
| 创建匿名管道 | 成功 | 成功 | 成功 |
| 创建全局命名管道 | WinError 5 | WinError 5 | 成功 |
| 创建 LOCAL 命名管道 | 成功 | 成功 | 成功 |
| Node 求值入口，pipe／IPC | 超时 | 超时 | 通过 |
| `asyncio.windows_utils.pipe()` | WinError 5 | WinError 5 | 通过 |

FinShield 的 Node 基础案例从正常文件入口运行，12 项均通过，覆盖 `spawn`、`exec`、`execFile`、`fork`、双向通信、多段与大块输出、调用 Python 和预期错误处理。pipe 案例读到了预期输出，IPC 案例收到了 `ping` 回复，之后检查了进程退出。以下为最终报告事件摘录，省略固定探针标识字段：

```json
{"event":"result","case":"spawn-pipe","status":"pass","details":{"stdio":"pipe","output_asserted":true}}
{"event":"result","case":"fork-ipc","status":"pass","details":{}}
```

MXC 与原生 AC 的空事件循环和 `socket.socketpair()` 诊断均超时，阻塞位置为 `_fallback_socketpair()` 中的 `accept()`。MXC 主实验允许网络出站、拒绝入站。进一步显式申请允许入站与 host loopback 时，SDK 在程序启动前返回：

```text
network.ingress.hostLoopback='allow' is not supported by this version of Windows; host-loopback ingress requires native ProcessContainer support
```

这说明该系统与后端组合不能使用申请的回环配置。FinShield 的两项 asyncio 基础案例则使用默认事件循环和原执行代码，完成了子进程启动、stdout／stderr 校验与正常退出，没有用 IPv6 替换取得通过结果。

<span id="55-实际agent入口沿用发布代码完成执行流程"></span>

## 5 六个实际 Agent 执行入口

基础测试之后，我们直接调用发布包中的 Agent 执行代码。以 AgentScope 为例，调用 `LocalBackend.exec_shell`，由它创建 asyncio 子进程并采集输出：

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

| 实际执行入口 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- |
| AgentScope 命令执行 | 方法前超时 | 通过 |
| AgentScope 本地 MCP | 方法前超时 | 通过 |
| Hermes 长驻进程 | 通过 | 通过 |
| DSH Desktop Host | 盘符元数据失败 | 通过 |
| DSH PowerShell | 盘符元数据失败 | 通过 |
| OpenCode 本地 MCP | 盘符元数据失败 | 通过 |

这些测试不经过模型。MCP 使用合成本地服务，覆盖连接、初始化、工具发现和适用的关闭流程，没有执行工具调用。DSH Host 通过提取发布包中的 `DesktopHostProcess` 声明运行真实 Host，父测试入口也在被测边界内。它们验证的是这些执行入口，完整桌面界面和业务任务不在本次验收中。

FinShield 的 29 项基础案例与六个执行入口的进程身份观察均符合 AC 预期。在所记录的配置下，原有执行代码完成了启动、通信、取得结果和退出流程；这说明被测工具链可以在保留 AC 身份的同时工作。具体资源是否被正确限制仍需另行验证，AC 身份本身不能证明所有防护生效。

完整结果、环境差异、局部授权更新和未测范围见[AppContainer 子进程实验记录](../reference/appcontainer-child-process-experiments.md)，代码见[公开实验目录](https://github.com/finogeeks/finsafe/tree/main/examples/appcontainer-child-processes)。设备防护的独立记录可参阅 [Safety 摄像头对照实测](https://safety.finaios.ai/zh-cn/cases/camera-capture/)和[其他场景结果](https://safety.finaios.ai/)。
