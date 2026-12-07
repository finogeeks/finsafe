# Git Bash in AppContainer: MSYS compatibility tests

[中文](../../zh-CN/blog/msys-git-bash-compatibility.md) · [Previous article: Agent tool chains and AppContainer](appcontainer-child-processes.md) · [Technical blog](README.md)

<p class="blog-meta">Recorded experiments · Windows execution isolation · 2026-11-30</p>

In this Windows comparison, the original Git Bash runtime could not complete even a version query under native AppContainer: MSYS was denied access while creating a named-object directory during initialization. FinShield 0.11.72 with the released compatibility DLL completed 18 basic Bash and interoperability cases, plus the CodeBuddy and Hermes Shell paths. These results apply to the fixed versions and configurations below and include a retest after an earlier failure.

<span id="how-finshield-makes-git-bash-work-in-a-windows-sandbox"></span>

<span id="1-windows-has-cmd-and-powershell-why-do-agents-also-use-git-bash"></span>

<span id="2-why-does-bash-encounter-appcontainer-compatibility-problems"></span>

## 1 Why Agent Shell calls depend on MSYS

Git Bash provides Bash and Unix tools so Windows scripts can use pipelines, redirection and command substitution. Hermes runs terminal commands through Git Bash on Windows. The CodeBuddy tool chain used by WorkBuddy also recommends Git Bash and supports an explicit Bash path. [Hermes Windows execution guide](https://hermes-agent.nousresearch.com/docs/user-guide/windows-native#how-hermes-runs-shell-commands-on-windows) · [CodeBuddy Git Bash documentation](https://www.workbuddy.cn/docs/cli/troubleshooting) · [Git for Windows introduction](https://gitforwindows.org/)

These programs run on Windows. MSYS bridges Unix-style paths, process behavior and coordination between processes. It creates Windows named objects that processes share; some calls in the original runtime use the global namespace. AppContainer (AC) checks access to these objects, so a readable `bash.exe` and a writable working directory do not necessarily allow the runtime to initialize.

Object directories are not folders on disk. Adding file permissions to a script directory does not directly resolve object-namespace access. [MXC issue 1061](https://github.com/microsoft/mxc/issues/1061) and the [upstream MSYS adaptation](https://github.com/git-for-windows/msys2-runtime/pull/148) document this path. The Python and Node.js cases in the [previous article](appcontainer-child-processes.md) likewise show that program execution depends on communication and initialization conditions beyond file permissions.

## 2 Versions, runtimes and comparison conditions

These records were collected on November 30, 2026. Ordinary processes first establish that the scripts work, before comparing three restricted environments.

| Item | Recorded condition |
| --- | --- |
| Windows | 11 23H2, build 22631 |
| Git package | 2.56.1+1 |
| FinShield | 0.11.72, existing effective configuration and released compatibility DLL |
| MXC | [Official SDK](https://github.com/microsoft/mxc) 1.0.1, appcontainer-dacl backend |
| CodeBuddy | CLI 2.187.0, DeepSeek API, deepseek-flash |
| Hermes | v0.23.5 |
| Other components | AgentScope 2.0.12, DSH 0.2.2-rc.5, OpenCode 1.19.6 |
| Python / Node.js | CPython 3.14.7; existing Agent environments and initialization diagnostics use Python 3.12.10; Node.js 24.22.1 |

Ordinary processes, native AC and MXC use the original MSYS DLL. FinShield uses **the same Git package version with a compatibility DLL**. Its provenance references the upstream MSYS adaptation above and fixed commit `903a8450767c9a4b6b66c7bca5443a608f16940a`; full SHA-256 hashes for both DLLs are in the [experiment record](../reference/msys-git-bash-experiments.md). This experiment therefore changes more than the launcher while keeping the Git package version fixed.

Grants also differ. Native AC uses the existing zero-capability experimental identity and directory grants. MXC has Node directory read/execute preparation without additional drive-root or NUL authorization. FinShield uses an existing effective configuration. The following results compare functionality under those conditions; pass counts do not rank the security policies.

<span id="3-start-with-the-simplest-bash-calls"></span>

<span id="31-bash-startup-even-the-version-query-encounters-access-denied"></span>

<span id="32-pipes-and-redirection-common-commands-also-stop-during-initialization"></span>

<span id="33-python-starts-bash-the-child-still-stops-during-msys-initialization"></span>

<span id="34-nodejs-starts-bash-the-file-entry-fails-before-the-call-begins"></span>

<span id="4-can-git-bash-run-normally-under-microsoft-mxc"></span>

<span id="41-minimal-startup-the-version-query-still-does-not-return-normally"></span>

<span id="42-msys-initialization-named-object-access-is-still-denied"></span>

## 3 Where Bash stops

### Native AC: initialization fails before the command runs

The minimal cases query the version and run the built-in `printf` separately. The latter disables personal startup scripts and needs no external tool:

```bash
bash.exe --version
bash.exe --noprofile --norc -c "printf 'BUILTIN_OK\n'"
```

Both produce the expected output in ordinary processes. Under native AC, stderr records the same MSYS initialization error in both cases:

```text
*** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-2013b3eca82edb8a): 0xC0000022
```

`NtCreateDirectoryObject` creates a directory in the Windows object namespace. `0xC0000022` means access denied. Bash stops at this step before executing `printf`.

The same initialization failure blocks pipeline and redirection cases. For example, this pipeline prints `PIPELINE_OK` in an ordinary process but never reaches `tr` under native AC:

```bash
printf 'pipeline_ok\n' | /usr/bin/tr a-z A-Z
```

The 16 direct Bash cases cover the version query, built-in and external commands, subshells, command substitution, pipelines, redirection, background waiting, nested calls, environment variables, conditional execution, expected nonzero exits and path handling. All pass in ordinary processes; none completes its specified flow under native AC. The experiment record contains individual outputs and criteria.

### The parent runtime can fail earlier

When Python starts the fixed Bash executable and asks it to print `INTEROP_OK`, the native AC case reaches Bash but encounters the MSYS error above. The Node.js case targeting the same Bash fails earlier. Before `child_process.spawn()` executes, loading the file entry returns:

```text
Error: EPERM: operation not permitted, lstat 'D:\'
```

This error comes from a drive-root metadata check, not Bash initialization. With these two interoperability cases included, ordinary processes complete 18/18 cases and native AC completes 0/18. The stage of failure matters when interpreting those counts.

### MXC: main-matrix timeouts and a separate diagnostic

In the Git 2.56.1+1 main matrix, all 18 basic Bash and interoperability cases time out under MXC. The version-query record includes:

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

The fixed Bash image was not observed in this query, so the record does not establish that it reached MSYS. The outer timeout includes host preparation, SDK startup and target execution; it does not measure Bash execution time alone.

A separate startup diagnostic uses the original runtime from system **Git 2.51.0**. After Node directory read/execute preparation, MXC creates Bash and its AC identity is observed. Stderr then records:

```text
*** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-1888ae32e00d56aa): 0xC0000022
```

This diagnostic locates a failure in MSYS named-object initialization. It does not replace the missing startup evidence in the Git 2.56.1+1 matrix. Its outer watchdog also terminates the invocation after 15 seconds. See the [MSYS startup diagnostic](../reference/msys-git-bash-experiments.md#msys-startup-diagnostic).

<span id="5-finshield-completing-execution-of-existing-git-bash-scripts-and-agent-entries"></span>

<span id="51-the-same-version-query-now-returns-normally"></span>

## 4 Compatibility DLL results and the retest

The FinShield group uses the released MSYS compatibility DLL to run existing Shell scripts in AC. The records identify the runtime, output and process identity. They show the execution results for the configuration as a whole and do not establish which individual adaptation resolves each failure.

The experiment uses this form of the version-query command, with machine-specific absolute paths omitted. The variables identify the fixed FinShield executable, effective configuration and prepared Bash:

```powershell
& $finshield run --yaml-path $policy --stdio pipe-inherit -- `
  $bash --version
```

The latest single retest exits with code 0 in about 0.344 seconds, and the fixed Bash image has the expected AC identity. Its first stdout line is:

```text
GNU bash, version 5.3.15(2)-release (x86_64-pc-cygwin)
```

**This query had an earlier failure.** One query in the initial concurrent collection returned `0xC0000142`. Five subsequent independent queries passed, followed by the successful single retest. Scripts, critical runtime files and effective configuration digests were unchanged; the cause remains unconfirmed. The current summary uses each check's latest valid record and retains the historical failure. It is not a report of one uninterrupted run in which every check passed.

On that basis, FinShield completes 18/18 basic Bash and interoperability cases, including pipelines, redirection and calls across runtimes that did not complete in the native AC group.

<span id="52-combine-the-mechanisms-then-give-the-script-to-an-agent"></span>

<span id="53-codebuddy-workbuddys-execution-core-a-model-invokes-the-bash-tool"></span>

<span id="54-hermes-using-the-released-shell-implementation"></span>

## 5 What CodeBuddy and Hermes execute

Both Shell paths use the same fixed script: transform text through a pipeline, write and read a file, call the fixed Python executable from Bash, then record the working directory and return markers.

```bash
set -euo pipefail

printf 'agent-pipeline-ok\n' | /usr/bin/tr a-z A-Z > agent-result.txt
test "$(/usr/bin/cat agent-result.txt)" = AGENT-PIPELINE-OK
"$MSYS_LAB_PYTHON" -c "print('PYTHON_FROM_AGENT_OK')" >> agent-result.txt
pwd -W > agent-cwd.txt
printf 'MSYS_AGENT_OK\n' >> agent-result.txt
/usr/bin/cat agent-result.txt
```

Under FinShield, both paths return these lines, matching the independently checked result file:

```text
AGENT-PIPELINE-OK
PYTHON_FROM_AGENT_OK
MSYS_AGENT_OK
```

### CodeBuddy: one model-driven Bash tool call

CodeBuddy is WorkBuddy's execution core; this test runs **CodeBuddy CLI 2.187.0**. The prompt requires the model to call Bash exactly once with the fixed script, without changing the command, installing software or attempting repair.

The FinShield log records one `Bash` call matching the prompt. Tool stderr is empty, the exit code is 0 and `is_error` is `false`; the CLI's final result is `subtype=success`. The independent file, working directory and actual Bash AC identity checks meet expectations. Under MXC, Node returns the earlier `lstat 'D:\'` error while loading the CLI file entry, before any Bash tool call.

This verifies the model-to-tool-to-script round trip for that fixed task, not the complete WorkBuddy desktop application.

### Hermes: a direct call to the released Shell component

The Hermes case calls `LocalEnvironment._run_bash` from v0.23.5 directly, without a model. `command` points to the same fixed script:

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

FinShield receives the three expected markers and exits with code 0. The file, working directory and Bash AC identity checks pass. MXC times out after about 35.4 seconds without the required markers or result file.

Nine additional released component entries complete their specified flows under FinShield: AgentScope command execution and local MCP; Hermes terminal and long-lived processes; DSH Host, PowerShell and Bash; and OpenCode Shell and local MCP. These nine entries also run without a model. MCP covers initialization, discovery and closure, without tool invocation. See the [component records](../reference/msys-git-bash-experiments.md#agent-components).

<span id="6-comparison-the-shell-works-while-tools-remain-subject-to-permission-controls"></span>

## 6 What the combined results establish

The 18 basic Bash and interoperability cases plus CodeBuddy and Hermes make 20 Shell-related cases. Including the other components and diagnostics, the current valid records give:

| Check scope | Ordinary process | Native AC | MXC 1.0.1 | FinShield 0.11.72 |
| --- | ---: | ---: | ---: | ---: |
| Git Bash and Agent Shell | 20/20 | 0/20 | 0/20 | 20/20 |
| Agent component entries | 9/9 | 0/9 | 0/9 | 9/9 |
| Python / Node.js mechanisms | 30/30 | 1/30 | 0/30 | 30/30 |
| Initialization diagnostics | 6/6 | 3/6 | 0/6 | 6/6 |
| Python channels | 4/4 | 2/4 | 0/4 | 4/4 |
| Total | 69/69 | 6/69 | 0/69 | 69/69 |

The main matrix has 66 invocations per environment. Expanding the Python diagnostic into four channels gives 69 checks. Expected errors, nonzero exits, timeout handling and cancellation use their own acceptance criteria. MXC's four Python channels produce no individual results and are recorded as unavailable; 0/4 does not mean four channel operations were executed and their errors located.

The supported conclusion is limited: in the recorded configuration, FinShield with the compatibility DLL completes the tested Shell and component flows, with corresponding AC identity observations. An AC identity alone does not prove that every resource restriction works. This round does not validate all security boundaries or establish that SDK temporary permissions were cleaned up normally after forced termination.

The [experiment record](../reference/msys-git-bash-experiments.md) contains individual results, historical anomalies and frozen-input records. Separate resource-protection tests cover [privacy](https://safety.finaios.ai/privacy/), [desktop interactions](https://safety.finaios.ai/interaction/), [system resources](https://safety.finaios.ai/agents/dsh/) and [data](https://safety.finaios.ai/data/), each under its own recorded environment and configuration.
