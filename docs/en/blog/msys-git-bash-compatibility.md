---
pageType: article
---

<a id="git-bash-in-appcontainer-msys-compatibility-tests"></a>

<a id="git-bash-in-appcontainer"></a>

# AI agent Git Bash errors inside AppContainer

[中文](../../zh-CN/blog/msys-git-bash-compatibility.md)

<p class="blog-meta">Recorded experiments · Windows 11 23H2 · 2026-11-30</p>

When an AI agent calls Git Bash inside a Windows sandbox, it can fail before the command runs. In the native AppContainer experiment, MSYS initialization failed with `0xC0000022`; a Node.js entry could stop earlier at a drive-root check. The MXC main experiment recorded timeouts without locating the Bash failure.

FinShield 0.11.72 completed 18 basic Bash and interoperability cases with the same Git package version, a compatibility DLL and an existing configuration. CodeBuddy's model called the Bash tool, while the Hermes test invoked its released Shell component directly. Both ran the same script under FinShield.

<a id="how-finshield-makes-git-bash-work-in-a-windows-sandbox"></a>
<a id="1-windows-has-cmd-and-powershell-why-do-agents-also-use-git-bash"></a>
<a id="2-why-does-bash-encounter-appcontainer-compatibility-problems"></a>

<a id="1-why-agent-shell-calls-depend-on-msys"></a>

## Why can Bash stop before it runs a command?

Agents on Windows use Bash pipelines and redirection. Hermes runs terminal commands through Git Bash. CodeBuddy, WorkBuddy’s execution core, also recommends installing Git Bash and can use a specified Bash path. [Hermes guide](https://hermes-agent.nousresearch.com/docs/user-guide/windows-native#how-hermes-runs-shell-commands-on-windows) · [CodeBuddy guide](https://www.workbuddy.cn/docs/cli/troubleshooting) · [Git for Windows](https://gitforwindows.org/)

Git Bash uses MSYS to handle Unix-style paths, processes and communication on Windows. During startup MSYS creates named Windows objects that processes share. AppContainer (AC) checks access to those objects. The runtime can stop there even with permission to read and write the scripts on disk. [MXC startup report](https://github.com/microsoft/mxc/issues/1061) · [Upstream MSYS adaptation](https://github.com/git-for-windows/msys2-runtime/pull/148) · [Python and Node.js child-process comparison](appcontainer-child-processes.md)

<a id="2-versions-runtimes-and-comparison-conditions"></a>

Ordinary processes first confirmed that the scripts worked. Three restricted configurations then ran the tests:

| Environment | Runtime and configuration |
| --- | --- |
| Ordinary process and native AC | Both used the original MSYS DLL from Git 2.56.1+1. Native AC used the existing experimental identity and directory grants, with zero capabilities |
| MXC 1.0.1 | [Microsoft’s SDK](https://github.com/microsoft/mxc) used its AppContainer backend and the original DLL. The Node directory had read and execute permissions. The drive root and NUL had no additional grants |
| FinShield | It used the same Git package version with the released compatibility DLL and an existing effective configuration. The [record](../reference/msys-git-bash-experiments.md) identifies the DLL source, hashes and component versions |

<a id="3-start-with-the-simplest-bash-calls"></a>
<a id="31-bash-startup-even-the-version-query-encounters-access-denied"></a>
<a id="32-pipes-and-redirection-common-commands-also-stop-during-initialization"></a>
<a id="33-python-starts-bash-the-child-still-stops-during-msys-initialization"></a>
<a id="34-nodejs-starts-bash-the-file-entry-fails-before-the-call-begins"></a>

<a id="3-where-bash-stops"></a>
<a id="native-ac-initialization-fails-before-the-command-runs"></a>

## Where did native AC stop?

The smallest cases queried the version or ran the Bash built-in `printf`. The latter skipped personal startup scripts and needed no external tool:

```bash
bash.exe --version
bash.exe --noprofile --norc -c "printf 'BUILTIN_OK\n'"
```

Ordinary processes returned the expected output. Both native AC calls wrote the same error to stderr:

```text
*** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-2013b3eca82edb8a): 0xC0000022
```

`0xC0000022` means access denied. MSYS failed to create a directory in the Windows object namespace before Bash executed `printf`. This pipeline printed `PIPELINE_OK` in an ordinary process. Native AC never reached `tr`:

```bash
printf 'pipeline_ok\n' | /usr/bin/tr a-z A-Z
```

<a id="the-parent-runtime-can-fail-earlier"></a>

The 16 direct calls included built-in and external commands, redirection, subshells, background waits, paths and exit handling. All completed in ordinary processes and none completed in native AC. Two more cases started the same Bash from Python and Node.js. Python reached Bash and hit the same error before it could print `INTEROP_OK`. Node.js stopped while loading the entry file, before calling `child_process.spawn()`:

```text
Error: EPERM: operation not permitted, lstat 'D:\'
```

This was a drive-root metadata check. With the two interoperability cases included, ordinary processes completed 18/18 cases and native AC completed 0/18

<a id="4-can-git-bash-run-normally-under-microsoft-mxc"></a>
<a id="41-minimal-startup-the-version-query-still-does-not-return-normally"></a>
<a id="42-msys-initialization-named-object-access-is-still-denied"></a>

<a id="mxc-main-matrix-timeouts-and-a-separate-diagnostic"></a>

## The MXC timeout and startup error came from different experiments

All 18 basic and interoperability cases timed out under MXC in the main Git 2.56.1+1 experiment. Here is the version-query record:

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

The query produced no observation of the specified Bash image. Whether it reached MSYS remains unknown. The outer timer included host preparation and SDK startup, so the total cannot tell us how long Bash ran

A separate test used the original runtime from the system installation of Git 2.51.0. After the Node directory permissions were prepared, MXC started Bash. The test observed Bash’s AC identity and captured this error:

```text
*** fatal error - NtCreateDirectoryObject(\BaseNamedObjects\msys-2.0S5-1888ae32e00d56aa): 0xC0000022
```

The external watchdog stopped that invocation after 15 seconds. The error locates the failure in MSYS named-object initialization for this version. The Git 2.56.1+1 version query still has only a timeout result. [Compare the two runs](../reference/msys-git-bash-experiments.md#msys-startup-diagnostic)

<a id="5-finshield-completing-execution-of-existing-git-bash-scripts-and-agent-entries"></a>
<a id="51-the-same-version-query-now-returns-normally"></a>

<a id="4-compatibility-dll-results-and-the-retest"></a>

## Why did the FinShield version query need a retest?

This command comes from the compatibility DLL test. The variables point to the tested FinShield executable, effective configuration and prepared Bash:

```powershell
& $finshield run --yaml-path $policy --stdio pipe-inherit -- `
  $bash --version
```

One version query in the initial concurrent collection returned `0xC0000142`. The script, critical runtime and effective configuration digests stayed the same. The cause remains unknown. Five subsequent independent queries passed, followed by one more successful single retest. That retest exited with code 0 in about 0.344 seconds. The test observed the specified Bash process’s AC identity. Its first output line was:

```text
GNU bash, version 5.3.15(2)-release (x86_64-pc-cygwin)
```

The experiment counted the latest valid result for each check. On that basis, FinShield completed 18/18 basic and interoperability cases, including pipelines, redirection and calls across runtimes. The record retains the earlier failure. The results apply to the runtime and grants together. They do not isolate the effect of each DLL change

<a id="52-combine-the-mechanisms-then-give-the-script-to-an-agent"></a>
<a id="53-codebuddy-workbuddys-execution-core-a-model-invokes-the-bash-tool"></a>
<a id="54-hermes-using-the-released-shell-implementation"></a>

<a id="5-what-codebuddy-and-hermes-execute"></a>

## How did the two Agent entries run the same script?

The script converted text through a pipeline, wrote and read a result file, and called a fixed Python interpreter from Bash. It wrote the working directory to a second file:

```bash
set -euo pipefail

printf 'agent-pipeline-ok\n' | /usr/bin/tr a-z A-Z > agent-result.txt
test "$(/usr/bin/cat agent-result.txt)" = AGENT-PIPELINE-OK
"$MSYS_LAB_PYTHON" -c "print('PYTHON_FROM_AGENT_OK')" >> agent-result.txt
pwd -W > agent-cwd.txt
printf 'MSYS_AGENT_OK\n' >> agent-result.txt
/usr/bin/cat agent-result.txt
```

Both paths returned these three lines under FinShield. An independent check read the same content from the result file:

```text
AGENT-PIPELINE-OK
PYTHON_FROM_AGENT_OK
MSYS_AGENT_OK
```

<a id="codebuddy-one-model-driven-bash-tool-call"></a>

In **CodeBuddy CLI 2.187.0**, the prompt asked the DeepSeek model to call Bash exactly once, keep the command intact, install no software and attempt no repairs. The log contained one matching `Bash` call. Tool stderr was empty, the exit code was 0, `is_error` was `false` and the CLI returned `subtype=success`. The result file, working directory and actual Bash AC identity matched expectations

Under MXC, Node hit the drive-root error while loading the CLI. The CodeBuddy task covered one round trip from the model to the tool and script. The full WorkBuddy desktop application needs its own checks

<a id="hermes-a-direct-call-to-the-released-shell-component"></a>

In **Hermes v0.23.5**, the test called the release’s `LocalEnvironment._run_bash` directly. Its `command` pointed to the same script. This path used no model:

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

FinShield produced all three expected lines and exited with code 0. The file, working directory and Bash AC identity checks passed. MXC timed out after about 35.4 seconds without the expected markers or result file

<a id="6-comparison-the-shell-works-while-tools-remain-subject-to-permission-controls"></a>

<a id="6-what-the-combined-results-establish"></a>

> **Limits**
>
> - The 18 Bash cases and the two Agent paths made 20 checks. Nine other released component entries exercised code directly. Their MCP cases covered initialization, discovery and closure. See the [component results](../reference/msys-git-bash-experiments.md#agent-components)
> - Each configuration ran 66 invocations. Counting four Python channels separately gave 69 checks. Ordinary processes and FinShield each completed 69, native AC completed six and MXC completed none. Errors, nonzero exits, timeouts and cancellation had their own expected outcomes. None of the four MXC Python channels returned an individual result
> - The AC identity identifies the context in which the process ran. Each resource restriction needs its own check, as does cleanup of SDK temporary permissions after forced termination. See the [full record](../reference/msys-git-bash-experiments.md) and separate tests of [privacy](https://safety.finaios.ai/privacy/), [desktop interaction](https://safety.finaios.ai/interaction/), [system resources](https://safety.finaios.ai/agents/dsh/) and [data](https://safety.finaios.ai/data/) under their respective configurations
