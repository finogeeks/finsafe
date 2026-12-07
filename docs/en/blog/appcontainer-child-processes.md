# Agent tool chains in AppContainer: compatibility tests

<span id="how-finshield-makes-agent-tool-chains-work-inside-appcontainer"></span>

[中文](../../zh-CN/blog/appcontainer-child-processes.md) · [Technical blog](README.md)

<p class="blog-meta">Recorded experiments · Execution isolation · 2026-11-29</p>

Starting Python does not establish that its children can communicate; running Node.js does not establish that `spawn()` will return. On Windows 11, we compared native AppContainer, MXC 1.0.1 and FinShield 0.11.72 across 29 basic cases and six real Agent execution entries. FinShield completed their defined flows, while the MXC and native AC controls failed on some initialization and communication paths.

This article explains where failures occurred and compares results for the same cases. See the [experiment record](../reference/appcontainer-child-process-experiments.md) for complete environments, individual results and collection scope.

<span id="1-why-does-making-a-presentation-start-so-many-programs"></span>

<span id="2-why-did-finshield-choose-appcontainer"></span>

## 1 Why test child processes and communication?

When making a presentation, an Agent might use Python or JavaScript to process tables and produce charts, then launch document converters and page renderers to check layout. For a local MCP service, it must start the service and exchange messages through stdin/stdout. These tasks require input delivery, returned output and normal exit as well as program startup. This experiment tests those underlying steps; it did not execute a complete presentation-making task.

AppContainer (AC) is a Windows process-isolation mechanism. Windows checks access using the process's application identity, capabilities and resource permissions; an object available to the current user may not be available to an AC process. FinShield uses this mechanism on Windows to constrain execution processes while retaining local tools. [AppContainer permissions](https://learn.microsoft.com/en-us/windows/win32/secauthz/implementing-an-appcontainer) · [Legacy application integration](https://learn.microsoft.com/en-us/windows/win32/secauthz/appcontainer-for-legacy-applications-) · [Resource isolation](https://learn.microsoft.com/en-us/windows/win32/secauthz/appcontainer-isolation)

Runtimes themselves open devices, create pipes and establish local connections, all subject to AC restrictions. Microsoft's [Microsoft eXecution Container (MXC)](https://github.com/microsoft/mxc) wraps several isolation backends in an SDK. We selected its AC backend to compare compatibility with the native AC control and FinShield.

<span id="6-comparison-from-starting-interpreters-to-completing-execution-chains"></span>

## 2 Experiment conditions and results

Native AC and MXC results were collected on November 28, 2026; the final FinShield retest completed on November 29.

| Item | Version or configuration |
| --- | --- |
| System | Windows 11 23H2 x64, 22631.6199 |
| Python basic cases / AgentScope | CPython 3.12.10; AgentScope 2.0.12 |
| Hermes | v0.23.5, installed from its release lockfile; CPython 3.14.7 |
| Node basic cases / DSH Shell | Node.js 24.22.1, libuv 1.52.1; DSH 0.2.2-rc.5 |
| DSH Desktop | 0.2.2-rc.5; Electron 44.7.0 / Node 24.21.0 |
| OpenCode | Windows release files 1.19.6, using that release's runtime |
| MXC | SDK 1.0.1, appcontainer-dacl backend |
| FinShield | Public 0.11.72 CLI/runtime, existing shared identity, host networking |

| Cases completing their defined flow | Ordinary process | Native AC control | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- | --- |
| Python / Node.js basic cases | 29/29 | 0/29 | 12/29 | 29/29 |
| Real Agent execution entries | 6/6 | 0/6 | 1/6 | 6/6 |

**The groups did not use equivalent security policies.** They differed in the native group's zero capabilities and directory grants, MXC policy preparation, FinShield's existing shared authorization, directory layout and some dependency installations. The table compares functional completion under these configurations; it cannot independently rank security strength. An entry-initialization failure counts as incomplete and does not mean that the child-process API was reached.

<span id="3-start-with-the-simplest-child-process-calls"></span>

## 3 Four failure types in native AC

The basic cases begin with one printed line: a parent starts a child, collects its output and checks its exit. An ordinary process provides the baseline to rule out script and dependency problems. The same calls then run in restricted environments to locate failures in startup, communication or exit.

### 3.1 Python starts Python: NUL fails first

The first case uses `subprocess.Popen()` to start another Python that writes markers to stdout and stderr. `stdin=DEVNULL` supplies no input; two `PIPE` values capture normal and error output separately. `communicate(timeout=8)` waits for completion and reads the results, after which the test checks the exit code and output. The core call is shown below; the complete probe also records process identity and other information:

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

The ordinary-process capture, with identity events omitted and the results organized by output stream, is:

```text
stdout: AC_PROBE_OK
stderr: AC_PROBE_STDERR
returncode: 0
```

The native AC control did not complete this case. The retained experiment record locates the failure at opening NUL, rather than the output pipe. Its result summary is:

```text
Open NUL: access denied
Popen case: fail
```

On Windows, `DEVNULL` refers to the NUL device, which Python must open first. That access was denied, preventing the subsequent child-process call from completing as expected. **An ordinary Popen call already depends on system objects outside the script directory.**

### 3.2 Pipe communication: the same parameters, different namespaces

We next test NUL and the pipe types separately so that the first error does not prevent further diagnosis. The probe opens NUL, creates an anonymous pipe, and creates global and LOCAL named pipes. For the named pipes, only the name prefix changes; the remaining parameters stay the same. Run the two calls below separately; the complete probe catches each exception individually:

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

`3` requests duplex access, and `0x40000000` enables overlapped I/O for asynchronous reads and writes. The observed results are:

| Operation | Ordinary process | Native AC control |
| --- | --- | --- |
| Open NUL | success | access denied |
| Create anonymous pipe | success | success |
| Create global named pipe | success | WinError 5 |
| Create LOCAL named pipe | success | success |

The global named pipe returns `WinError 5`, meaning access denied; creation succeeds with the `\\.\pipe\LOCAL\` prefix. **The difference lies in the Windows object namespace.** An application requesting `PIPE` does not necessarily get an anonymous pipe: [CPython 3.12.10's Windows asyncio implementation](https://github.com/python/cpython/blob/v3.12.10/Lib/asyncio/windows_utils.py) generates global `python-pipe` names. [Microsoft's named-pipe documentation](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-createnamedpipea#remarks) describes the LOCAL naming requirement for UWP AppContainer processes on Windows 10 version 1709 and later. Our Win32 probes also observe a namespace difference. Granting read access to the script does not change how the runtime creates its pipes, which explains why opening files does not guarantee working communication.

### 3.3 Node starts Node: execution stalls before spawn returns

The Node case also starts another interpreter, prints a line and sends the child's output back to the parent. Markers before and after `spawn()` distinguish failing to reach the call from the call failing to return:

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

The initial file-entry run fails during drive-metadata lookup. The retained record contains this error:

```text
EPERM: operation not permitted, lstat 'D:\'
```

The probe has not run at this point, so this is not a pipe or IPC result. To examine the child-process call, we use the `node -e` evaluation entry to bypass entry-file loading. Keeping the runtime fixed and changing the standard-stream configuration produces the following stage summary:

| Configuration | Before spawn | After spawn returns | Result |
| --- | --- | --- | --- |
| Inherited stdio | `before_spawn` | `spawn_returned` | pass |
| Piped stdio | `before_spawn` | no `spawn_returned` | terminated by external watchdog after timeout |
| IPC channel | `before_spawn` | no `spawn_returned` | terminated by external watchdog after timeout |

Inherited stdio completes, showing that this AC environment can create a child. Blocking appears when pipe or IPC is added, narrowing the problem to communication-channel setup. [libuv 1.52.1's Windows pipe implementation](https://github.com/libuv/libuv/blob/v1.52.1/src/win/pipe.c) uses global pipe names and retries `ERROR_ACCESS_DENIED` as a possible name collision. This is consistent with the pipe access denial and `spawn()` not returning, providing a source-supported explanation.

### 3.4 asyncio starts Python: initialization stalls before the coroutine begins

Finally, we test asynchronous child execution. The code uses `asyncio.create_subprocess_exec()` to start Python and collect output, with `wait_for()` limiting the wait. Compared with synchronous Popen, this also depends on an event loop and asynchronous communication facilities:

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

The ordinary-process case passes; both direct and Shell execution time out in native AC. To locate the blocked stage, we separately test an empty event loop, `socket.socketpair()` and an asynchronous pipe. The retained diagnostic results are:

| Diagnostic | Ordinary process | Native AC control |
| --- | --- | --- |
| Empty event loop | pass | timeout before entering coroutine |
| `socket.socketpair()` | pass | timeout |
| `asyncio.windows_utils.pipe()` | pass | WinError 5 |

Faulthandler diagnostics locate the event-loop block at `accept()` inside `_fallback_socketpair()`. The sequence below summarizes the call chain; it is not a complete original stack trace:

```text
Proactor event-loop initialization
  → _make_self_pipe()
  → socket.socketpair()
  → _fallback_socketpair()
  → accept(): blocked
```

The default Windows Proactor loop needs `socket.socketpair()` for its wakeup channel. The tested Python implements it through a local TCP pair. This step did not complete in the native AC control, so the coroutine's child-process code never had a chance to execute. **The eight-second timeout around `communicate()` cannot cover earlier event-loop initialization.** Separately, the direct asynchronous-pipe diagnostic encountered `WinError 5`. These results point to local communication and named pipes respectively; not every asyncio timeout can be attributed to the child-process API itself. [Event-loop implementation](https://github.com/python/cpython/blob/v3.12.10/Lib/asyncio/proactor_events.py) · [socketpair implementation](https://github.com/python/cpython/blob/v3.12.10/Lib/socket.py)

### 3.5 These tests come from everyday execution paths in open-source Agents

These tests were extracted from actual execution code in AgentScope, Hermes, DSH and OpenCode. Running commands, starting local MCP services and maintaining background processes are everyday functions. Child creation, standard streams and IPC underpin them:

| Open-source project | Actual use | Required mechanisms | Source references |
| --- | --- | --- | --- |
| AgentScope | Execute local commands and connect to local MCP services | asyncio children, standard input/output, event loop | [Command backend](https://github.com/agentscope-ai/agentscope/blob/b76f2726751e774541ece42256def65c247d4131/src/agentscope/tool/_builtin/_backend.py#L991-L1040), [MCP client](https://github.com/agentscope-ai/agentscope/blob/b76f2726751e774541ece42256def65c247d4131/src/agentscope/mcp/_mcp_client.py#L221-L231) |
| Hermes | Start a long-lived process and keep exchanging data | Popen, bidirectional stdio, EOF and exit handling | [Long-lived process](https://github.com/NousResearch/hermes-agent/blob/a428f5344f777ccafe389c79d5b09384abef1437/tools/environments/local.py#L1344-L1359) |
| DSH | Start the execution Host and run tools through PowerShell | Child creation, standard streams, IPC | [Host lifecycle](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/apps/desktop/src/host-process.ts#L223-L245), [PowerShell executor](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/packages/shell/pwsh-local/src/index.ts#L198-L214) |
| OpenCode | Start local MCP services and exchange protocol messages | Child creation, standard input/output | [MCP transport](https://github.com/anomalyco/opencode/blob/59af60fbf44b6144e1c2e1051e7f8fd576c8d8d9/packages/core/src/mcp/stdio.ts#L100-L113) |

<span id="4-can-microsofts-mxc-run-these-basic-calls"></span>

<span id="41-results-at-a-glance-12-pass-17-do-not"></span>

<span id="5-how-does-finshield-complete-these-execution-paths"></span>

## 4 The same calls under MXC and FinShield

MXC completed 12 basic cases: four synchronous Popen standard-stream configurations, bidirectional stdio, multi-part and large output, nested PowerShell calls, and expected-error, timeout and cancellation handling. The 17 incomplete cases involved multiprocessing, nested cmd, Python calling Node, Node file entries and asyncio. The final FinShield retest used the same execution code and completed the defined flows for all 29 basic cases.

<span id="42-python-multiprocessing-and-nested-calls-still-fail"></span>

<span id="51-python-from-popen-to-multiprocessing-and-nested-calls"></span>

### Python multiprocessing and nested calls

The `multiprocessing` case uses `spawn` to create a worker and `Pipe()` to send `ping`, requiring the worker to return the same message and exit. MXC returned `WinError 5`; under FinShield, request/response and exit completed. Related results were:

| Case | Native AC control | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- |
| Popen with separate output capture | Failed | Passed | Passed |
| multiprocessing worker communication | Failed | WinError 5 | Passed |
| Python → cmd → tool | Failed | Failed | Passed |
| Python → PowerShell → tool | Failed | Passed | Passed |
| Python → Node | Failed | Failed | Passed |

Popen success does not resolve compatibility for other calls: multiprocessing requires an additional communication flow, and nested calls pass through another shell or runtime. Use the collector in the public experiment directory to collect individual cases. For example, this MXC multiprocessing command requires `--launcher` to point to a prepared experiment launch configuration:

```powershell
python examples/appcontainer-child-processes/run.py `
  --backend mxc `
  --launcher C:/lab/mxc-launcher.json `
  --case python.multiprocessing
```

<span id="43-named-pipes-nul-opens-but-global-pipes-are-still-denied"></span>

<span id="44-node-starts-node-entry-lookup-fails-and-communication-still-blocks-after-bypassing-it"></span>

<span id="45-asyncio-starts-python-event-loop-initialization-still-does-not-complete"></span>

<span id="52-pipes-the-original-global-names-can-be-created"></span>

<span id="53-node-file-entry-pipe-and-ipc-all-complete"></span>

<span id="54-asyncio-enter-the-coroutine-collect-output-and-exit-normally"></span>

### Pipes, Node and asynchronous initialization

Standalone diagnostics repeated the calls in section 3. They are not additional cases in the 29-case total:

| Diagnostic | Native AC control | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- |
| Open NUL | Access denied | Succeeded | Succeeded |
| Create anonymous pipe | Succeeded | Succeeded | Succeeded |
| Create global named pipe | WinError 5 | WinError 5 | Succeeded |
| Create LOCAL named pipe | Succeeded | Succeeded | Succeeded |
| Node evaluation entry, pipe / IPC | Timeout | Timeout | Passed |
| `asyncio.windows_utils.pipe()` | WinError 5 | WinError 5 | Passed |

FinShield's Node basic cases ran through normal file entries. All 12 passed, covering `spawn`, `exec`, `execFile`, `fork`, bidirectional communication, multi-part and large output, calling Python and expected-error handling. The pipe case received the expected output, the IPC case received a `ping` reply, and process exit was checked afterward. These final-report event excerpts omit fixed probe identifiers:

```json
{"event":"result","case":"spawn-pipe","status":"pass","details":{"stdio":"pipe","output_asserted":true}}
{"event":"result","case":"fork-ipc","status":"pass","details":{}}
```

The MXC and native AC empty-event-loop and `socket.socketpair()` diagnostics timed out in `_fallback_socketpair()` at `accept()`. The main MXC experiment allowed outbound networking and denied inbound traffic. A further explicit request for ingress and host loopback returned this SDK error before program startup:

```text
network.ingress.hostLoopback='allow' is not supported by this version of Windows; host-loopback ingress requires native ProcessContainer support
```

The requested loopback configuration was unavailable for that system/backend combination. FinShield's two asyncio basic cases used the default event loop and original execution code to start children, check stdout/stderr and exit normally, without an IPv6 substitution to obtain a pass.

<span id="55-real-agent-entries-released-code-completes-its-execution-flows"></span>

## 5 Six real Agent execution entries

After the basic tests, we called Agent execution code from released packages directly. For AgentScope, `LocalBackend.exec_shell` creates the asyncio child and captures its output:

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

| Real execution entry | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- |
| AgentScope command execution | Timeout before method | Passed |
| AgentScope local MCP | Timeout before method | Passed |
| Hermes long-lived process | Passed | Passed |
| DSH Desktop Host | Drive-metadata failure | Passed |
| DSH PowerShell | Drive-metadata failure | Passed |
| OpenCode local MCP | Drive-metadata failure | Passed |

These tests do not involve a model. MCP uses a synthetic local service, covering connection, initialization, tool discovery and applicable shutdown, without executing tool calls. The DSH Host test extracts the released `DesktopHostProcess` declaration to run a real Host; the parent test entry also runs inside the tested boundary. The tests verify those execution entries, not the full desktop interface or business tasks.

Process-identity observations for FinShield's 29 basic cases and six execution entries all matched the expected AC identity. Under the recorded configuration, original execution code completed startup, communication, output collection and exit. This shows the tested tool chain working while retaining its AC identity. Correct enforcement on specific resources needs separate verification; AC identity alone does not establish every protection effect.

See the [AppContainer child-process experiment record](../reference/appcontainer-child-process-experiments.md) for full results, environment differences, partial authorization updates and untested scope, and the [public experiment directory](https://github.com/finogeeks/finsafe/tree/main/examples/appcontainer-child-processes) for code. Independent device-protection records are available in the [Safety camera comparison](https://safety.finaios.ai/zh-cn/cases/camera-capture/) and [other scenario results](https://safety.finaios.ai/).
