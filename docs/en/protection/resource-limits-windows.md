---
pageType: task
---

<a id="check-resource-limits-on-windows"></a>

# Windows agent limits: check time and resources

[中文](../../zh-CN/protection/resource-limits-windows.md)

Check time, memory and process-count limits in a temporary copy of the FinShield Windows configuration. This procedure uses installed standalone 0.11.84 and a local program; CPU quotas were not enforced in that record, and Agent tool coverage needs separate checks.

## Before you start

- The recorded host is Windows 11 Pro 23H2 x64, build 22631, with Windows PowerShell 5.1
- Use the prepared configuration of installed standalone 0.11.84. You do not need an Agent, a model account or a network request
- Save your work. Use the EXE and the Candidate from the **same installation**
- This is not a procedure for the 0.11.85 plugin

## Steps

**1 Copy the Candidate**

These paths are the tested standalone layout. Make a temporary copy, and keep the other Candidate settings, including file rules and network rules that are already narrower

```powershell
$finshieldExe = 'C:\Program Files\FinSAFE\finsafe.exe'
$sourceCandidate = 'C:\ProgramData\FinSAFE\config\candidate.yaml'
$shellExe = Join-Path $env:WINDIR 'System32\WindowsPowerShell\v1.0\powershell.exe'
$trial = Join-Path $env:TEMP ('finsafe-resource-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $trial | Out-Null
$candidate = Join-Path $trial 'candidate.yaml'
$effective = Join-Path $trial 'effective.yaml'
Copy-Item -LiteralPath $sourceCandidate -Destination $candidate
& $finshieldExe --version
```

**2 Edit only `policy.resources` in the copy**

Use this block for the time-limit check:

```yaml
# Inside the existing policy section; retain all other settings.
resources:
  timeout_ms: 1500
  memory_max: max
  pids_max: max
  cpu_max: '100000 100000'
```

**3 Materialize, check `result: same`, and run the five-second wait**

Stop on an error, or when the result is not `same`. Do not apply a new permission to force a pass

```powershell
& $finshieldExe config materialize --candidate $candidate --output $effective --json
if ($LASTEXITCODE -ne 0) { throw 'Materialization failed' }
$checkText = & $finshieldExe prepare check --yaml-path $effective --json
if ($LASTEXITCODE -ne 0) { throw 'Preparation check failed' }
$check = $checkText | ConvertFrom-Json
if ($check.result -ne 'same') { throw 'The test configuration is not prepared' }
$command = "[Console]::WriteLine('RESOURCE104-START'); [Threading.Thread]::Sleep(5000); [Console]::WriteLine('RESOURCE104-END')"
& $finshieldExe run --yaml-path $effective --stdio capture --json -- $shellExe -NoLogo -NoProfile -NonInteractive -Command $command
```

**4 Read the result**

The exit code is 124, with `timed_out: true` and `termination_reason: timeout_killed`. The output shows START and does not show END

A control that sets `timeout_ms` to `10000` completes the same five-second wait. The total wrapper time also includes startup

On installed 0.11.84, `run --help` returns `unknown flag: --help`. Use `finsafe help` to list the commands

The probes and the separate Job queries are in the [Windows record](../reference/windows-verification-2026-12-03.md#resource-limits)

**5 Check memory and process count**

Use a new Candidate and a new output for each check, materialize again, and require `result: same`. Set `timeout_ms` to `10000`. Change one resource field at a time, and keep the other baseline values

Run each `$command` with the `run` command above

| Check | Setting and bounded workload | Recorded result |
| --- | --- | --- |
| Memory | `memory_max: '128M'`. Hold at most ten 16 MiB arrays, touch their pages, and catch allocation failure | With `max`, the test held 160 MiB and exited 0. With `128M`, it held 64 MiB, then reported `allocation_failed=MethodInvocationException` and exited 23. Runtime overhead also uses Job memory |
| Process count | `pids_max: '2'`, with memory `max`. Try at most three five-second child processes, and reap them in `finally` | With `max`, the test started and reaped three children. With `2`, one child started, and the next start reported `Not enough quota is available to process this command` |

The bounded test files are [windows-memory.ps1](https://github.com/finogeeks/finsafe/blob/main/examples/resource-limits/windows-memory.ps1) and [windows-processes.ps1](https://github.com/finogeeks/finsafe/blob/main/examples/resource-limits/windows-processes.ps1). Save the selected file on this computer, set the matching resource value, and materialize a new Effective that passes the check

Read the test text on the host and pass it inline. In the recorded environment, the protected `-File` entry had a separate authorization failure

```powershell
$command = Get-Content -Raw -LiteralPath 'C:\YourFixtureDirectory\windows-memory.ps1'
& $finshieldExe run --yaml-path $effective --stdio capture --json -- $shellExe -NoLogo -NoProfile -NonInteractive -Command $command
```

For the process check, use `windows-processes.ps1`. Each script ends only its own bounded workload. The scripts do not stop other programs by process name

Windows `self-confine` with the same configuration also showed these two results. A program that catches the allocation failure is not always stopped. A program that catches the child-start error can exit 0. Check the error text and the real process count

**6 Remove only the temporary directory you created and checked**

After the child processes exit, delete only the temporary directory that you created and checked. This test did not replace the installed Candidate or Effective

> **Limits**
>
> - This page has no Windows CPU-quota procedure. With `cpu_max: '1000 100000'`, `QueryInformationJobObject` returned control flags and rate 0/0, and a 2.5-second loop showed no matching drop
> - The `windows_job_limits` CPU string in the output did not become a real quota. See Microsoft's [CPU rate-control flags](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-jobobject_cpu_rate_control_information)

Back to [Runtime and resource limits](resource-limits.md)
