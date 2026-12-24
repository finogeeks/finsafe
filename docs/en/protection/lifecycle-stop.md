---
pageType: capability
---

<a id="end-a-task-and-check-its-child-processes"></a>

# Stop agent tasks: check exit and child processes

[中文](../../zh-CN/protection/lifecycle-stop.md)

To stop agent tasks in FinShield, use the entry’s normal exit and check parent and child processes. A timeout, interruption or client disconnect can leave different results. For stop, disable, revoke and uninstall, see [Stop, update and uninstall](lifecycle.md#stop-disable-revoke-delete-and-uninstall)

## How each entry starts and exits {#choose-the-execution-entry}

The Windows timeout results come from installed 0.11.84. In the public v0.11.85 macOS and Linux archives, the program version is 0.11.48. Keep the plugin contracts separate from the command-line results of these two versions

| Platform and entry | Start and normal exit | After a stop |
| --- | --- | --- |
| Windows personal CLI | Use a prepared configuration and the [documented CLI entry](../development/integration-guide.md). `run` starts a short task. `self-confine` starts the selected long-running program. Let the program exit normally | The end of the task does not delete the workspace or the existing prepared authorization. The timeout result is in the [next section](#exit-timeout-and-interruption-have-different-results) |
| Windows Codex CLI | Start the protected `app-server` as the [Codex guide](../agents/codex.md) describes, then connect the ordinary TUI | Exit the TUI session first. Then stop the server in its original terminal and confirm that it has exited. After a client disconnects, the server may still be running. A new connection may reuse it |
| Windows DSH Desktop plugin | Use DSH's normal plugin and protected launch flow. Save the work, then quit Desktop normally | Disable or remove the plugin in DSH, then exit and open it again, before later starts change. Disabling the plugin does not move a Host that is already running out of the AppContainer. See [DSH operations](https://github.com/finogeeks/finsafe/blob/main/integrations/dsh/windows/OPERATIONS.md#disable-and-remove) |
| Windows OpenCode Desktop plugin | Follow the **Settings → FinShield** page, the preparation flow and the prompt. Exit manually and open it again | The integration protects the execution Host. Desktop Main stays an ordinary process. Removing the plugin leaves the native runtime, configuration and authorization. Follow the [OpenCode guide](https://github.com/finogeeks/finsafe/blob/main/integrations/opencode/windows/README.md). Do not apply the DSH cleanup contract |
| Windows Kilo CLI plugin | Follow the [Kilo guide](../agents/kilo.md); save work and exit normally | Existing processes stay confined after plugin removal. Remove native components separately |
| Other Windows desktop entries | Follow the selected [Agent guide](../agents/compatibility.md) | Each launcher has its own exit and removal behavior |
| macOS personal CLI | Select the wrapper YAML at launch. `program_mode: short-lived` uses `run`. `interactive` uses `self-confine`. Exit the selected program normally | The 0.11.48 SIGTERM test left a child process. Judge interruption and timeout separately. See the [next section](#exit-timeout-and-interruption-have-different-results). Stop the `--visual` comparison server with **Ctrl+C** in its own terminal. See the [demo guide](../getting-started/demos.md#macos-and-linux-compare-file-access) |
| Linux personal CLI | Select the wrapper YAML and keep the matching helper programs. After [host setup](../getting-started/install.md#linux), use a supported mode | In the measured public x64 linuxkit environment, `run` can run. `self-confine` stops before the command starts, because Landlock is only partly in effect. The SIGTERM result differs by network mode |
| macOS and Linux desktop or plugin entries | Confirm the delivered entry on its own in the [compatibility matrix](../agents/compatibility.md) | The personal CLI records above do not say how a desktop or plugin stops, keeps a session, or uninstalls |
| Managed or SaaS on any platform | Use the administration and execution interfaces that this service delivers | Public personal and plugin results do not say what the service session TTL is, whether there is a termination interface for a running task, how tenant isolation works, or what the retention policy is. Confirm them in the [delivery scope](../enterprise/README.md) |

## Exit, timeout and interruption have different results {#exit-timeout-and-interruption-have-different-results}

On a normal exit, the program follows its own save and shutdown flow. A finite `timeout_ms` only limits how long the selected run may last. It does not save a document for you, and it does not cancel a remote API operation. **Ctrl+C**, a termination signal, application exit and a timeout may follow different paths. A closed terminal, or a wrapper that is gone, is not enough to show that its child processes have stopped

| How the task ended | What the record shows | What the result does not include |
| --- | --- | --- |
| Windows, `run` with a finite `timeout_ms` | When the time limit was reached, this run was terminated, and the recorded child process was no longer running. The exit code and the Job query result are in the [Windows record](../reference/windows-verification-2026-12-03.md#resource-limits) and [Time and resource limits](resource-limits.md) | An independently running service, desktop and plugin entries, and other versions |
| Windows, `self-confine` timeout | On the same installation, a separate test showed that the run was terminated when the time limit was reached | The parent-and-child check above used `run`. Check `self-confine` descendant processes separately |
| macOS, timeout and SIGTERM | Timeout stopped the short task in the test. In a separate SIGTERM test, the wrapper stopped, and the test child was still running until cleanup. See the [macOS record](../reference/macos-verification-2026-12-03.md#records-resources-and-lifecycle) | There is no general reaping of descendant processes, and there is no memory restore |
| Linux, timeout and SIGTERM | Timeout stopped the `run` in the test. SIGTERM with `network: host` left a child process. With `network: none`, the wrapper and the child both exited. See the [Linux record](../reference/linux-verification-2026-12-03.md#same-day-follow-up-on-the-public-linux-x64-archive) | The test environment was Docker on a Mac, not a native Linux server. Do not change the network mode in order to have the child cleaned up. That is not a prescribed recovery |

A request that an external service has already accepted may continue after the local program stops. Check it separately with the cancellation interface that service supports

## Check in this order after the task ends {#finish-a-task-and-inspect-its-children}

**1 Save the work and record the processes**

While the task is still running, save through the Agent's or the application's own interface. Record the PID of the program, the Host, the server and the test child processes, and record their identity and start time

**2 Use the normal exit first**

Use the normal exit of this entry from the table above. For the Windows Codex remote entry, end the client session first, then end the protected server. If the task was interrupted, record how. Do not write the interruption down as a normal exit

**3 Check the recorded processes**

From an ordinary host session, check the processes you recorded. The two commands below only read operating-system information. Replace the example PID with the PID you recorded. A PID may be reused by the system. Compare the program name and the start time when you can

```powershell
# Windows: inspect the recorded task PID, not every process with this name.
Get-Process -Id 12345 -ErrorAction SilentlyContinue | Select-Object Id, ProcessName, StartTime
```

```sh
# macOS or Linux: inspect a previously recorded task/child PID.
ps -p 12345 -o pid=,ppid=,etime=,comm=
```

**4 Check children and independent services again**

Repeat the check for the recorded children and for independent services that the task used. If the parent is gone, they may still be running. If a child remains, check its identity first, then stop it through the application or runner that owns the test process, or through the ordinary process controls of the operating system. Do not stop every process with the same name

**5 Check the files and the receiver**

Check the files and the receiver state separately. Keep the evidence you need, then delete only temporary material whose absolute path you recorded. Stopping the task does not undo a file change that was only partly made, and it does not remove a remote request

An empty query result only describes that one PID at that moment. Check separately the part of the process tree you did not record. If you cannot tell which task owns a remaining process, keep the evidence and [get help](../getting-started/troubleshoot.md#get-help)
