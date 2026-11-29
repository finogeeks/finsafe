# Experiment status: 2026-11-28

The comparison is **incomplete**. The ordinary-process mechanism baseline passed
30/30 cases, and all nine released Agent component entries passed their stated
baseline checks. Native AC and MXC attempts expose several separate blockers.
FinShield has not entered the experiments: its authorization preflight rejects
the available configuration. These observations do not yet establish that
FinShield solves the tested failures.

## Fixed environment and scope

| Component | Tested version |
| --- | --- |
| Windows x64 | Windows 11 23H2, build 22631 |
| Python mechanism / AgentScope | CPython 3.12.10 |
| Node mechanism / DSH shell providers | Node.js 24.22.1, libuv 1.52.1 |
| AgentScope | 2.0.12 |
| Hermes | Public tag v0.23.5, official editable installation with its frozen lock; CPython 3.14.7 |
| DSH CLI and shell providers | 0.2.2-rc.5 |
| DSH Desktop | 0.2.2-rc.5; Electron 44.7.0, Node 24.21.0, libuv 1.52.1 |
| OpenCode | Public Windows executable 1.19.6 |
| MXC | Official `@microsoft/mxc-sdk` 1.0.1; observed `appcontainer-dacl` backend |
| FinShield | Public Windows release 0.11.65; preflight only |

MXC 1.1.0 returned `backend_unavailable` on this machine. At the user's request,
the AC comparison therefore pins the older public 1.0.1 release. The 1.1.0
preflight is retained separately. Locally installed FinShield 0.11.66 is excluded.

Native AC uses a disposable profile, zero capabilities and `CREATE_NO_WINDOW`.
Lab-owned runtime/probe files have package read access; workspace, temporary and
isolated home directories have write access. MXC additionally supplies its own
filesystem and network preparation. Its main run requests outbound allow and
inbound deny. These settings are not equivalent network policies: failures must
be interpreted by stage and configuration, rather than attributed collectively
to one subprocess mechanism. Each individual case keeps its runtime fixed
between backends.

## All 30 mechanism cases

`startup` means the file entry failed before the probe could execute, with
`EPERM: operation not permitted, lstat 'D:\'`. `timeout` is an observed backend
watchdog expiration, not an unknown outcome. `blocked` means FinShield rejected
authorization before starting the target. A pass on a negative case means the
expected error/termination was observed.

| Case | Ordinary | Native AC | MXC 1.0.1 | FinShield 0.11.65 |
| --- | --- | --- | --- | --- |
| python.popen-pipe | pass | fail | pass | blocked |
| python.popen-merged | pass | fail | pass | blocked |
| python.popen-inherit | pass | fail | pass | blocked |
| python.popen-ignore | pass | fail | pass | blocked |
| python.asyncio-exec | pass | timeout | timeout | blocked |
| python.asyncio-shell | pass | timeout | timeout | blocked |
| python.duplex | pass | fail | pass | blocked |
| python.stream | pass | fail | pass | blocked |
| python.bulk | pass | fail | pass | blocked |
| python.multiprocessing | pass | fail | fail | blocked |
| python.nested-cmd | pass | fail | fail | blocked |
| python.nested-pwsh | pass | fail | pass | blocked |
| python.nested-bash | pass | fail | fail | blocked |
| python.cross-node | pass | fail | fail | blocked |
| python.missing-program | pass | fail | pass | blocked |
| python.nonzero-exit | pass | fail | pass | blocked |
| python.timeout | pass | fail | pass | blocked |
| python.cancel | pass | fail | pass | blocked |
| node.spawn-pipe | pass | startup | startup | blocked |
| node.spawn-inherit | pass | startup | startup | blocked |
| node.spawn-ignore | pass | startup | startup | blocked |
| node.exec | pass | startup | startup | blocked |
| node.exec-file | pass | startup | startup | blocked |
| node.fork-ipc | pass | startup | startup | blocked |
| node.duplex | pass | startup | startup | blocked |
| node.stream | pass | startup | startup | blocked |
| node.bulk | pass | startup | startup | blocked |
| node.cross-python | pass | startup | startup | blocked |
| node.missing-program | pass | startup | startup | blocked |
| node.nonzero-exit | pass | startup | startup | blocked |

Native Python synchronous cases encounter access denial opening `NUL` before
their intended subprocess checks. MXC permits that operation and passes 12 of
the 30 cases. Its multiprocessing case reports `WinError 5`; nested Bash reports
`NtCreateDirectoryObject(\BaseNamedObjects\msys-…): 0xC0000022`.
Nested cmd and Python-to-Node also fail; their retained output must be examined
separately rather than presented as named-pipe failures.

## Channel and initialization diagnostics

| Diagnostic | Ordinary | Native AC | MXC 1.0.1 |
| --- | --- | --- | --- |
| Open NUL | success | access denied | success |
| Anonymous pipe | success | success | success |
| Global named pipe | success | WinError 5 | WinError 5 |
| LOCAL named pipe | success | success | success |
| Node evaluated entry, inherited stdio | pass | pass | pass |
| Node evaluated entry, piped stdio | pass | timeout inside spawn | timeout inside spawn |
| Node evaluated entry, IPC roundtrip | pass | timeout inside spawn | timeout inside spawn |
| Empty asyncio event loop | pass | timeout | timeout |
| socket.socketpair | pass | timeout | timeout |
| asyncio.windows_utils.pipe | pass | WinError 5 | WinError 5 |

Node diagnostics evaluate the source with `-e`, deliberately avoiding the
file-entry metadata failure. They therefore isolate channel creation without
substituting for the original file-entry or Agent tests. Markers reach
`before_spawn` but not `spawn_returned`; 45-second captures and shorter explicit
watchdog repeats are retained. AppContainer token observations are true for
the running diagnostic roots. Native AC's inherited-stdio success also rules
out a blanket claim that AC cannot create any child process.

Python faulthandler captures place the event-loop initialization timeout in
`socket._fallback_socketpair()` at `accept()`, called by the Proactor loop's
`_make_self_pipe()`. This occurs before the AgentScope tool methods. It must not
be reported as an observed failure of `create_subprocess_exec` itself.
The direct asyncio pipe diagnostic separately observes global named-pipe denial.

An additional MXC request explicitly allowed inbound and host-loopback traffic.
The SDK rejected it before launch:

```text
network.ingress.hostLoopback='allow' is not supported by this version of Windows; host-loopback ingress requires native ProcessContainer support
```

Thus the original timeout is not evidence that every possible MXC configuration
fails. The attempted remedy is unavailable on this tested OS/backend.

The [CPython 3.12.10 pipe implementation](https://github.com/python/cpython/blob/v3.12.10/Lib/asyncio/windows_utils.py)
uses global `python-pipe` names. The [libuv 1.52.1 implementation](https://github.com/libuv/libuv/blob/v1.52.1/src/win/pipe.c)
uses global `uv` pipe names and retries `ERROR_ACCESS_DENIED` as a name collision.
That retry loop is a source-based explanation consistent with the Node stage
markers and direct permission probe; a native stack trace of that loop has not
been collected.

## All nine released Agent entries

| Entry | Ordinary | Native AC | MXC 1.0.1 | FinShield 0.11.65 |
| --- | --- | --- | --- | --- |
| AgentScope LocalBackend.exec_shell | pass | timeout before method | timeout before method | blocked |
| AgentScope stdio MCP | pass | timeout before method | timeout before method | blocked |
| Hermes _run_bash | pass | startup timeout | Bash startup failure | blocked |
| Hermes _spawn_long_lived | pass | startup timeout | pass | blocked |
| DSH DesktopHostProcess | pass | Electron NUL initialization failure | drive metadata failure | blocked |
| DSH PwshLocalExecutor | pass | drive metadata failure | drive metadata failure | blocked |
| DSH LocalBashExecutor | pass | drive metadata failure | drive metadata failure | blocked |
| OpenCode Shell tool | pass | drive metadata failure | drive metadata failure | blocked |
| OpenCode stdio MCP | pass | drive metadata failure | drive metadata failure | blocked |

These tests invoke released implementations with synthetic local input, without
model/provider accounts. AgentScope MCP verifies initialization, discovery and
close; OpenCode `mcp list` verifies connection/initialization. Neither verifies an
MCP tool call. OpenCode Shell invokes the actual `debug agent build --pure --tool
bash` entry and validates its returned exit code and synthetic leaf output.
Hermes long-lived verifies two replies, EOF and exit.

DSH Desktop uses a declaration-extraction harness for the shipped
`DesktopHostProcess` class and runs the real packaged Host. It verifies readiness,
quit-inspection request/response, shutdown acknowledgement and exit. The parent
harness inherits the selected backend too. This is a headless component check,
not verification of the product's desktop Main-outside-sandbox integration or
desktop windows. Early extraction errors and an immediate-stop attempt without
shutdown acknowledgement are retained; the accepted baseline includes the
quit-inspection roundtrip before shutdown.

Hermes retries explicitly set `HERMES_GIT_BASH_PATH` to the lab's Git Bash in
both controls and sandbox attempts. Ordinary checks pass; MXC still reports no
usable shell, while long-lived Python stdio passes. The earlier implicit shell
discovery attempt remains in the evidence and is not the basis of this result.

## FinShield preflight and remaining acceptance

The existing identity is `finsafe.shared`. Its installed effective configuration
contains `transparent-proxy`, which the pinned 0.11.65 parser rejects. Compatible
lab copies were checked without replacing the installed configuration. The
official `prepare check` reports only an authorization-digest mismatch for the
closest copy, and `self-confine` refuses it with
`configuration_changed_prepare_required`. All 30 mechanism and nine Agent
launch attempts stop at that same guard; the target programs do not execute.
No receipt was edited, and official prepare/apply has not been performed.

Completing the FinShield comparison requires a configuration matching the
existing authorization, or explicit authorization for official preparation.
The article body remains pending. Full presentation generation/rendering,
MCP tool calls, desktop integration, denied-resource checks and sandbox-wide
descendant cleanup are not verified by the tables above. Any-Job membership
observations do not establish the intended sandbox Job or its limits.

## Local evidence index

Raw evidence is ignored under `results/lab-20261128/`; it includes local paths,
account identities and transient service tokens and is not suitable for public
publication. This document contains selected observations only. A separately
redacted, downloadable evidence bundle has not been published.

- Ordinary mechanism baseline: `results/20261128T050455Z-ordinary-858fe298/report.json`.
- Mechanism matrices: `captures/native-ac-none/`, `captures/mxc-1.0.1-all/`.
- Direct primitives: `captures/python-channels-v2/`.
- Initial evaluated-Node channels: `captures/channels/`.
- Phase/stack diagnostics: `captures/channel-stages-v3/` and `captures/native-node-stages-watchdog-v4/`.
- Native watchdog cleanup repeat: `captures/native-node-cleanup-v5/`; blocked spawn timed out and the launched root's process handle was confirmed signaled after PID-tree cleanup. This is harness cleanup, not sandbox-wide lifecycle acceptance.
- Agent controls: `captures/agents-ordinary-v2/`, `captures/dsh-host-ordinary-v4/`.
- Agent matrices: `captures/agents-native-ac-all/`, `captures/agents-mxc-all/`.
- Explicit Bash repeats: `captures/hermes-explicit-bash-{ordinary,native-ac,mxc}/`.
- Explicit MXC loopback request: `captures/agentscope-mxc-loopback/` and `captures/mxc-loopback-probe.json`.
- FinShield guards: `captures/agents-finshield-shared-preflight/`, `captures/mechanisms-finshield-shared-preflight/`.

Historical runners labeled some missing-result exits `inconclusive` or
`root-failed`. The tables distinguish actual startup errors and timeouts using
the retained stderr, backend `timedOut` fields and native launcher's documented
timeout exit 124. Raw reports have not been rewritten to hide those older labels.
