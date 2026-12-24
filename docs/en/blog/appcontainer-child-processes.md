---
pageType: article
---

<a id="agent-tool-chains-in-appcontainer-compatibility-tests"></a>

<a id="agent-tool-chains-in-appcontainer"></a>

# AI agent sandbox compatibility: Windows tool-chain tests

[中文](../../zh-CN/blog/appcontainer-child-processes.md)

<p class="blog-meta">Recorded experiments · Windows 11 23H2 x64 · 2026-11-29</p>

<a id="1-why-test-child-processes-and-communication"></a>

To check AI agent sandbox compatibility, follow a tool call through to its output and exit. An Agent making a presentation may use Python to draw a chart, launch a converter and read its output; the child process must receive input, return the result and exit. In these Windows AppContainer experiments, calls could stop at NUL access, named pipes, drive metadata checks or event-loop initialization.

Four configurations ran the same child-process calls. FinShield 0.11.72 with an existing shared identity and host networking completed 29 basic Python and Node.js cases and six Agent execution paths. All six paths ran without a model; the experiment exercised the tools and did not produce a complete presentation.

<a id="2-experiment-conditions-and-results"></a>

## How many cases did each environment complete?

AppContainer (AC) isolates processes on Windows. Windows uses a process's application identity, capabilities and resource permissions to decide which objects it can access. FinShield uses this mechanism to run local tools. [Microsoft's permissions guide](https://learn.microsoft.com/en-us/windows/win32/secauthz/implementing-an-appcontainer) · [Legacy applications](https://learn.microsoft.com/en-us/windows/win32/secauthz/appcontainer-for-legacy-applications-) · [Resource isolation](https://learn.microsoft.com/en-us/windows/win32/secauthz/appcontainer-isolation)

| Completed cases | Ordinary process | Native AC | MXC 1.0.1 | FinShield 0.11.72 |
| --- | ---: | ---: | ---: | ---: |
| Python and Node.js basics | 29/29 | 0/29 | 12/29 | 29/29 |
| Agent execution paths | 6/6 | 0/6 | 1/6 | 6/6 |

Ordinary processes established that the scripts and dependencies worked. Native AC used an identity with zero capabilities and specific directory grants. Microsoft's [MXC SDK](https://github.com/microsoft/mxc) used a prepared AppContainer backend, and FinShield used existing grants. Directory layouts and some installed dependencies also differed. A case that stopped before its target call counts as incomplete. Comparing security policies would require different tests

<a id="3-four-failure-types-in-native-ac"></a>

## Where did the child processes stop?

One Python call illustrates the problem. The parent wanted the child to print a line. It first opened the Windows NUL device to give the child empty input, before setting up the output channel. Native AC denied access to NUL. A readable script could still stop at this step

Three more comparisons located other failures:

| What the runtime tried | What happened |
| --- | --- |
| Python created a pipe for two processes to exchange data | Native AC allowed anonymous and LOCAL named pipes. Windows returned `WinError 5` for a global named pipe with otherwise identical parameters. A runtime may assign a global name when an application requests a pipe |
| Node.js started a child | In native AC, loading the entry file failed during a drive metadata check. An evaluation entry with inherited streams completed. With pipe or IPC, `spawn()` did not return and the external watchdog stopped the run |
| Python used asyncio to start a child | In both native AC and MXC, the event loop timed out while establishing a local connection. The coroutine had not started, so its eight-second timeout had not started either |

MXC completed synchronous Popen calls, bidirectional streams and some nested calls, including Python calling PowerShell. The multiprocessing worker exchange returned `WinError 5`. Python calls to cmd or Node.js also failed to complete. The final FinShield retest used the original execution code. Node.js started from an entry file. The pipe case returned the expected output and the IPC case returned `ping`. Both asyncio cases used the default event loop and exited normally

<a id="35-these-tests-come-from-everyday-execution-paths-in-open-source-agents"></a>
<a id="5-six-real-agent-execution-entries"></a>

## What did the six Agent paths do?

The AgentScope command entry calls `LocalBackend.exec_shell` from the released package. It starts a child and collects the output. The experiment checked the exit code and looked for the expected marker in stdout:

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

| Released entry | Work exercised |
| --- | --- |
| AgentScope command and local MCP | One path ran a local command and captured output. The other exchanged protocol messages with a local MCP service |
| Hermes long-lived process | It exchanged several messages through standard streams, then checked end of input and process exit |
| DSH Desktop Host and PowerShell | The test extracted the released `DesktopHostProcess` declaration to run the real Host. Its parent also ran inside the tested environment. A separate entry ran a PowerShell tool through the Shell service |
| OpenCode local MCP | It started a local service, connected over standard streams and discovered tools |

FinShield completed all six. MXC completed the Hermes long-lived process. Both AgentScope entries timed out before the method began, and both DSH entries and OpenCode failed during drive metadata checks. Native AC completed none of the six. The [experiment record](../reference/appcontainer-child-process-experiments.md) lists the versions, public source and individual results

> **Limits**
>
> - All six paths ran without a model. MCP used a synthetic local service for connection, initialization, tool discovery and applicable shutdown. Actual tool calls, the full desktop interface and business tasks need their own results
> - Process observations matched the expected AC identity in all 29 basic cases and six FinShield entries. Check an operation on the resource to establish how that resource is protected. For separate device tests, see the [camera comparison](https://safety.finaios.ai/zh-cn/cases/camera-capture/) and [other scenarios](https://safety.finaios.ai/)

## Where to find individual results

<a id="31-python-starts-python-nul-fails-first"></a>
<a id="32-pipe-communication-the-same-parameters-different-namespaces"></a>
<a id="33-node-starts-node-execution-stalls-before-spawn-returns"></a>
<a id="34-asyncio-starts-python-initialization-stalls-before-the-coroutine-begins"></a>
<a id="4-the-same-calls-under-mxc-and-finshield"></a>
<a id="python-multiprocessing-and-nested-calls"></a>
<a id="pipes-node-and-asynchronous-initialization"></a>
<a id="how-finshield-makes-agent-tool-chains-work-inside-appcontainer"></a>
<a id="1-why-does-making-a-presentation-start-so-many-programs"></a>
<a id="2-why-did-finshield-choose-appcontainer"></a>
<a id="6-comparison-from-starting-interpreters-to-completing-execution-chains"></a>
<a id="3-start-with-the-simplest-child-process-calls"></a>
<a id="4-can-microsofts-mxc-run-these-basic-calls"></a>
<a id="41-results-at-a-glance-12-pass-17-do-not"></a>
<a id="5-how-does-finshield-complete-these-execution-paths"></a>
<a id="42-python-multiprocessing-and-nested-calls-still-fail"></a>
<a id="51-python-from-popen-to-multiprocessing-and-nested-calls"></a>
<a id="43-named-pipes-nul-opens-but-global-pipes-are-still-denied"></a>
<a id="44-node-starts-node-entry-lookup-fails-and-communication-still-blocks-after-bypassing-it"></a>
<a id="45-asyncio-starts-python-event-loop-initialization-still-does-not-complete"></a>
<a id="52-pipes-the-original-global-names-can-be-created"></a>
<a id="53-node-file-entry-pipe-and-ipc-all-complete"></a>
<a id="54-asyncio-enter-the-coroutine-collect-output-and-exit-normally"></a>
<a id="55-real-agent-entries-released-code-completes-its-execution-flows"></a>

| Question | Record |
| --- | --- |
| Where did NUL, pipe, Node.js and asyncio calls fail? | [Native AC diagnostic code and output](../reference/appcontainer-child-process-experiments.md#native-diagnostics) |
| How did MXC and FinShield handle the same calls? | [Multiprocessing, nested calls and asynchronous communication](../reference/appcontainer-child-process-experiments.md#runtime-comparison) |
| What versions, authorization changes and collection methods were used? | [Experiment conditions and full record](../reference/appcontainer-child-process-experiments.md), [public experiment code](https://github.com/finogeeks/finsafe/tree/main/examples/appcontainer-child-processes) |
