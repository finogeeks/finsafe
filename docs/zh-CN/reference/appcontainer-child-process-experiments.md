---
pageType: record
---

# Agent 子进程：AppContainer 对照实验记录

<a id="appcontainer子进程实验记录"></a>

[English](../../en/reference/appcontainer-child-process-experiments.md) · [返回文章](../blog/appcontainer-child-processes.md)

这组 Windows Agent 子进程实验对照原生 AppContainer（AC）、MXC 与 FinShield，覆盖29项 Python/Node.js 案例和六个实际执行入口，保留环境、完整结果、源码索引和采集范围。检查调用实际发布代码，没有调用模型。结论对应下列版本与配置，作为[技术文章](../blog/appcontainer-child-processes.md)的配套记录。

## 结果概览

| 完成约定流程的案例 | 普通进程 | 原生AC控制组 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- | --- |
| Python／Node.js基础案例 | 29/29 | 0/29 | 12/29 | 29/29 |
| 实际Agent执行入口 | 6/6 | 0/6 | 1/6 | 6/6 |

这些数字统计约定功能流程是否完成。入口初始化失败也记为未完成，不意味着对应子进程API已经执行。35项FinShield最终复测的进程身份观察均符合AC预期；两项asyncio基础案例与两个AgentScope入口使用默认执行代码，没有用IPv6替换取得通过结果。

测试调用实际发布代码，不经过模型；MCP使用合成本地服务，未包含工具调用。DSH Host通过提取发布包中的`DesktopHostProcess`声明运行真实Host，父测试入口也在被测边界内。完整桌面界面、PPT交付及所有资源边界没有在这里验收。

## 实验环境与对照条件

原生AC、MXC结果于11月28日采集，FinShield最终复测于11月29日完成。完整源码和采集器位于公开仓库的[实验目录](https://github.com/finogeeks/finsafe/tree/main/examples/appcontainer-child-processes)。

| 项目 | 版本或配置 |
| --- | --- |
| 系统 | Windows 11 23H2 x64，22631.6199 |
| Python基础案例／AgentScope | CPython 3.12.10；AgentScope 2.0.12 |
| Hermes | v0.23.5，按发行锁文件安装；CPython 3.14.7 |
| Node基础案例／DSH Shell | Node.js 24.22.1，libuv 1.52.1；DSH 0.2.2-rc.5 |
| DSH Desktop | 0.2.2-rc.5；Electron 44.7.0／Node 24.21.0 |
| OpenCode | Windows发行文件1.19.6，按实际发行运行时测试 |
| MXC对照 | SDK 1.0.1，appcontainer-dacl |
| FinShield最终复测 | 公开0.11.72 CLI／运行时，既有shared身份，network为host |

原生组的零能力与目录授权、MXC的策略准备、FinShield的既有shared授权并非等价安全策略；目录组织和部分依赖安装也有差别。因此，跨产品表用于呈现实际功能结果，不代表各组采用等价的安全策略。最终复测期间，代码与测试脚本的哈希保持不变。

## 六条执行路径与公开源码

| 产品与入口 | 执行链 | 公开源码参考 |
| --- | --- | --- |
| AgentScope本地命令 | `LocalBackend.exec_shell` → asyncio子进程 → 输出采集 | [命令后端](https://github.com/agentscope-ai/agentscope/blob/b76f2726751e774541ece42256def65c247d4131/src/agentscope/tool/_builtin/_backend.py#L991-L1040) |
| AgentScope本地MCP | MCP客户端 → stdio服务 → 协议交换 | [MCP客户端](https://github.com/agentscope-ai/agentscope/blob/b76f2726751e774541ece42256def65c247d4131/src/agentscope/mcp/_mcp_client.py#L221-L231) |
| Hermes长驻进程 | `_spawn_long_lived` → 字节标准流 → 多次请求与EOF | [长驻进程](https://github.com/NousResearch/hermes-agent/blob/a428f5344f777ccafe389c79d5b09384abef1437/tools/environments/local.py#L1344-L1359) |
| DSH Desktop Host | Electron Node模式 → Host → 标准流与IPC | [Host生命周期](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/apps/desktop/src/host-process.ts#L223-L245) |
| DSH PowerShell | `PwshLocalExecutor` → subprocess服务 → PowerShell → 工具 | [PowerShell提供者](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/packages/shell/pwsh-local/src/index.ts#L198-L214) |
| OpenCode本地MCP | MCP客户端 → stdio transport → 服务 | [stdio transport](https://github.com/anomalyco/opencode/blob/59af60fbf44b6144e1c2e1051e7f8fd576c8d8d9/packages/core/src/mcp/stdio.ts#L100-L113) |


## 29项基础案例的完整对照结果

“入口失败”指盘符元数据检查阶段退出，尚未执行对应API；失败和超时都不计为通过。程序不存在、预期非零退出等负向案例，以观察到预期错误为通过。

| 案例 | 普通进程 | 原生AC控制组 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- | --- |
| Python Popen，独立stdout／stderr | 通过 | 失败 | 通过 | 通过 |
| Python Popen，合并stderr | 通过 | 失败 | 通过 | 通过 |
| Python Popen，继承标准流 | 通过 | 失败 | 通过 | 通过 |
| Python Popen，忽略标准流 | 通过 | 失败 | 通过 | 通过 |
| Python asyncio，直接执行 | 通过 | 超时 | 超时 | 通过 |
| Python asyncio，Shell执行 | 通过 | 超时 | 超时 | 通过 |
| Python双向标准流与EOF | 通过 | 失败 | 通过 | 通过 |
| Python多段输出 | 通过 | 失败 | 通过 | 通过 |
| Python 256 KiB输出 | 通过 | 失败 | 通过 | 通过 |
| Python multiprocessing spawn | 通过 | 失败 | 失败 | 通过 |
| Python → cmd → 工具 | 通过 | 失败 | 失败 | 通过 |
| Python → PowerShell → 工具 | 通过 | 失败 | 通过 | 通过 |
| Python → Node | 通过 | 失败 | 失败 | 通过 |
| Python，程序不存在 | 通过 | 失败 | 通过 | 通过 |
| Python，预期非零退出 | 通过 | 失败 | 通过 | 通过 |
| Python，有限超时 | 通过 | 失败 | 通过 | 通过 |
| Python，取消直接子进程 | 通过 | 失败 | 通过 | 通过 |
| Node spawn，pipe | 通过 | 入口失败 | 入口失败 | 通过 |
| Node spawn，inherit | 通过 | 入口失败 | 入口失败 | 通过 |
| Node spawn，ignore | 通过 | 入口失败 | 入口失败 | 通过 |
| Node exec | 通过 | 入口失败 | 入口失败 | 通过 |
| Node execFile | 通过 | 入口失败 | 入口失败 | 通过 |
| Node fork，IPC往返 | 通过 | 入口失败 | 入口失败 | 通过 |
| Node双向标准流与EOF | 通过 | 入口失败 | 入口失败 | 通过 |
| Node多段输出 | 通过 | 入口失败 | 入口失败 | 通过 |
| Node 256 KiB输出 | 通过 | 入口失败 | 入口失败 | 通过 |
| Node → Python | 通过 | 入口失败 | 入口失败 | 通过 |
| Node，程序不存在 | 通过 | 入口失败 | 入口失败 | 通过 |
| Node，预期非零退出 | 通过 | 入口失败 | 入口失败 | 通过 |

多段输出检查内容完整性，不验证实时到达延迟；256 KiB输出不是吞吐测试。超时与取消针对直接子进程，不证明任意后代进程树的整体回收。


## 六个实际执行入口的完整对照结果

| 实际执行入口 | 普通进程 | 原生AC控制组 | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- | --- |
| AgentScope命令执行 | 通过 | 方法前超时 | 方法前超时 | 通过 |
| AgentScope本地MCP | 通过 | 方法前超时 | 方法前超时 | 通过 |
| Hermes长驻进程 | 通过 | 初始化超时 | 通过 | 通过 |
| DSH Desktop Host | 通过 | NUL初始化失败 | 盘符元数据失败 | 通过 |
| DSH PowerShell | 通过 | 盘符元数据失败 | 盘符元数据失败 | 通过 |
| OpenCode本地MCP | 通过 | 盘符元数据失败 | 盘符元数据失败 | 通过 |

MCP结果限于连接／初始化、工具发现和适用的关闭流程，没有包含工具调用。属于某个Job的观察不证明具体Job限额。


## 采集方法、局部授权更新与未覆盖范围

`python_probe.py`、`node_probe.mjs` 覆盖基础API、通信、嵌套执行及异常；`python_channels.py`、`node_channels.mjs` 和 `asyncio_bootstrap.py` 分离初始化问题；`agent_python.py`、`agent_dsh.mjs`、`agent_dsh_host.cjs` 调用实际发布实现。采集器保存命令、版本、源码哈希、输出、退出或超时状态，并查询进程令牌。没有结果、异常退出和身份未知都不算通过。

本次还完成了一次局部授权更新验证。只调整网络配置后，官方检查先返回 `filesystem: same`、`network: different`；重新授权后两者均为 `same`。文件系统摘要、授权收据、传播进度和兼容授权记录不变，网络摘要更新，身份不变，支持这次更新复用了文件系统授权。

网络内容检查、完整模型任务与PPT渲染，以及完整资源和后代生命周期验收，不在本文结论范围内。原始日志含有本地路径和短期服务令牌，没有作为公开下载发布；公开代码不等于作者本机的全部原始证据。

## 原生AC诊断代码与输出 {#native-diagnostics}

### Python启动Python：先在NUL上失败了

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

### 管道通信：相同参数，不同名称空间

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

### Node启动Node：spawn还没返回，程序就卡住了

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

### asyncio启动Python：还没进入协程，就停在了初始化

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

## MXC与FinShield运行时对照 {#runtime-comparison}

MXC 完成了 12 项基础案例：同步 Popen 的四种标准流配置、双向标准流、多段与大块输出、PowerShell 嵌套调用，以及预期错误、超时和取消处理。未完成的 17 项涉及多进程、cmd 嵌套、Python 调用 Node、Node 文件入口和 asyncio。FinShield 最终复测使用相同的执行代码，29 项基础案例均完成约定流程。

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

### 管道、Node 与异步初始化

独立诊断重复上面的原生AC诊断调用，不额外计入 29 项基础案例：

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
