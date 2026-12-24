---
pageType: record
---

# Agent subprocesses: AppContainer comparison records

<a id="appcontainer-child-process-experiment-record"></a>

[中文](../../zh-CN/reference/appcontainer-child-process-experiments.md) · [Return to the article](../blog/appcontainer-child-processes.md)

These Windows tests of Agent subprocesses compare 29 Python/Node.js cases and six execution entries under native AppContainer (AC), MXC and FinShield, with the environment, complete results, source references and collection scope retained here. The checks invoke released execution code without a model call. Findings concern the versions and configurations below and support the [technical article](../blog/appcontainer-child-processes.md).

## Results at a glance

| Cases completing their expected flow | Ordinary | Native AC control | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- | --- |
| Python/Node.js mechanisms | 29/29 | 0/29 | 12/29 | 29/29 |
| Real Agent execution entries | 6/6 | 0/6 | 1/6 | 6/6 |

These counts describe completion of the expected functional flow. Entry initialization failures count as incomplete flows and do not establish that the intended child-process API ran. Identity observations in all 35 final FinShield cases matched the expected AC boundary. The two asyncio mechanism cases and two AgentScope entries used default execution code without an IPv6 substitution.

Tests invoke actual release code without a model. MCP uses synthetic local services and does not include tool calls. DSH Host extracts the shipped `DesktopHostProcess` declaration and runs the real packaged Host, with its parent harness also inside the tested boundary. Complete desktop UI, presentation delivery and all resource boundaries were not evaluated here.

## Environment and comparison conditions

Native AC and MXC results were collected on November 28; the final FinShield campaign completed on November 29. The public repository's [experiment directory](https://github.com/finogeeks/finsafe/tree/main/examples/appcontainer-child-processes) contains the scripts and collectors.

| Item | Version or configuration |
| --- | --- |
| OS | Windows 11 23H2 x64, 22631.6199 |
| Python mechanisms / AgentScope | CPython 3.12.10; AgentScope 2.0.12 |
| Hermes | v0.23.5 installed from its release lock; CPython 3.14.7 |
| Node mechanisms / DSH shell | Node.js 24.22.1, libuv 1.52.1; DSH 0.2.2-rc.5 |
| DSH Desktop | 0.2.2-rc.5; Electron 44.7.0 / Node 24.21.0 |
| OpenCode | Windows release executable 1.19.6, using its shipped runtime |
| MXC control | SDK 1.0.1, appcontainer-dacl |
| Final FinShield campaign | Public 0.11.72 CLI/runtime, existing shared identity, network host |

Native zero-capability directory grants, MXC policy preparation and FinShield's existing shared authorization are not equivalent security policies. Directory layouts and some dependency installations also differ. Cross-product tables show observed functional results and do not establish equivalent security policies. Code and evidence-script hashes stayed unchanged during the final campaign.

## Six execution paths and their public sources

| Product and entry | Execution chain | Public source reference |
| --- | --- | --- |
| AgentScope local command | LocalBackend.exec_shell → asyncio child → output | [Command backend](https://github.com/agentscope-ai/agentscope/blob/b76f2726751e774541ece42256def65c247d4131/src/agentscope/tool/_builtin/_backend.py#L991-L1040) |
| AgentScope local MCP | MCP client → stdio service → protocol | [MCP client](https://github.com/agentscope-ai/agentscope/blob/b76f2726751e774541ece42256def65c247d4131/src/agentscope/mcp/_mcp_client.py#L221-L231) |
| Hermes long-lived process | _spawn_long_lived → byte stdio → requests and EOF | [Long-lived process](https://github.com/NousResearch/hermes-agent/blob/a428f5344f777ccafe389c79d5b09384abef1437/tools/environments/local.py#L1344-L1359) |
| DSH Desktop Host | Electron Node mode → Host → stdio and IPC | [Host lifecycle](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/apps/desktop/src/host-process.ts#L223-L245) |
| DSH PowerShell | PwshLocalExecutor → subprocess service → PowerShell → tool | [PowerShell provider](https://github.com/deepseek-ai/deepseek-harness/blob/4b399c39a6d1479cd84ca591b4d7c88e24d38a96/packages/shell/pwsh-local/src/index.ts#L198-L214) |
| OpenCode local MCP | MCP client → stdio transport → service | [stdio transport](https://github.com/anomalyco/opencode/blob/59af60fbf44b6144e1c2e1051e7f8fd576c8d8d9/packages/core/src/mcp/stdio.ts#L100-L113) |


## Complete comparison of all 29 mechanism cases

An entry failure means the process exited during drive-metadata lookup before its intended API ran. Failure and timeout are not passes. Negative cases, such as missing executables and expected nonzero exits, pass when the expected error is observed.

| Case | Ordinary | Native AC control | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- | --- |
| Python Popen, separate stdout/stderr | pass | fail | pass | pass |
| Python Popen, merged stderr | pass | fail | pass | pass |
| Python Popen, inherited stdio | pass | fail | pass | pass |
| Python Popen, ignored stdio | pass | fail | pass | pass |
| Python asyncio, direct execution | pass | timeout | timeout | pass |
| Python asyncio, Shell execution | pass | timeout | timeout | pass |
| Python bidirectional stdio and EOF | pass | fail | pass | pass |
| Python repeated output | pass | fail | pass | pass |
| Python 256 KiB output | pass | fail | pass | pass |
| Python multiprocessing spawn | pass | fail | fail | pass |
| Python → cmd → tool | pass | fail | fail | pass |
| Python → PowerShell → tool | pass | fail | pass | pass |
| Python → Node | pass | fail | fail | pass |
| Python missing executable | pass | fail | pass | pass |
| Python expected nonzero exit | pass | fail | pass | pass |
| Python bounded timeout | pass | fail | pass | pass |
| Python cancel direct child | pass | fail | pass | pass |
| Node spawn, pipe | pass | entry failure | entry failure | pass |
| Node spawn, inherit | pass | entry failure | entry failure | pass |
| Node spawn, ignore | pass | entry failure | entry failure | pass |
| Node exec | pass | entry failure | entry failure | pass |
| Node execFile | pass | entry failure | entry failure | pass |
| Node fork, IPC roundtrip | pass | entry failure | entry failure | pass |
| Node bidirectional stdio and EOF | pass | entry failure | entry failure | pass |
| Node repeated output | pass | entry failure | entry failure | pass |
| Node 256 KiB output | pass | entry failure | entry failure | pass |
| Node → Python | pass | entry failure | entry failure | pass |
| Node missing executable | pass | entry failure | entry failure | pass |
| Node expected nonzero exit | pass | entry failure | entry failure | pass |

Repeated-output checks establish content completeness, not arrival latency; 256 KiB output is not a throughput benchmark. Timeout and cancellation checks target a direct child and do not establish arbitrary descendant-tree cleanup.


## Complete comparison of all six real execution entries

| Actual execution entry | Ordinary | Native AC control | MXC 1.0.1 | FinShield 0.11.72 |
| --- | --- | --- | --- | --- |
| AgentScope command | pass | timeout before method | timeout before method | pass |
| AgentScope local MCP | pass | timeout before method | timeout before method | pass |
| Hermes long-lived process | pass | initialization timeout | pass | pass |
| DSH Desktop Host | pass | NUL initialization failure | drive-metadata failure | pass |
| DSH PowerShell | pass | drive-metadata failure | drive-metadata failure | pass |
| OpenCode local MCP | pass | drive-metadata failure | drive-metadata failure | pass |

MCP results cover connection/initialization, discovery and applicable close behavior, without tool calls. Observing any-Job membership does not establish a particular Job's limits.


## Collection, partial authorization updates and coverage limits

`python_probe.py` and `node_probe.mjs` cover APIs, communication, nested execution and errors. `python_channels.py`, `node_channels.mjs` and `asyncio_bootstrap.py` separate initialization problems. `agent_python.py`, `agent_dsh.mjs` and `agent_dsh_host.cjs` invoke actual released implementations. Collectors retain commands, versions, source hashes, output and exit/timeout status, and inspect process tokens. Missing results, abnormal exits and unknown identities cannot count as passes.

The campaign also checked a partial authorization update. After changing only network configuration, the official check returned `filesystem: same`, `network: different`; after reauthorization, both returned `same`. Filesystem digests, authorization receipts, propagation progress and compatibility records stayed unchanged. The network digest changed and the identity stayed fixed, supporting reuse of filesystem authorization in this transition.

Network content inspection, complete model tasks and presentation rendering, and full resource/descendant-lifecycle acceptance are outside these conclusions. Raw logs contain local paths and transient service tokens and are not published as a download. Public reproduction code is not a copy of all author-side raw evidence.

## Native AC diagnostic code and output {#native-diagnostics}

### Python starts Python: NUL fails first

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

### Pipe communication: the same parameters, different namespaces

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

### Node starts Node: execution stalls before spawn returns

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

### asyncio starts Python: initialization stalls before the coroutine begins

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

## MXC and FinShield runtime comparison {#runtime-comparison}

MXC completed 12 basic cases: four synchronous Popen standard-stream configurations, bidirectional stdio, multi-part and large output, nested PowerShell calls, and expected-error, timeout and cancellation handling. The 17 incomplete cases involved multiprocessing, nested cmd, Python calling Node, Node file entries and asyncio. The final FinShield retest used the same execution code and completed the defined flows for all 29 basic cases.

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

### Pipes, Node and asynchronous initialization

Standalone diagnostics repeated the native AC diagnostic calls above. They are not additional cases in the 29-case total:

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
